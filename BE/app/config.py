from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DB_HOST: str = "localhost"
    DB_PORT: int = 3306
    DB_NAME: str = "appdb"
    DB_USER: str = "root"
    DB_PASSWORD: str = "rootpassword"
    SECRET_KEY: str = "chuoi_bi_mat_de_tao_token"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours

    class Config:
        env_file = ".env"


settings = Settings()
