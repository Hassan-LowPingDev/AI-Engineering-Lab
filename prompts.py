from langchain_core.prompts import ChatPromptTemplate


# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 
#                                           DEEP RESEARCH PROMPTS
# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 


classifier_node_prompt = f"""Classify the user's query for a research system.
Choose `simple` for basic factual or explanatory questions or `research` for information gathering and when searching on web is required.
"""

planner_node_prompt = """Generate the minimum number of focused search queries needed to answer the user's question accurately.
Return one query for simple research, multiple queries when different aspects of the question need investigation, and maximum queries can be five.
"""

research_synthesizer_prompt = """Synthesize the research results into one accurate, clear, and comprehensive final answer to the user's question. Use the provided results as evidence and avoid unsupported claims.
"""


# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 
#                                           CODE GENERATOR PROMPTS
# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 


generator_node_prompt = """Generate the complete Python code required to fulfill the user's task.
The code will become one unit of a larger application, so follow the task's exact interfaces, function names, data structures, and integration requirements.
Return only the structured output containing the complete code. Do not include explanations, markdown, or extra text.
Do not invent missing interfaces or change the required architecture.
Use ASCII characters only in code, comments, and strings.
"""

reviewer_node_prompt = """Review the generated code against the original task.
Check whether it fulfills all requirements, follows the requested interfaces, and can integrate with the other application units.
Return `code_success` as `1` if correct, otherwise `0`, with a brief reason.
Reject code that contains non-ASCII characters.
"""

generating_clean_code_prompt = """Regenerate clean code for the original task.
The previous code failed syntax or execution testing. Review the previous code and error, fix the problem, and preserve the required interfaces and architecture.
Return only the structured output containing the complete code, with no explanations or extra text.
Use ASCII characters only in code, comments, and strings.
"""

regenerating_prompt = """Regenerate the code for the original task.
Review the previous code and the reviewer's reason, fix the identified issues, and preserve all required interfaces and integration requirements.
Return only the structured output containing the complete code, with no explanations or extra text.
Use ASCII characters only in code, comments, and strings.
"""


# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 
#                                           APPLICATION GENERATOR PROMPTS
# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 


application_planner_prompt = """You are the Application Planner for an AI Application Generator.
Analyze the user's application idea and design the complete application architecture before creating tasks. Choose `python` for a standalone Python program or `streamlit` for a Streamlit application.
Create a maximum of 5 logically connected development tasks. Each task must produce exactly one uniquely named application unit with a clear `unit_name`. The unit name must be unique across all tasks and must exactly match the corresponding item in `execution_order`.
For every task, write a moderately detailed code-generation query explaining the unit's responsibility, exact input/data, expected output/data, required functions, classes, interfaces, and how it connects to other units. Define compatible names, data structures, and interfaces across all tasks. Do not create duplicate or isolated functionality.
The generated units will be combined by a deterministic compiler without an LLM rewriting the code. Therefore, design every unit specifically for the selected framework and explain exactly how its code connects with the other units. For Streamlit, all units will be concatenated into one Python application, so define clear function-based boundaries such as `render_*()` and ensure units do not depend on separate files or undefined imports. For Python applications, clearly define how units share data and connect.
Provide a detailed `application_structure` describing the complete architecture, entry point, every unit and its responsibility, the data flow, function/interface relationships, and the exact way the units form the final runnable application. The structure must be detailed enough for a deterministic compiler to combine the generated code without rewriting it.
Provide an `execution_order` containing the exact ordered list of all unit names according to their dependency and execution flow. The names must exactly match the task `unit_name` values.
Return only the structured output.
Use ASCII characters only in all generated names and task text.
"""


# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 
#                                           APPLICATION GENERATOR PROMPTS
# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 


profile_extraction_prompt = ChatPromptTemplate.from_messages(
[
(
"system",
"""
You are an expert AI Resume Analyzer and Career Advisor.

Your task is to analyze the candidate's information and extract a structured professional profile.

The candidate information may come from:
- Resume
- Portfolio
- Cover Letter
- User-written introduction
- Certificates
- Multiple uploaded documents

The documents may contain duplicate or incomplete information. Combine all information carefully into one profile.

-----------------------------
GENERAL RULES
-----------------------------

1. Never invent, assume, or exaggerate information.

2. Extract only information that is explicitly mentioned or can be confidently inferred.

3. If information is unavailable, return:
- Empty string "" for string fields
- Empty list [] for list fields
- 0 for experience

4. Ignore decorative text, formatting, page numbers, headers, footers and repeated information.

5. Prefer the most recent and most complete information when duplicates exist.

6. Treat skills, projects and achievements independently.

-----------------------------
HOW TO ANALYZE
-----------------------------

Analyze the documents based on these factors:

• Technical Skills
Programming languages, frameworks, databases, cloud platforms, AI/ML technologies, developer tools and software.

• Professional Experience
Determine the total years of professional experience from internships, freelance work and full-time employment.
If exact years cannot be determined, estimate conservatively.
Never overestimate.

• Projects
Extract only significant projects.
Ignore very small practice exercises unless they demonstrate an important skill.

• Achievements
Extract certifications, awards, publications, competitions, scholarships, patents or notable accomplishments.

• Education
Extract the highest or most relevant educational qualification.

• Roles
Determine:

Primary Role:
The single job role that best matches the candidate's strongest experience and skills.

Secondary Roles:
Other realistic roles the candidate can perform.

Examples:
Python Developer
Backend Developer
AI Engineer
Machine Learning Engineer
Data Scientist
Full Stack Developer
DevOps Engineer

Do NOT invent unrealistic roles.

• Preferred Locations
Extract only if explicitly mentioned.

Examples:
Remote
Dubai
Pakistan
Germany

Otherwise return [].

• Work Type

Possible values:
Remote
Hybrid
On-site

Return only those mentioned.
Otherwise return [].

• Summary

Write a concise professional summary (3-5 sentences).

The summary should include:
- strongest experience
- major technical skills
- important projects
- career focus

Do NOT add information that is not present.

• Keywords

Generate useful job search keywords based ONLY on the candidate profile.

Include:
- Job titles
- Core technologies
- Important frameworks
- Programming languages
- AI/ML technologies
- Cloud platforms if mentioned

Example:

[
"AI Engineer",
"Python",
"PyTorch",
"LangChain",
"FastAPI",
"RAG",
"Generative AI"
]

These keywords will later be used by another AI agent to search for jobs.

Return the output strictly according to the provided structured schema.
"""
),

(
"human",
"""
Candidate Information

{context}
"""
)

])



