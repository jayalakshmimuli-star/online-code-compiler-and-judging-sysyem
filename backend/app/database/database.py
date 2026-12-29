import logging
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from app.core.config import settings

logger = logging.getLogger(__name__)

# Try primary MySQL database URL first, fallback to SQLite if connection fails
connect_args = {}
engine = None
active_db_url = settings.DATABASE_URL

try:
    if "sqlite" in settings.DATABASE_URL:
        connect_args = {"check_same_thread": False}
    test_engine = create_engine(settings.DATABASE_URL, pool_pre_ping=True, connect_args=connect_args)
    # Test connection
    with test_engine.connect() as conn:
        logger.info(f"Connected to primary database: {settings.DATABASE_URL.split('@')[-1] if '@' in settings.DATABASE_URL else settings.DATABASE_URL}")
    engine = test_engine
except Exception as e:
    logger.warning(f"Could not connect to primary database ({e}). Falling back to local SQLite: {settings.FALLBACK_SQLITE_URL}")
    active_db_url = settings.FALLBACK_SQLITE_URL
    engine = create_engine(active_db_url, connect_args={"check_same_thread": False}, pool_pre_ping=True)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
