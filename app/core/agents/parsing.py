"""
Parsing Agent
=============
Extracts structured data from resumes using pdfplumber, docx,
and LangGraph/LLM for structuring the output.
"""

import os
import pdfplumber
import docx
from dotenv import load_dotenv
from typing import TypedDict, cast, List, Optional
from langgraph.graph import StateGraph, END
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser
from pydantic import BaseModel, Field
from app.core.llm_factory import get_llm_for_agent

# 1. Load Environment Variables
load_dotenv()

class PersonalInfo(BaseModel):
    name: str = Field(description="Full name of the candidate")
    contact: str = Field(description="Email, phone number, and LinkedIn/GitHub links if available")
    location: Optional[str] = Field(description="City, State, or Country")

class WorkExperience(BaseModel):
    company: str = Field(description="Name of the employer")
    role: str = Field(description="Job title")
    duration: str = Field(description="Employment period (e.g., Jan 2020 - Present)")
    responsibilities: List[str] = Field(description="Key achievements and duties")

class Education(BaseModel):
    institution: str = Field(description="University or school name")
    degree: str = Field(description="Degree obtained (e.g., B.Tech, BSc, High School)")
    field: Optional[str] = Field(description="Major or specialization")
    year: str = Field(description="Graduation year or duration")

class Skills(BaseModel):
    # Enforcing the 'technical and soft' requirement from the image
    technical: List[str] = Field(description="Hard skills, tools, software, methodologies")
    soft: List[str] = Field(description="Interpersonal skills, leadership, communication")

# The Master Schema
class ResumeSchema(BaseModel):
    personal_information: PersonalInfo
    work_experience: List[WorkExperience]
    education: List[Education]
    skills: Skills
    certifications: List[str] = Field(default_factory=list, description="Any certifications or licenses")
    projects: List[str] = Field(default_factory=list, description="Notable projects with brief descriptions")
    publications: List[str] = Field(default_factory=list, description="Research papers, articles, or books")


def extract_raw_text(file_path: str) -> str:
    """Reads PDF, DOCX, or TXT and returns raw text while preserving logical flow."""
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"Could not find file: {file_path}")

    ext = os.path.splitext(file_path)[1].lower()
    text = ""

    try:
        if ext == '.pdf':
            # pdfplumber handles multi-column layouts exceptionally well
            with pdfplumber.open(file_path) as pdf:
                for page in pdf.pages:
                    extracted = page.extract_text()
                    if extracted:
                        text += extracted + "\n"
        
        elif ext == '.docx':
            doc = docx.Document(file_path)
            for para in doc.paragraphs:
                text += para.text + "\n"
                
        elif ext == '.txt':
            with open(file_path, 'r', encoding='utf-8') as f:
                text = f.read()
        else:
            raise ValueError(f"Unsupported format: {ext}. Only PDF, DOCX, and TXT allowed.")
            
    except Exception as e:
        return f"Extraction Error: {str(e)}"

    return text.strip()


class Agent1State(TypedDict):
    file_path: str
    raw_text: str
    parsed_json: dict
    error: str


# Module-level model tier -- set by the orchestrator before invoking this sub-graph
_current_model_tier = "fast"

def set_parsing_model_tier(tier: str):
    """Called by the orchestrator to inject agent_config into this sub-graph."""
    global _current_model_tier
    _current_model_tier = tier or "fast"


def read_file_node(state: Agent1State):
    """Node 1: Extracts text from the file."""
    print("-> Extracting text from file...")
    text = extract_raw_text(state["file_path"])
    
    if text.startswith("Extraction Error"):
        return {"error": text, "raw_text": ""}
        
    return {"raw_text": text, "error": ""}


def parse_with_llm_node(state: Agent1State):
    if state.get("error"):
        return state 
        
    print("-> Parsing text with LLM...")
    
    # 1. Initialize the LLM via factory (tier injected by orchestrator)
    llm = get_llm_for_agent(model_tier=_current_model_tier, temperature=0)
    
    # 2. Set up the explicit parser tied to our Schema
    parser = JsonOutputParser(pydantic_object=ResumeSchema)
    
    # 3. Update the prompt to inject the parser's strict formatting instructions
    prompt = ChatPromptTemplate.from_messages([
        ("system", """You are a strict data extraction bot. 
        Your ONLY job is to extract data from the provided raw text and map it exactly to the required JSON schema.
        
        CRITICAL RULES:
        1. DO NOT MAKE UP DATA.
        2. If you cannot find a person's name, return an empty string "".
        3. If a section is missing, return an empty list [].
        4. You must use the EXACT keys specified in the format instructions.
        
        {format_instructions}
        """),
        ("human", "RAW TEXT:\n\n{raw_text}")
    ])
    
    # 4. Build the new chain (Prompt -> LLM -> Parser)
    chain = prompt | llm | parser
    
    try:
        # Pass both the text AND the format instructions into the prompt
        result = chain.invoke({
            "raw_text": state["raw_text"],
            "format_instructions": parser.get_format_instructions()
        })
        
        # The parser automatically returns a clean Python dictionary!
        return {"parsed_json": result} 
        
    except Exception as e:
        return {"error": f"LLM Parsing Error: {str(e)}"}


def build_agent_1_graph():
    workflow = StateGraph(Agent1State)
    
    # Add nodes
    workflow.add_node("read_file", read_file_node)
    workflow.add_node("parse_llm", parse_with_llm_node)
    
    # Define edges (The flow)
    workflow.set_entry_point("read_file")
    workflow.add_edge("read_file", "parse_llm")
    workflow.add_edge("parse_llm", END)
    
    # Compile the graph
    return workflow.compile()


class ParsingAgent:
    """Resume parsing agent integrated with LangGraph and ChatGroq."""

    def __init__(self):
        self.app = build_agent_1_graph()

    def parse(self, file_path: str) -> dict:
        """
        Parse a resume file and return structured data.
        """
        initial_state: Agent1State = {
            "file_path": file_path, 
            "raw_text": "", 
            "parsed_json": {}, 
            "error": ""
        }
        final_state = self.app.invoke(initial_state)
        
        if final_state.get("error"):
            raise Exception(final_state["error"])
            
        parsed_data = final_state["parsed_json"]
        parsed_data["raw_text"] = final_state.get("raw_text", "")
        return parsed_data
