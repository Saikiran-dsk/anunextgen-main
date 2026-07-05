from fastapi import FastAPI, BackgroundTasks, HTTPException
from pydantic import BaseModel
import subprocess
import os
import uuid
import chromadb
from sentence_transformers import SentenceTransformer

app = FastAPI(title="AnuNextGen RAG Service")

# Initialize ChromaDB persistent client (Collections are sharded per tenant)
chroma_client = chromadb.PersistentClient(path="./chroma_data")

# Load embedding model
embedder = SentenceTransformer('all-MiniLM-L6-v2')

class RepoSyncRequest(BaseModel):
    tenant_id: str
    repo_url: str
    branch: str = "main"

class ChatRequest(BaseModel):
    tenant_id: str
    query: str

def clone_and_index_repo(tenant_id: str, repo_url: str, branch: str):
    """
    Clones a Git/Bitbucket repository and creates embeddings 
    stored in a tenant-specific Sharded ChromaDB collection.
    """
    collection = chroma_client.get_or_create_collection(name=f"tenant_{tenant_id}_repos")
    
    repo_id = str(uuid.uuid4())
    clone_dir = f"/tmp/repos/{tenant_id}/{repo_id}"
    
    try:
        # Clone Git repository
        subprocess.run(
            ["git", "clone", "--branch", branch, repo_url, clone_dir], 
            check=True, 
            stdout=subprocess.DEVNULL, 
            stderr=subprocess.DEVNULL
        )
        
        chunks = []
        metadatas = []
        ids = []
        
        # Simple extraction and chunking
        for root, _, files in os.walk(clone_dir):
            for file in files:
                if file.endswith(('.py', '.md', '.java', '.js', '.ts', '.tsx', '.txt')):
                    file_path = os.path.join(root, file)
                    try:
                        with open(file_path, 'r', encoding='utf-8') as f:
                            content = f.read()
                            # Basic chunk logic (for demo purposes)
                            chunk = content[:1000] 
                            chunks.append(chunk)
                            metadatas.append({"file": file, "repo": repo_url})
                            ids.append(str(uuid.uuid4()))
                    except:
                        pass
        
        if chunks:
            # Generate embeddings and store in ChromaDB
            embeddings = embedder.encode(chunks).tolist()
            collection.add(
                documents=chunks,
                embeddings=embeddings,
                metadatas=metadatas,
                ids=ids
            )
            print(f"Successfully indexed {len(chunks)} chunks for {repo_url} (Tenant: {tenant_id})")
            
    except Exception as e:
        print(f"Error indexing repo: {e}")
    finally:
        # Cleanup cloned repository
        subprocess.run(["rm", "-rf", clone_dir])

@app.post("/api/v1/rag/sync")
async def sync_repository(req: RepoSyncRequest, background_tasks: BackgroundTasks):
    background_tasks.add_task(clone_and_index_repo, req.tenant_id, req.repo_url, req.branch)
    return {"status": "accepted", "message": "Repository cloning and indexing started in background"}

@app.post("/api/v1/rag/ask")
async def ask_question(req: ChatRequest):
    try:
        # Access explicitly sharded tenant collection
        collection = chroma_client.get_collection(name=f"tenant_{req.tenant_id}_repos")
    except Exception:
        raise HTTPException(status_code=404, detail="Tenant collection not found")
        
    query_embedding = embedder.encode([req.query]).tolist()
    
    results = collection.query(
        query_embeddings=query_embedding,
        n_results=3
    )
    
    if not results['documents'][0]:
        return {"query": req.query, "context": None, "sources": []}
        
    return {
        "query": req.query,
        "context": results['documents'][0],
        "sources": results['metadatas'][0]
    }
