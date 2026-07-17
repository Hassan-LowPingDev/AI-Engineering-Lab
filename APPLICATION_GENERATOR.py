from typing import TypedDict, Annotated, Literal
from langgraph.graph import StateGraph, START, END
from langgraph.types import Send
from llms import application_planner_structured_llm
from prompts import application_planner_prompt
from CODE_GENERATOR import code_generator_agent


def manage_units_reducer(existing, new):
    return {**existing, **new}



class ApplicationTask(TypedDict):
    unit_name: str
    task: str


class State(TypedDict):
    query: str
    framework: Literal['python', 'streamlit']
    application_structure: str
    execution_order: list[str]
    tasks: list[ApplicationTask]
    unit_name: str
    units: Annotated[dict, manage_units_reducer]
    application: str


def application_planner_node(state : State) -> dict:
    query = state['query']
    response = application_planner_structured_llm.invoke([
        ('system', application_planner_prompt),
        ('human', query)
    ])
    return {
    'framework': response.framework,
    'application_structure': response.application_structure,
    'execution_order': response.execution_order,
    'tasks': response.tasks
    }



def unit_generator_node(state: State):
    unit_query = f"""Full application structure:
{state.get('application_structure', '')}

Generate this unit only:
{state['query']}
"""
    response = code_generator_agent.invoke({
        'query': unit_query,
        'framework': state['framework']
    })
    return {
        'units': {
            state['unit_name']: response['final_output']
        }
    }


def full_application_generator_node(state: State) -> dict:
    tasks_text = "\n".join(
        f"{task.unit_name}: {task.task}"
        for task in state['tasks']
    )
    query = f"""Original user request:
{state['query']}

Framework:
{state['framework']}

Application structure:
{state['application_structure']}

Execution order:
{state['execution_order']}

Planned units:
{tasks_text}

Generate one complete runnable {state['framework']} application in a single Python file.
The final code must include all planned units, all imports, and the entry point needed to run it.
Do not split the answer into multiple files.
"""
    response = code_generator_agent.invoke({
        'query': query,
        'framework': state['framework']
    }, {"recursion_limit": 12})
    return {
        'application': response['final_output']
    }


def developing_each_unit_node(state : State) -> dict:
    return [
        Send('unit_generator', {
            'query' : task.task,
            'framework' : state['framework'],
            'unit_name': task.unit_name,
            'application_structure': state['application_structure']
        })
        for task in state['tasks']
    ]


def application_compiler_node(state: State) -> dict:
    units = state['units']
    execution_order = state['execution_order']
    full_application_code = "\n\n".join(
        units[unit_name]
        for unit_name in execution_order
    )
    return {
        'application': full_application_code
    }



graph = StateGraph(State)

graph.add_node('application_planner', application_planner_node)
graph.add_node('developing_each_unit', developing_each_unit_node)
graph.add_node('unit_generator',unit_generator_node)
graph.add_node('full_application_generator', full_application_generator_node)
graph.add_node('application_compiler', application_compiler_node)

graph.add_edge(START, 'application_planner')
graph.add_edge('application_planner', 'full_application_generator')
graph.add_edge('full_application_generator', END)
graph.add_edge('unit_generator', 'application_compiler')
graph.add_edge('application_compiler', END)

application_generator = graph.compile()

    
if __name__ == "__main__":
    while True:
        print("\n\n-------------------------------------APPLICATION GENERATOR AGENT-----------------------------------------------")
        print()
        print("What Application You Want To Build ??\n")
        user_query = input("Human: ")
        response = application_generator.invoke({
        'query': user_query
        })
        print("AI: \n\n", response['application'])
