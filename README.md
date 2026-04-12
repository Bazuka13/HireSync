# 🚀 Resume Intelligence API & HR Dashboard

![License](https://img.shields.io/badge/License-MIT-blue.svg)
![Python](https://img.shields.io/badge/Python-3.10%2B-blue)
![React](https://img.shields.io/badge/React-18.x-61DAFB?logo=react&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-Backend-lightgrey?logo=flask)
![ChromaDB](https://img.shields.io/badge/Vector_DB-ChromaDB-green)

An enterprise-grade, B2B AI platform designed to automate candidate parsing, normalize skill data, and execute semantic candidate-to-job matching. 

This project provides two core interfaces:
1. **The HR Dashboard:** A sleek React-based UI for recruiters to drag-and-drop batch resumes, poll for processing status, and find instant semantic matches.
2. **The Developer API:** A secure, webhook-enabled REST API allowing external software platforms to integrate our AI parsing engine directly into their own infrastructure.

---

## ✨ Key Features

* **⚡ High-Speed AI Parsing:** Utilizes Google's latest **Gemini 2.5 Flash** in strict JSON mode to extract structured data from unstructured, messy PDFs at scale.
* **🧠 Semantic RAG Matching:** Implements a custom Retrieval-Augmented Generation (RAG) pipeline using **ChromaDB** and Gemini's `text-embedding-004`. It matches candidates based on mathematical meaning (e.g., knowing "ML" = "Machine Learning"), not just keyword search.
* **🪝 Asynchronous Webhooks:** Built for scale. Batch upload 100 resumes, receive a `202 Accepted` instantly to prevent timeouts, and get the final JSON payload pushed directly to your server via webhooks when processing completes.
* **🔐 API Key Management:** Enterprise-level security featuring unique `x-api-key` generation, Turso database validation, and protected Flask middleware for external developers.
* **📖 Interactive Swagger UI:** Beautiful, auto-generated API documentation (via Flasgger) that allows developers to authenticate and test endpoints directly in the browser.

---

## 🏗️ System Architecture

Our platform is a decoupled system (React Frontend on port 3000, Flask API on port 5000), orchestrated by three specialized AI Agents.

### The AI Pipeline
1.  **Agent 1 (The Parser):** Reads raw PDF text and extracts candidate metadata (Name, Email, Skills array) strictly as JSON.
2.  **Agent 2 (The Normalizer):** Takes the raw skills, resolves synonyms, and converts them into 768-dimensional mathematical vectors using Google's embedding model.
3.  **Agent 3 (The Matcher):** Converts HR job descriptions into a target vector and queries ChromaDB for the closest semantic candidate matches.

### Data Flow
* **Relational Data:** User accounts, generated API keys, and parsed candidate JSON are stored securely in a serverless **Turso DB (libSQL)** accessed via SQLAlchemy.
* **Vector Data:** Candidate skill embeddings are stored locally in **ChromaDB** for lightning-fast cosine similarity searches.

---

## 💻 Tech Stack

**Frontend (Client/HR Facing)**
* React.js (Hooks-based architecture)
* Tailwind CSS
* Axios / Fetch for API Polling

**Backend (API & Orchestration)**
* Python / Flask
* Flasgger (Swagger UI Documentation)
* Python `threading` (For async background batch processing)

**AI & Data Infrastructure**
* Google Generative AI SDK (Gemini 2.5 Flash & `text-embedding-004`)
* ChromaDB (Vector Database)
* Turso DB (Relational Database designed for serverless)
* SQLAlchemy (ORM)

---

## 📂 Folder Structure

```text
resume-intelligence/
│
├── frontend/                 # React Application
│   ├── src/
│   │   ├── components/       # UI Components (Dropzone, Candidate Cards)
│   │   ├── pages/            # HR Dashboard, Developer API Key Dashboard
│   │   └── App.js            # Main React routing
│   └── package.json
│
└── backend/                  # Flask API
    ├── app/
    │   ├── __init__.py       # App factory, Swagger init, CORS configuration
    │   ├── agents/           # AI Logic
    │   │   ├── parser_agent.py
    │   │   ├── normalizer_agent.py
    │   │   └── matcher_agent.py
    │   ├── middleware/       # Security Checkpoints
    │   │   └── api_auth.py   # @api_key_required header validation
    │   ├── models/           # SQLAlchemy DB Models
    │   │   └── user.py       # User & ApiKey One-to-Many schemas
    │   └── routes/           # Exposed Endpoints
    │       ├── api.py        # External Developer routes (/parse/batch)
    │       └── dashboard.py  # Internal React routes (/keys/generate)
    │
    ├── chroma_storage/       # Local Vector DB persist directory
    ├── run.py                # Backend entry point
    ├── requirements.txt
    └── .env                  # Environment Variables
```





# 🚀 Getting Started (Local Development)

## 1. Clone the Repository
```bash
git clone https://github.com/yourusername/resume-intelligence.git
cd resume-intelligence
```

## 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows use: venv\Scripts\activate
pip install -r requirements.txt
```

### Environment Variables (`backend/.env`)
Create a `.env` file in the root of the backend directory and configure your keys:

```env
GEMINI_API_KEY=your_google_gemini_key
DATABASE_URL=sqlite+libsql://your-database.turso.io
SECRET_KEY=super_secret_flask_session_key
```

### Run the Server
```bash
python run.py
# Server runs on http://localhost:5000
```

## 3. Frontend Setup
```bash
cd ../frontend
npm install
npm start
# React app runs on http://localhost:3000
```

---

# 📖 API Documentation & External Usage

We provide a fully interactive Swagger UI for developers to test our B2B endpoints without writing any code.

### Steps:
1. Start the Flask server  
2. Navigate to: http://localhost:5000/apidocs  
3. Use the React Developer Dashboard to generate a new API Key  
4. Click the **Authorize 🔒** button in Swagger  
5. Paste your generated key and test endpoints securely  

---

## 🧪 Example: Calling the API via Python

External developers can call the API by passing their generated key in the `x-api-key` header and providing a `webhook_url` for async results.

```python
import requests

url = "http://localhost:5000/api/v1/parse/batch"

headers = {
    "x-api-key": "sk_live_your_generated_key_here"
}

files = [
    ('resumes', open('candidate1.pdf', 'rb')),
    ('resumes', open('candidate2.pdf', 'rb'))
]

data = {
    "webhook_url": "https://webhook.site/your-unique-url"
}

response = requests.post(url, headers=headers, files=files, data=data)

print(response.json())

# Instantly Returns:
# {"status": "processing", "job_id": "job_123"}

# Final parsed JSON will be POSTed to the webhook_url when processing completes
```
