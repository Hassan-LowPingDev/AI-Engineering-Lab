import os
from typing import TypedDict, Annotated
from langgraph.graph import StateGraph, START, END
from langgraph.types import Send
from llms import groq_llm, classifier_structure_llm, planner_structure_llm, tavily_tool
from prompts import classifier_node_prompt, planner_node_prompt, research_synthesizer_prompt

tools = [tavily_tool]


# reducer 
def manage_agent_reports(existing_report, new_report):
    return existing_report + new_report


# making state 
class State(TypedDict):
    query : str
    classification : str
    search_queries : list[str]
    agent_reports : Annotated[list[str], manage_agent_reports]
    final_output : str


def classification_node(state : State) -> dict:
    user_query = state['query']
    result = classifier_structure_llm.invoke([
        ('system', classifier_node_prompt),
        ('human', user_query)
    ])
    return {
        'classification' : result.classification
    }


def simple_result_node(state : State) -> dict:
    result = groq_llm.invoke(state['query'])
    return {
        'final_output' : result.content.strip()
    }


def research_result_node(state):
    response = tavily_tool.invoke(state['query'])
    # print(response)
    return {
        'agent_reports' : [response['results'][0]['content'].strip()]
    }


def finding_search_queries_node(state : State) -> dict:
    response = planner_structure_llm.invoke([
        ('system', planner_node_prompt),
        ('human', state['query'])
    ])
    return {
        'search_queries' : response.search_queries
    }


def fan_out_research_node(state : State) -> dict:
    return [
        Send('research_result', {'query' : query})
        for query in state['search_queries']
    ]


def router(state : State) -> dict:
    if state['classification'] == 'simple':
        return 'simple_result'
    else:
        return 'finding_search_queries'



def research_synthesizer_node(state : State) -> dict:
    search_results = "\n\n".join(state['agent_reports'])
    response = groq_llm.invoke([
        ('system', research_synthesizer_prompt),
        ('human', search_results)
    ])
    return {
        'final_output' : response.content.strip()
    }


graph = StateGraph(State)

# adding node to graph 
graph.add_node('classifier', classification_node)
graph.add_node('finding_search_queries', finding_search_queries_node)
graph.add_node('simple_result', simple_result_node)
graph.add_node('research_result', research_result_node)
graph.add_node('research_synthesizer', research_synthesizer_node)

# setting edges to graph 
graph.add_edge(START, 'classifier')
graph.add_conditional_edges('classifier', router)

graph.add_edge('simple_result', END)
graph.add_conditional_edges('finding_search_queries', fan_out_research_node)

graph.add_edge('research_result', 'research_synthesizer')
graph.add_edge('research_synthesizer', END)


# compiling the graph 
deep_search_agent = graph.compile()

if __name__ == "__main__":
    while True:
        print("\n\n-------------------------------------DEEP SEARCHING AGENT-----------------------------------------------")
        print()
        print("What You Want To Search About\n")
        user_query = input("Human: ")
        response = deep_search_agent.invoke({
            'query' : user_query,
        })
        print("AI: ", response['final_output'].strip())