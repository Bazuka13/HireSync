"""
Vector Store Service
====================
ChromaDB helper for embedding storage and similarity search.
"""

import chromadb
from chromadb.utils import embedding_functions
import numpy as np
from flask import current_app
from app.models.database import db, Candidate, Job

# 1. Setup Persistent Client
# Path is relative to project root
client = chromadb.PersistentClient(path="./chroma_db_data")

# 2. Embedding Function
# SentenceTransformer is used for free and fast local embeddings
ef = embedding_functions.DefaultEmbeddingFunction()

# 3. Initialize Collections
skills_coll = client.get_or_create_collection(name="skills_taxonomy", embedding_function=ef)
candidate_coll = client.get_or_create_collection(name="candidate_embeddings", embedding_function=ef)

class VectorService:
    @staticmethod
    def sync_candidate_to_vector(candidate_id, resume_summary, metadata):
        """
        Saves Postgres Candidate to ChromaDB.
        Uses the same ID to maintain the link.
        """
        try:
            candidate_coll.add(
                ids=[str(candidate_id)],
                documents=[resume_summary],
                metadatas=[metadata] # e.g. {"job_id": 1, "company_id": 2}
            )
            # Update Postgres flag
            candidate = Candidate.query.get(candidate_id)
            if candidate:
                candidate.is_vectorized = True
                db.session.commit()
            return True
        except Exception as e:
            print(f"Vector Sync Error: {e}")
            return False

    @staticmethod
    def search_similar_candidates(job_desc_text, job_id, n_results=5):
        """
        Search for candidates based on Job Description.
        Used by the Matching Agent.
        """
        try:
            results = candidate_coll.query(
                query_texts=[job_desc_text],
                n_results=n_results,
                where={"job_id": job_id} # Filter by specific job
            )
            return results['ids'][0] if results['ids'] else []
        except Exception as e:
            print(f"Vector Search Error: {e}")
            return []

    @staticmethod
    def normalize_extracted_skill(raw_skill):
        """
        Normalization Agent: Maps raw skills to standardized taxonomy.
        'ReactJS' -> 'React.js'
        """
        try:
            results = skills_coll.query(
                query_texts=[raw_skill],
                n_results=1
            )
            # If similarity is high enough, return the normalized document
            if results['documents'] and results['distances'][0][0] < 0.4:
                return results['documents'][0][0]
            return raw_skill
        except Exception as e:
            print(f"Normalization Error: {e}")
            return raw_skill

    @staticmethod
    def calculate_semantic_gap(candidate_id, job_id):
        """
        Gap Analysis: Calculates cosine similarity between Candidate and Job Description.
        """
        try:
            # 1. Get Candidate document from Chroma
            candidate_res = candidate_coll.get(ids=[str(candidate_id)], include=['documents', 'embeddings'])
            if not candidate_res['documents']:
                return {"error": "Candidate embedding not found", "similarity": 0}

            candidate_doc = candidate_res['documents'][0]
            candidate_emb = candidate_res['embeddings'][0]

            # 2. Get Job from Postgres
            job = Job.query.get(job_id)
            if not job or not job.description:
                return {"error": "Job or description not found", "similarity": 0}

            # 3. Embed Job Description on the fly (or store it in Chroma later)
            job_emb = ef([job.description])[0]

            # 4. Calculate Cosine Similarity
            # formula: dot(A, B) / (norm(A) * norm(B))
            cand_vector = np.array(candidate_emb)
            job_vector = np.array(job_emb)
            
            dot_product = np.dot(cand_vector, job_vector)
            norm_cand = np.linalg.norm(cand_vector)
            norm_job = np.linalg.norm(job_vector)
            
            similarity = dot_product / (norm_cand * norm_job)
            
            return {
                "candidate_id": candidate_id,
                "job_id": job_id,
                "similarity_score": float(similarity),
                "semantic_match": "High" if similarity > 0.8 else "Medium" if similarity > 0.5 else "Low"
            }
        except Exception as e:
            print(f"Gap Analysis Error: {e}")
            return {"error": str(e), "similarity": 0}
