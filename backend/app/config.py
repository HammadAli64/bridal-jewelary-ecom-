from pydantic_settings import BaseSettings
from pydantic import field_validator
from functools import lru_cache


class Settings(BaseSettings):
    database_url: str = ""  # Required: postgresql://user:pass@host/dbname (set in .env)
    secret_key: str = "dev-secret-key-change-in-production"
    algorithm: str = "HS256"

    @field_validator("secret_key", mode="before")
    @classmethod
    def strip_secret(cls, v: str) -> str:
        if isinstance(v, str):
            return v.strip()
        return v

    @field_validator("database_url", mode="before")
    @classmethod
    def validate_database_url(cls, v: str) -> str:
        if isinstance(v, str):
            v = v.strip()
        if not v or not str(v).startswith("postgresql"):
            raise ValueError("DATABASE_URL must be set to a PostgreSQL connection URL (e.g. postgresql://user:pass@host/dbname)")
        return v

    access_token_expire_minutes: int = 10080  # 7 days
    admin_username: str = "admin"
    admin_password: str = "admin123"
    smtp_host: str = "smtp.gmail.com"
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from: str = "noreply@bridaljewelry.com"
    frontend_url: str = "http://localhost:3000"

    class Config:
        env_file = ".env"
        extra = "ignore"


@lru_cache()
def get_settings():
    return Settings()
