import json
import chromadb
from chromadb.utils import embedding_functions
import pandas as pd
import os

def prime_taxonomy():
    print("Starting Taxonomy Priming...")
    
    # 1. Load skill.json
    with open("skill.json", "r") as f:
        taxonomy = json.load(f)

    # 2. Flatten Taxonomy
    # Format: { "id": "...", "name": "...", "category": "...", "sub_category": "..." }
    flattened_data = []
    
    for category, subcats in taxonomy.items():
        for sub_category, skills in subcats.items():
            for skill in skills:
                flattened_data.append({
                    "id": f"{category}_{sub_category}_{skill.lower().replace(' ', '_')}",
                    "name": skill,
                    "category": category,
                    "sub_category": sub_category
                })

    df = pd.DataFrame(flattened_data)
    print(f"Flattened {len(df)} skills across {len(taxonomy)} categories.")

    # 3. Setup ChromaDB
    client = chromadb.PersistentClient(path="./chroma_db_data")
    ef = embedding_functions.DefaultEmbeddingFunction()
    
    # Reset collection if exists to ensure fresh priming
    try:
        client.delete_collection(name="skills_taxonomy")
    except:
        pass
    
    skills_coll = client.create_collection(
        name="skills_taxonomy", 
        embedding_function=ef,
        metadata={"hnsw:space": "cosine"}
    )

    # 4. Push to Chroma
    # We push in chunks to avoid any payload limits
    batch_size = 100
    for i in range(0, len(df), batch_size):
        batch = df.iloc[i:i+batch_size]
        
        skills_coll.add(
            ids=batch['id'].tolist(),
            documents=batch['name'].tolist(),
            metadatas=[
                {
                    "category": row['category'], 
                    "sub_category": row['sub_category'],
                    "canonical_name": row['name']
                } for _, row in batch.iterrows()
            ]
        )
        print(f"Uploaded batch {i//batch_size + 1}")

    print("✅ Taxonomy Priming Complete!")

if __name__ == "__main__":
    prime_taxonomy()
