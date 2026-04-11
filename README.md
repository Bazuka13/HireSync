<div align="center">
<h1>HireSync 🚀</h1>
<p>AI-Powered Multidimensional Resume Parsing & Candidate Context Platform</p>
</div>

## 👀 Overview
HireSync represents the next generation of recruitment technology. By fusing cutting-edge Large Language Models (LLMs) orchestrated sequentially via LangGraph, we evaluate candidates comprehensively across raw skills, implicit abilities, matching taxonomies, bias detection, and fraud likelihood securely and intelligently.

Unlike primitive keyword scanners, HireSync's AI pipeline actually "reads" and parses candidate biographies contextually against the specific goals and expectations ("Dealbreakers", "Priorities") of the hiring company.

## 🛠 What We Have Built So Far (Current State)
We are currently in active development on the initial AI logic and systems integrations. 
* **LangGraph AI Orchestrator:** Engineered the foundational `PipelineOrchestrator` wrapping sequential intelligent AI `Agent` nodes evaluating asynchronous inputs. 
* **LLM Parsing Layer:** Integrated the `ParsingAgent` running robustly against the Groq Llama-3.1 API. It meticulously structures raw resume text into actionable, explicitly typed JSON schemas (`skills`, `personal_info`, `education`, etc.)
* **SQLAlchemy Database Binding:** Set up the completely relational database schemas linking `Users`, `Companies`, `CompanyContext`, `Jobs`, and tracking real-time `Candidate` progress securely behind our pipeline context. All pipeline output flows seamlessly to the database securely inside Flask's App context.
* **Secured REST Interfaces:** Configured local authentication blueprints leveraging `Flask-JWT-Extended` and wired up local fallback file saving hooks directly into the threaded AI graphs.
* **Frontend Scaffolding:** Connected a beautiful Soft-UI `Vite` + `React` / `TailwindCSS` dashboard serving dynamic graphical metrics.

## 🚀 Future Roadmap

Our goal is to activate our entire planned multidimensional agent mesh:

1. **Agent 2: Normalization Engine** 
   - Mapping parsed raw candidate skills dynamically into a strict canonical taxonomy mapping algorithm, exposing soft skill semantic connections.
2. **Agent 3: Candidate Matcher Models** 
   - Utilizing Langchain tools alongside retrieved `CompanyContext` thresholds to weigh Candidate matches aggressively with real explanatory AI reasoning.
3. **Agent 4 & 5: Trust Guardrails**
   - Bootstrapping our "Fraud Detection" and "Bias Blindspotting" nodes handling suspicious patterns in timelines or shielding recruiter viewports implicitly.
4. **Cloud Infrastructure Syncing**
   - Phasing out local file storage `local://uploads` into persistent AWS S3 streaming buckets.

## ⚡ Tech Stack
* **Core Machine Learning:** LangChain, LangGraph, Groq Cloud (Llama 3.1)
* **Backend:** Python, Flask, SQLAlchemy, JWT Auth 
* **Database:** SQLite (Local Dev) / PostgreSQL (Production)
* **Frontend Client:** React, Vite, TailwindCSS, Framer Motion

## 🏃 Running the Application

### Backend Setup
1. Define your local environment variables mimic-ing the expected schema. Make sure you slot in an active `GROQ_API_KEY`.
2. Install Python requirements: `pip install -r requirements.txt`
3. Launch Flask server: `python run.py` *(Running implicitly on port 5000)*

### Frontend Setup
1. Move to project directory and ensure Node tools are updated.
2. Run standard installation: `npm install`
3. Start Vite HMR server: `npm run dev` *(Running implicitly on port 3000)*

> Note: For standalone AI testing without engaging HTTP processes, you can safely run `python test_orchestrator.py` which mocks a safe pipeline upload locally using our test resumes.
