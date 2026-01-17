from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    # Environment
    python_env: str = "development"

    # RabbitMQ
    rabbitmq_url: str

    # OpenAI
    openai_api_key: str

    # Backend API
    backend_api_url: str = "http://localhost:4000"

    class Config:
        env_file = "../.env"
        case_sensitive = False

@lru_cache()
def get_settings() -> Settings:
    return Settings()
