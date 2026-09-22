from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache


class BotSettings(BaseSettings):
    BOT_TOKEN: str = ""
    WEBAPP_URL: str = "http://localhost:5173"

    model_config = SettingsConfigDict(
        env_file=(".env", "../.env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )


@lru_cache
def get_bot_settings() -> BotSettings:
    return BotSettings()
