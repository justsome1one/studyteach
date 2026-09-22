from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache
from typing import Set


class Settings(BaseSettings):
    BOT_TOKEN: str = ""
    WEBAPP_URL: str = "http://localhost:5173"
    DATABASE_URL: str = "sqlite:///./studyteach.db"
    ADMIN_TELEGRAM_IDS: str = ""
    JWT_SECRET: str = "studyteach_super_secure_jwt_secret_key_2026"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    ENVIRONMENT: str = "development"

    model_config = SettingsConfigDict(
        env_file=(".env", "../.env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

    @property
    def admin_ids(self) -> Set[int]:
        if not self.ADMIN_TELEGRAM_IDS:
            return set()
        ids = set()
        for item in self.ADMIN_TELEGRAM_IDS.split(","):
            item = item.strip()
            if item.isdigit():
                ids.add(int(item))
        return ids


@lru_cache
def get_settings() -> Settings:
    return Settings()
