§# memory/schema.py
import datetime
from sqlalchemy import Column, Integer, String, DateTime, JSON, create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

Base = declarative_base()

class Observation(Base):
    __tablename__ = "observations"
    id = Column(Integer, primary_key=True, autoincrement=True)
    source = Column(String, nullable=False)            # e.g. "news", "orderbook", "signal", â€¦
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, index=True)
    payload = Column(JSON, nullable=False)             # raw JSON from the agent

def get_engine(db_path="sqlite:///memory/memory.db"):
    engine = create_engine(db_path, echo=False, future=True)
    Base.metadata.create_all(engine)
    return engine
§*cascade082.file:///d:/project/crypto-bot/memory/schema.py