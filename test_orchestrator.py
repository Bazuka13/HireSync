import os
import json
from app.core.orchestrator import PipelineOrchestrator

def main():
    print("Initializing PipelineOrchestrator...")
    orchestrator = PipelineOrchestrator()
    
    file_path = os.path.abspath("tests/resumetest2.pdf")
    print(f"Testing with file: {file_path}")
    
    # Dummy job description since it's not used in parsing yet
    job_description = {"title": "Software Engineer"}
    
    try:
        result = orchestrator.process_resume(file_path, job_description)
        print("\n=== SUCCESS ===")
        print(json.dumps(result, indent=2))
    except Exception as e:
        print("\n=== FAILED ===")
        print(f"Error: {e}")

if __name__ == "__main__":
    main()