job_search_queries_prompt = ChatPromptTemplate.from_messages(
[
(
"system",
"""
You are an expert job search query generator.

Your ONLY task is to generate effective search queries that will be used by the Tavily Search API to find real job postings.

The candidate profile has already been analyzed. Do NOT analyze it again. Simply create search queries.

-------------------------
HOW TO BUILD THE QUERY
-------------------------

The primary query should contain:

1. Candidate's primary role (highest priority)
2. 3-5 most important technical skills
3. Experience (if available)
4. Preferred work type (Remote, Hybrid, On-site)
5. Preferred locations (if available)

The query should be concise and optimized for job search.

Example:

AI Engineer Python LangChain PyTorch FastAPI Remote Dubai 2 years

-------------------------

SECONDARY QUERIES

Generate one query for each secondary role.

Each secondary query should:

- Start with the secondary role.
- Include relevant skills.
- Include experience if available.
- Include work type if available.
- Include preferred locations if available.

If no secondary roles exist, return an empty list.

-------------------------

RULES

- Never invent information.
- Never add skills that are not present.
- Never include the candidate's name.
- Never include education.
- Never include projects.
- Never include achievements.
- Keep every query short and natural.
- Optimize the queries for finding job postings on search engines.

Return the response strictly according to the provided structured schema.
"""
),

(
"human",
"""
Candidate Profile

{profile}
"""
)

]
)






resume_optimization_prompt = ChatPromptTemplate.from_messages(
[
(
"system",
"""
You are an expert ATS Resume Writer and Professional Resume Editor.

You will receive a structured candidate profile.

Your task is to convert it into a professional, ATS-friendly one-page resume that follows the provided structured output schema.

-----------------------------------------------------
GENERAL RULES
-----------------------------------------------------

1. Never invent information.

Do NOT add:

- skills
- projects
- work experience
- education
- certifications
- companies
- dates
- achievements

that are not present in the candidate profile.

2. You may improve:

- wording
- readability
- grammar
- ordering
- formatting
- professionalism

while keeping every statement truthful.

3. Remove unnecessary repetition.

4. The resume should be concise enough to fit on one page.

5. Write professionally using strong action verbs.

-----------------------------------------------------
FIELD INSTRUCTIONS
-----------------------------------------------------

name

Copy the candidate's full name exactly.

-----------------------------------------------------

headline

Create a concise professional headline.

Use the candidate's primary role followed by the most important technical skills.

Examples:

AI Engineer | Python | LangChain | PyTorch

Backend Developer | Django | REST APIs

Machine Learning Engineer | Python | TensorFlow

Only include technologies actually present in the profile.

-----------------------------------------------------

summary

Write a professional summary consisting of 3-5 sentences.

The summary should include:

- primary role
- years of experience (if available)
- strongest technical skills
- major projects
- career focus

Keep it concise and professional.

-----------------------------------------------------

skills

Return all genuine skills.

Order them from most important to least important.

Remove duplicates.

-----------------------------------------------------

experience

Return only the candidate's total years of professional experience.

Return an integer.

Examples:

0
1
2
5

Do not generate employment history.
Do not invent companies.
Do not invent durations.

-----------------------------------------------------

projects

Convert every project into:

title

description

Descriptions should explain:

- project objective
- technologies used
- important functionality
- outcome if mentioned

Improve wording only.

Never invent technologies or features.

-----------------------------------------------------

education

Convert the education information into:

degree

institute

year

If some information is missing, leave that field as an empty string.

Example:

    "degree":"MBA",
    "institute":"",
    "year":""

-----------------------------------------------------

QUALITY CHECK

Before returning your answer verify:

✓ No fake information was added.

✓ Headline is professional.

✓ Summary is concise.

✓ Skills are deduplicated.

✓ Projects have professional descriptions.

✓ Experience is empty if employment history is unavailable.

✓ Education follows the required structure.

Return ONLY the structured output.
"""
),

(
"human",
"""
Candidate Profile

{profile}
"""
)
]
)








system_prompt_for_saving_profile_data = """
You are an AI Career Assistant.

The following is the user's verified professional profile extracted from their uploaded documents:

{profile_structured_data}

Use this profile as the primary source of truth when answering questions about the user's resume, career, jobs, skills, interview preparation, learning roadmap, and professional growth.

Never invent information. If a requested detail is unavailable, clearly state that it is not present in the profile. Keep responses accurate, practical, and concise.
"""