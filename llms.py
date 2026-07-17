from langchain_groq import ChatGroq
from langchain_tavily import TavilySearch
from output_structures import ClassifierOutputStructure, PlannerOutputStructure, GeneratorOutputStructure, ReviewerOutputStructure, ApplicationPlannerOutputStructure
from dotenv import load_dotenv
from langchain_mistralai import ChatMistralAI
from langchain_google_genai import ChatGoogleGenerativeAI
from output_structures import UserProfileStructure, JobsSearchQueriesStructure, OptimizedResumeStructure
load_dotenv()


tavily_tool = TavilySearch(max_results = 1)


# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 
#                                           DEEP RESEARCH LLMs
# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 


groq_llm = ChatGroq(model='openai/gpt-oss-120b')

# classifier structured llms 
classifier_structure_llm = groq_llm.with_structured_output(ClassifierOutputStructure)
planner_structure_llm = groq_llm.with_structured_output(PlannerOutputStructure)


# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 
#                                          CODE GENERATOR PROMPTS
# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 


generator_structured_llm = groq_llm.with_structured_output(GeneratorOutputStructure)
reviewer_structured_llm = groq_llm.with_structured_output(ReviewerOutputStructure)


# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 
#                                           APPLICATION GENERATOR PROMPTS
# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 


application_planner_structured_llm = groq_llm.with_structured_output(ApplicationPlannerOutputStructure)


# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 
#                                           AI JOB ASSISTANT PROMPTS
# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 


llm1 = ChatMistralAI(model="mistral-small-latest")
llm2 = ChatGoogleGenerativeAI(model="gemini-2.5-flash")

llm1_profile_data_structured = ChatMistralAI(model="mistral-small-latest").with_structured_output(UserProfileStructure)
llm2_profile_data_structured = ChatGoogleGenerativeAI(model="gemini-2.5-flash").with_structured_output(UserProfileStructure)

llm1_jobs_queries_structured = ChatMistralAI(model="mistral-small-latest").with_structured_output(JobsSearchQueriesStructure)
llm2_jobs_queries_structured = ChatGoogleGenerativeAI(model="gemini-2.5-flash").with_structured_output(JobsSearchQueriesStructure)

llm1_optimized_resume_structured = ChatMistralAI(model="mistral-small-latest").with_structured_output(OptimizedResumeStructure)
llm2_optimized_resume_structured = ChatGoogleGenerativeAI(model="gemini-2.5-flash").with_structured_output(OptimizedResumeStructure)