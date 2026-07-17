import os
import subprocess
import sys
import py_compile
import tempfile
import unicodedata
from typing import TypedDict, Literal
from langgraph.graph import StateGraph, START, END
from llms import groq_llm, tavily_tool, generator_structured_llm, reviewer_structured_llm
from prompts import generator_node_prompt, reviewer_node_prompt, regenerating_prompt, generating_clean_code_prompt


class State(TypedDict):
    query : str
    file_name : str
    code : str
    framework: Literal['python', 'streamlit']
    test_status : str
    test_result : str
    code_success : int
    fail_reason : str
    final_output : str


def clean_generated_code(code: str) -> str:
    code = code.strip()
    if code.startswith("```"):
        lines = code.splitlines()
        if lines[0].startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].strip() == "```":
            lines = lines[:-1]
        code = "\n".join(lines).strip()
    replacements = {
        "–": "-",
        "—": "-",
        "‑": "-",
        "“": '"',
        "”": '"',
        "‘": "'",
        "’": "'",
        "≥": ">=",
        "≤": "<=",
        "→": "->",
    }
    for old, new in replacements.items():
        code = code.replace(old, new)
    code = unicodedata.normalize("NFKD", code).encode("ascii", "ignore").decode("ascii")
    return code


def generator_node(state : State) -> dict:
    if state['framework'] == 'streamlit':
        if state.get('test_status', None) is None or state.get('test_status', None) == 'passed':
            if state.get('code_success', None) is None:
                query = state['query']
                response = generator_structured_llm.invoke([
                    ('system', generator_node_prompt),
                    ('human',f"""Framework:\n{state['framework']}\nTask: {query}""")
                ])
                return {
                    'file_name' : response.file_name,
                    'code' : clean_generated_code(response.code)
                }
            elif state.get('code_success') == 0:
                query = state['query']
                response = generator_structured_llm.invoke([
                    ('system', regenerating_prompt),
                    ('human', f"Framework:\n\n{state['framework']}\noriginal query:\n{query}\n\nreviewer's reason:\n{state['fail_reason']}\n\nprevious code:\n{state['code']}")
                ])
                return {
                    'file_name' : response.file_name,
                    'code' : clean_generated_code(response.code)
                }
        else:
            query = state['query']
            response = generator_structured_llm.invoke([
                ('system', generating_clean_code_prompt),
                ('human', f"Framework:\n\n{state['framework']}\noriginal query:\n{query}\n\nprevious code:\n{state['code']}\n\nerror:\n{state['test_result']}")
            ])
            return {
                    'file_name' : response.file_name,
                    'code' : clean_generated_code(response.code)
                }
    else:
        extra_line = "\nGenerate one complete runnable Python file. Use only built-in libraries unless the user asks for something else. When the file is copied and run without command-line arguments, it must not crash or show an argparse required-arguments error. Use interactive input with EOFError handling, a safe demo, or optional command-line arguments. Put runnable demo or CLI code under if __name__ == '__main__'. Avoid infinite loops, servers, GUI windows, and long-running code."
        if state.get('test_status', None) is None or state.get('test_status', None) == 'passed':
            if state.get('code_success', None) is None:
                query = state['query']
                response = generator_structured_llm.invoke([
                    ('system', generator_node_prompt + extra_line),
                    ('human',f"""Framework:\n{state['framework']}\nTask: {query}""")
                ])
                return {
                    'file_name' : response.file_name,
                    'code' : clean_generated_code(response.code)
                }
            elif state.get('code_success') == 0:
                query = state['query']
                response = generator_structured_llm.invoke([
                    ('system', regenerating_prompt + extra_line),
                    ('human', f"Framework:\n\n{state['framework']}\noriginal query:\n{query}\n\nreviewer's reason:\n{state['fail_reason']}\n\nprevious code:\n{state['code']}")
                ])
                return {
                    'file_name' : response.file_name,
                    'code' : clean_generated_code(response.code)
                }
        else:
            query = state['query']
            response = generator_structured_llm.invoke([
                ('system', generating_clean_code_prompt + extra_line),
                ('human', f"Framework:\n\n{state['framework']}\noriginal query:\n{query}\n\nprevious code:\n{state['code']}\n\nerror:\n{state['test_result']}")
            ])
            return {
                    'file_name' : response.file_name,
                    'code' : clean_generated_code(response.code)
                }



def testing_node(state: State) -> dict:
    code = state["code"]
    try:
        code.encode("ascii")
    except UnicodeEncodeError as error:
        return {
            "test_status": "failed",
            "test_result": f"Code contains non-ASCII text: {error}"
        }
    with tempfile.NamedTemporaryFile(mode="w", suffix=".py", delete=False, encoding="utf-8") as file:
        file.write(code)
        file_path = file.name
    try:
        py_compile.compile(file_path, doraise=True)
        if state['framework'] == 'streamlit' or "input(" in code:
            return {
                "test_status": "passed",
                "test_result": "Syntax is valid"
            }
        result = subprocess.run(
            [sys.executable, file_path],
            capture_output=True,
            text=True,
            encoding="utf-8",
            timeout=5
        )
        if result.returncode == 0:
            return {
                "test_status": "passed",
                "test_result": result.stdout or "Execution completed successfully"
            }
        return {
            "test_status": "failed",
            "test_result": result.stderr
        }
    except py_compile.PyCompileError as error:
        return {
            "test_status": "failed",
            "test_result": str(error)
        }
    except subprocess.TimeoutExpired:
        return {
            "test_status": "failed",
            "test_result": "Code execution timed out. Avoid infinite loops or long-running code."
        }
    finally:
        os.remove(file_path)



def reviewer_node(state : State) -> dict:
    query = state['query']
    response = reviewer_structured_llm.invoke([
        ('system', reviewer_node_prompt),
        ('human', f"original query:\n{query}\n\nprevious code:\n{state['code']}")
    ])
    return {
        'code_success' : response.code_success,
        'fail_reason' : response.fail_reason
    }



def final_output_node(state: State) -> dict:
    return {
        'final_output': state['code']
    }


def code_testing_router(state : State):
    if state['test_status'] == 'passed':
        return 'reviewer'
    return 'generator'



def code_reviewing_router(state : State):
    if state['code_success'] == 1:
        return 'final_output'
    else:
        return 'generator'

graph = StateGraph(State)

graph.add_node('generator', generator_node)
graph.add_node('testor', testing_node)
graph.add_node('reviewer', reviewer_node)
graph.add_node('final_output', final_output_node)

graph.add_edge(START, 'generator')
graph.add_edge('generator', 'testor')
graph.add_conditional_edges('testor', code_testing_router)
graph.add_conditional_edges('reviewer', code_reviewing_router)
graph.add_edge('final_output', END)


code_generator_agent = graph.compile()

if __name__ == "__main__":
    while True:
        print("\n\n-------------------------------------CODE GENERATOR AGENT-----------------------------------------------")
        print()
        print("What Code You Want To Create ??\n")
        user_query = input("Human: ")
        response = code_generator_agent.invoke({
        'query': user_query,
        'framework': 'python'
        })
        print("AI: \n\n", response['final_output'])
