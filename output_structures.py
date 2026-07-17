from pydantic import BaseModel, Field
from typing import Literal



# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 
#                                           DEEP RESEARCH DATA STRUCTURES
# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 


class ClassifierOutputStructure(BaseModel):
    classification : Literal['simple','research']


class PlannerOutputStructure(BaseModel):
    search_queries : list[str] = Field(
        min_length=1,
        max_length=5
    )


# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 
#                                           CODE GENERATOR PROMPTS
# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 


class GeneratorOutputStructure(BaseModel):
    file_name : str = "generated_code.py"
    code : str


class ReviewerOutputStructure(BaseModel):
    code_success : int
    fail_reason : str


# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 
#                                           APPLICATION GENERATOR PROMPTS
# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 


class ApplicationTask(BaseModel):
    unit_name: str
    task: str


class ApplicationPlannerOutputStructure(BaseModel):
    framework: Literal['python', 'streamlit']
    application_structure: str
    execution_order: list[str]
    tasks: list[ApplicationTask]


# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 
#                                           APPLICATION GENERATOR PROMPTS
# ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- 


class UserProfileStructure(BaseModel):
    name: str = Field(description="Candidate's full name")
    primary_role: str = Field(description="Main job role the candidate is best suited for")
    secondary_roles: list[str] = Field(description="Other suitable job roles")
    experience: float = Field(description="Total years of professional experience")
    skills: list[str] = Field(description="Technical and professional skills")
    projects: list[str] = Field(description="Important projects completed by the candidate")
    achievements: list[str] = Field(description="Awards, certifications, publications or major achievements")
    education: str = Field(description="Highest education or relevant qualifications")
    summary: str = Field(description="A concise professional summary")
    preferred_locations: list[str] = Field(description="Preferred work locations if mentioned, otherwise empty")
    work_type: list[str] = Field(description="Preferred work type suc as Remote, Hybrid or On-site if mentioned")
    keywords: list[str] = Field(description="Important search keywords for finding matching jobs")


class JobsSearchQueriesStructure(BaseModel):
    primary_query : str = Field(description='this is the primary query for jobs search')
    secondary_queries : list[str] = Field(description='these are the secondary queries for jobs search')


class Project(BaseModel):
    title: str = Field(description="Project name.")
    description: str = Field(description="Brief description highlighting technologies used, important features and impact.")


class Education(BaseModel):
    degree: str = Field(description="Degree or qualification.")
    institute: str = Field(description="School, college or university name.")
    year: str = Field(description="Graduation year or expected graduation year.")


class OptimizedResumeStructure(BaseModel):
    name: str = Field(description="Candidate's full name.")
    headline: str = Field(description="Professional headline optimized for the target job.")
    summary: str = Field(description="Professional summary tailored to the target job while remaining truthful.")
    skills: list[str] = Field(description="Technical and professional skills ordered from most relevant to least relevant for the target job.")
    experience: int = Field(description="Professional experience of user")
    projects: list[Project] = Field(description="Projects ordered by relevance to the target job.")
    education: list[Education] = Field(description="Educational qualifications.")