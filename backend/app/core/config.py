import os
from typing import List, Optional
from pydantic_settings import BaseSettings
from pydantic import ConfigDict

_PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../"))
_DEFAULT_SQLITE_PATH = os.path.join(_PROJECT_ROOT, "codearena.db").replace("\\", "/")

class Settings(BaseSettings):
    APP_NAME: str = "CodeArena"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    
    # Database
    DATABASE_URL: str = "mysql+pymysql://codearena:codearena123@localhost:3306/codearena_db"
    FALLBACK_SQLITE_URL: str = f"sqlite:///{_DEFAULT_SQLITE_PATH}"
    
    # Security / JWT
    SECRET_KEY: str = "codearena_super_secret_jwt_key_production_grade_32_chars_min"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    
    # AI - Google Gemini API
    GEMINI_API_KEY: Optional[str] = None
    GEMINI_MODEL: str = "gemini-3.8-flash"
    
    # Code Execution Engine
    DOCKER_ENABLED: bool = False
    EXECUTION_TIMEOUT: int = 5  # seconds
    MEMORY_LIMIT: str = "256m"
    CPU_LIMIT: float = 0.5
    
    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
        "*"
    ]
    
    model_config = ConfigDict(env_file=".env", extra="ignore")

settings = Settings()
