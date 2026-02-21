from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import uuid
import numpy as np

from crypto import (
    derive_key,
    encrypt_document,
    decrypt_document
)

from embeddings import (
    get_embedding,
    add_noise,
    remove_noise,
    cosine_similarity
)

from database import engine, SessionLocal
from models import Base, Document
from fastapi.middleware.cors import CORSMiddleware

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # temporary for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MASTER_PASSWORD = "password123"
KEY = derive_key(MASTER_PASSWORD)

# -----------------------------
# Request Models
# -----------------------------

class UploadRequest(BaseModel):
    content: str

class SearchRequest(BaseModel):
    query: str

# -----------------------------
# Upload Endpoint (DB Version)
# -----------------------------

@app.post("/upload")
def upload_document(request: UploadRequest):

    # ✅ Validation added
    if not request.content or request.content.strip() == "":
        raise HTTPException(
            status_code=400,
            detail="Document content cannot be empty"
        )

    db = SessionLocal()

    doc_id = str(uuid.uuid4())

    # Encrypt document
    encrypted = encrypt_document(KEY, request.content)

    # Generate embedding + noise
    embedding = get_embedding(request.content)
    noisy_embedding = add_noise(embedding, KEY)

    # Convert numpy array to bytes
    embedding_bytes = noisy_embedding.astype(np.float32).tobytes()

    new_doc = Document(
        id=doc_id,
        encrypted=encrypted,
        embedding=embedding_bytes
    )

    db.add(new_doc)
    db.commit()
    db.close()

    return {"message": "Document stored in DB", "doc_id": doc_id}


# -----------------------------
# Search Endpoint (DB Version)
# -----------------------------

@app.post("/search")
def search_documents(request: SearchRequest):

    # ✅ Validation added
    if not request.query or request.query.strip() == "":
        raise HTTPException(
            status_code=400,
            detail="Search query cannot be empty"
        )

    db = SessionLocal()

    query_embedding = get_embedding(request.query)

    documents = db.query(Document).all()

    results = []

    for doc in documents:
        # Convert bytes back to numpy array
        stored_embedding = np.frombuffer(doc.embedding, dtype=np.float32)

        clean_embedding = remove_noise(stored_embedding, KEY)
        score = cosine_similarity(query_embedding, clean_embedding)

        results.append((doc.id, score, doc.encrypted))

    # Sort by similarity
    results.sort(key=lambda x: x[1], reverse=True)

    top_results = []
    for doc_id, score, encrypted in results[:3]:
        decrypted = decrypt_document(KEY, encrypted)

        top_results.append({
            "doc_id": doc_id,
            "score": score,
            "content": decrypted
        })

    db.close()

    return {"results": top_results}