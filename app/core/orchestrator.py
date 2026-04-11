# app/core/orchestrator.py

from typing import TypedDict, Optional, Dict, Any
from langgraph.graph import StateGraph, END

# ==========================================
# 1. IMPORT SUB-AGENTS FROM NEW DIRECTORY
# ==========================================
# We import directly from your new agents folder structure
from app.core.agents.parsing import build_agent_1_graph
import time

# Initialize the parsing sub-graph
parser_subgraph = build_agent_1_graph()

# ==========================================
# 2. DEFINE THE MASTER STATE
# ==========================================
class MasterState(TypedDict):
    candidate_id: int
    file_path: str
    
    # Context & Configuration injected from PostgreSQL
    company_context: Dict[str, Any]  
    agent_config: Dict[str, Any]     
    
    # Outputs from the Agents
    parsed_profile: Optional[dict]      
    normalized_skills: Optional[dict]   
    match_results: Optional[dict]       
    
    # Pipeline Tracking
    error: Optional[str]
    current_status: str

# ==========================================
# 3. DEFINE THE NODES (THE ROUTING LOGIC)
# ==========================================
def initialize_pipeline_node(state: MasterState):
    print(f"\n[ORCHESTRATOR] STARTING PIPELINE FOR CANDIDATE: {state['candidate_id']}")
    
    # Update status to INITIALIZING
    try:
        from app import db
        from app.models.database import Candidate
        import time
        candidate = Candidate.query.get(state["candidate_id"])
        if candidate:
            candidate.status = "INITIALIZING"
            db.session.commit()
    except Exception:
        pass
    
    return {"current_status": "INITIALIZING"}


def run_parsing_agent_node(state: MasterState):
    print(f"[ORCHESTRATOR] -> Handing over to Agent 1 (Parsing)...")
    
    # Isolate state for Agent 1
    agent_1_initial_state = {
        "file_path": state["file_path"],
        "raw_text": "",
        "parsed_json": {},
        "error": ""
    }
    
    # Update status to PARSING
    try:
        from app import db
        from app.models.database import Candidate
        candidate = Candidate.query.get(state["candidate_id"])
        if candidate:
            candidate.status = "PARSING"
            db.session.commit()
    except Exception:
        pass
    
    # Execute the sub-graph
    result = parser_subgraph.invoke(agent_1_initial_state)
    
    if result.get("error"):
        print(f"[ORCHESTRATOR] [ERROR] Agent 1 Failed: {result['error']}")
        
        # Log failure logic here if needed (via fallback or outside Node)
        try:
            from app import db
            from app.models.database import Candidate
            candidate = Candidate.query.get(state["candidate_id"])
            if candidate:
                candidate.status = "error"
                db.session.commit()
        except RuntimeError:
            pass # Testing without app context
            
        return {"error": result["error"], "current_status": "FAILED_AT_PARSING"}
        
    print(f"[ORCHESTRATOR] [OK] Agent 1 Parsing Successful!")
    
    # Update status to NORMALIZING (Stub progress)
    try:
        from app import db
        from app.models.database import Candidate
        candidate = Candidate.query.get(state["candidate_id"])
        if candidate:
            parsed = result["parsed_json"]
            personal_info = parsed.get("personal_information", {})
            candidate.name = personal_info.get("name")
            candidate.email = personal_info.get("contact")
            candidate.location = personal_info.get("location")
            candidate.parsed_data = parsed
            candidate.status = "EXTRACTING_DATA" # Intermediate step
            db.session.commit()
            time.sleep(1.2) # UI Visibility
    except Exception:
        pass

    return {
        "parsed_profile": result["parsed_json"],
        "current_status": "PARSING_COMPLETE"
    }

def run_normalization_agent_node(state: MasterState):
    print(f"[ORCHESTRATOR] -> Handing over to Agent 2 (Normalization)...")
    
    from app.core.agents.normalization import run_normalization_agent_node as agent_2_logic
    
    # Execute the agent logic
    result = agent_2_logic(state)
    
    # Update status and save results to PostgreSQL
    try:
        from app import db
        from app.models.database import Candidate
        candidate = Candidate.query.get(state["candidate_id"])
        if candidate:
            candidate.status = "NORMALIZING"
            db.session.commit()
            
            # Save the tags to Candidate.skills as requested
            candidate.skills = result["normalized_skills"]
            candidate.status = "MATCHING_READY" # Moving to next stage
            db.session.commit()
            print(f"[ORCHESTRATOR] Successfully synced {len(candidate.skills)} skills to PostgreSQL.")
    except Exception as e:
        print(f"[ORCHESTRATOR] Database update failed: {e}")

    return {
        "normalized_skills": result["normalized_skills"],
        "current_status": "NORMALIZATION_COMPLETE"
    }

# ==========================================
# 4. BUILD THE MASTER GRAPH
# ==========================================
def build_master_orchestrator():
    workflow = StateGraph(MasterState)
    
    # Add Nodes
    workflow.add_node("Initialize", initialize_pipeline_node)
    workflow.add_node("Agent_1_Parsing", run_parsing_agent_node)
    workflow.add_node("Agent_2_Normalizing", run_normalization_agent_node)
    
    # Define Edges
    workflow.set_entry_point("Initialize")
    workflow.add_edge("Initialize", "Agent_1_Parsing")
    
    # Conditional routing: If Agent 1 fails, stop. Otherwise, go to Agent 2.
    def check_parsing_status(state: MasterState):
        if state.get("error"):
            return "end"
        return "continue"
        
    workflow.add_conditional_edges(
        "Agent_1_Parsing",
        check_parsing_status,
        {
            "continue": "Agent_2_Normalizing", 
            "end": END
        }
    )
    
    # End the pipeline after Agent 2 (until we build Agent 3)
    workflow.add_edge("Agent_2_Normalizing", END)
    
    return workflow.compile()


# ==========================================
# 5. STANDALONE TESTING LOGIC
# ==========================================
if __name__ == "__main__":
    # Ensure this points to a valid test file relative to where you run the script
    TEST_FILE = "tests/resumetest2.pdf"
    
    mock_company_context = {
        "industry": "Tech",
        "type": "Scale-up",
        "dealbreakers": ["No relevant degree", "Less than 1 year experience"],
        "priorities": ["Technical Skills", "Cultural Fit"]
    }
    
    mock_agent_config = {
        "parsing_agent": {"model_tier": "fast"},
        "normalization_agent": {"threshold": 0.70}
    }
    
    app_graph = build_master_orchestrator()
    
    initial_state = {
        "candidate_id": 999, # Dummy ID
        "file_path": TEST_FILE,
        "company_context": mock_company_context,
        "agent_config": mock_agent_config,
        "parsed_profile": None,
        "normalized_skills": None,
        "match_results": None,
        "error": None,
        "current_status": "QUEUED"
    }
    
    final_state = app_graph.invoke(initial_state)
    
    import json
    print("\n" + "="*50)
    print(f"FINAL PIPELINE STATUS: {final_state['current_status']}")
    print("="*50)
    print("\n[PARSED PROFILE OUTPUT:]")
    if final_state.get('parsed_profile'):
        print(json.dumps(final_state['parsed_profile'], indent=2))
    else:
        print("No parsed profile found.")