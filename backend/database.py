from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime

DATABASE_URL = "postgresql://user:password@localhost/guardian_ai"

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class ThreatLog(Base):
    """Log all intercepted threats for weekly security reports"""
    __tablename__ = "threat_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, index=True)
    threat_type = Column(String)  # 'phishing', 'dark_pattern', 'deepfake'
    risk_score = Column(Float)
    url = Column(String, nullable=True)
    details = Column(Text)
    timestamp = Column(DateTime, default=datetime.utcnow)
    blocked = Column(Integer, default=1)

class GlobalThreat(Base):
    """Track global scam campaigns"""
    __tablename__ = "global_threats"
    
    id = Column(Integer, primary_key=True, index=True)
    campaign_name = Column(String)
    threat_type = Column(String)
    indicators = Column(Text)
    first_seen = Column(DateTime, default=datetime.utcnow)
    last_seen = Column(DateTime, default=datetime.utcnow)
    victim_count = Column(Integer, default=0)

def init_db():
    Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
