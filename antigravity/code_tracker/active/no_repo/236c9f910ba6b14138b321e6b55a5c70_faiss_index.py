Å# memory/faiss_index.py
import os
import numpy as np
import faiss
from sentence_transformers import SentenceTransformer

class VectorStore:
    def __init__(self, dim=384, index_path="memory/faiss.idx"):
        self.dim = dim
        self.index_path = index_path
        self.model = SentenceTransformer('all-MiniLM-L6-v2')
        if os.path.exists(index_path):
            self.index = faiss.read_index(index_path)
        else:
            self.index = faiss.IndexFlatL2(dim)

    def embed(self, text: str) -> np.ndarray:
        vec = self.model.encode([text], normalize_embeddings=True)
        return vec.astype(np.float32)

    def add(self, text: str, obs_id: int):
        vec = self.embed(text)
        self.index.add(vec)

    def save(self):
        faiss.write_index(self.index, self.index_path)
Å*cascade0823file:///d:/project/crypto-bot/memory/faiss_index.py