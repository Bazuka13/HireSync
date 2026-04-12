
import os
from dotenv import load_dotenv
from langchain_groq import ChatGroq

load_dotenv()

def test_groq():
    key = os.getenv("GROQ_API_KEY")
    if not key:
        print("ERROR: GROQ_API_KEY not found in .env")
        return
    
    print(f"Testing Groq with key: {key[:5]}...{key[-5:]}")
    try:
        llm = ChatGroq(model="llama-3.1-8b-instant")
        res = llm.invoke("Hello, are you online?")
        print(f"SUCCESS: {res.content}")
    except Exception as e:
        print(f"FAILED: {e}")

if __name__ == "__main__":
    test_groq()
