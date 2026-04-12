# 🌌 HireSync: Enterprise Talent Intelligence Swarm

<div align="center">
  <img src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" width="100%" alt="HireSync Banner" />
  <p><i>Beyond Parsing. Towards Truth.</i></p>
  
  [![Python](https://img.shields.io/badge/Python-3.10%2B-blue?style=for-the-badge&logo=python)](https://www.python.org/)
  [![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)](https://reactjs.org/)
  [![LangGraph](https://img.shields.io/badge/Orchestrator-LangGraph-FF6F00?style=for-the-badge&logo=langchain)](https://github.com/langchain-ai/langgraph)
  [![Tailwind](https://img.shields.io/badge/UI-Neumorphism-0ea5e9?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)
</div>

---

## 🚀 The Vision

Traditional Applicant Tracking Systems (ATS) are broken. They rely on simple keyword matching that can be easily gamed. **HireSync** is an enterprise-grade Talent Intelligence platform that replaces simple parsing with a **Multi-Agent Swarm**. 

HireSync doesn't just read resumes; it **audits** them. By injecting custom **Company Context** (mission, tech stack, and values) and running a graph-based audit pipeline, HireSync provides a depth of analysis previously only available to human expert recruiters.

---

## 🧠 The Intelligence Swarm (LangGraph)

HireSync orchestrates a collaborative swarm of 5 specialized AI agents to process every candidate:

### 1. 🔍 Deep Parser
*   **Role**: Converts unstructured PDF/Docx files into rich JSON structures.
*   **Intelligence**: Identifies hidden semantic relationships between roles and achievements.

### 2. 🧩 Skill Normalizer
*   **Role**: Maps ad-hoc skill terms to industry-standard taxonomies.
*   **Intelligence**: Uses a **Vector RAG (ChromaDB)** to ensure that "JS Ninja" is correctly mapped to "Senior Frontend Engineer (React/Node)".

### 3. 🎯 Match Intelligence
*   **Role**: Preforms a 360-degree gap analysis against the Job Description.
*   **Intelligence**: Goes beyond "Do they have X skill?" to "How did they apply X skill in a high-stakes environment?".

### 4. 📈 Experience Auditor
*   **Role**: Evaluates seniority with contextual logic.
*   **Intelligence**: Adjusts seniority based on company tier. It knows that 2 years leading a 5-person startup is often more "Senior" than 5 years as a maintainer in a legacy enterprise.

### 5. 🛡️ Integrity Guard (Fraud Detection)
*   **Role**: The final line of defense against resume inflation.
*   **Intelligence**: Analyzes the resume for AI-generated patterns, timeline inconsistencies, and logical fallacies in skill progression.

---

## ✨ Unique Features

| Feature | Description |
| :--- | :--- |
| **Soft UI Design** | A premium, Neumorphic interface that provides a tactical, high-end "command center" feel. |
| **Recursive Context** | The platform dynamically updates its audit logic as it learns more about your company's hiring preferences. |
| **XAI (Explainable AI)** | Every match score comes with a detailed reasoning report—no black-box decisions. |
| **Global API Layer** | SaaS-ready enterprise API for programmatic resume ingestion and status polling. |
| **Model Toggling** | Switch between **Groq (Speed)** for bulk processing and **OpenAI (Precision)** for executive hires. |

---

## 🏗️ Architecture

```mermaid
graph TD
    A[Candidate Resume] --> B[FastAPI Gateway]
    B --> C[LangGraph Orchestrator]
    
    subgraph Swarm[Multi-Agent Swarm]
        C --> D[Agent 1: Parse]
        D --> E[Agent 2: Normalize]
        E --> F[Agent 3: Match]
        F --> G[Agent 4: Exp Audit]
        G --> H[Agent 5: Integrity]
    end
    
    H --> I[PostgreSQL Database]
    I --> J[Soft UI Dashboard]
    
    subgraph RAG[Skill Knowledge Base]
        E <--> K[(ChromaDB)]
    end
    
    subgraph Identity[Auth & Config]
        L[JWT Provider] <--> J
        M[Company Context] --> C
    end
```

---

## 🛠️ Setup & Installation

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL
- API Keys: Groq, OpenAI

### 1. Backend Setup
```bash
# Clone and enter directory
cd hiresync

# Install Python dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your GROQ_API_KEY, OPENAI_API_KEY, and DATABASE_URL

# Initialize Database
python migrate_db.py

# Run server
python run.py
```

### 2. Frontend Setup
```bash
# Navigate to source or root
npm install

# Run dev server
npm run dev
```

---

## 🔒 Security & Deployment

- **JWT Authentication**: Secure stateless auth for all API endpoints.
- **Audited Logs**: Every AI decision is logged for compliance and bias monitoring.
- **S3 Storage**: Resumes are safely stored via AWS S3 with signed URL access.

---

## 📄 License

Internal Project - All Rights Reserved.

<div align="center">
  <sub>Built with ❤️ by the HireSync Team</sub>
</div>
