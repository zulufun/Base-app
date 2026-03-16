import time
import logging
from contextlib import asynccontextmanager
from sqlalchemy import inspect, text
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import OperationalError
from .database import Base, engine
from .models import User
from .auth import hash_password
from .database import SessionLocal
from .routers import auth, users

logger = logging.getLogger("uvicorn.error")


def ensure_user_columns() -> None:
    """Add newly introduced columns to users table for existing deployments."""
    inspector = inspect(engine)
    if "users" not in inspector.get_table_names():
        return

    existing_columns = {col["name"] for col in inspector.get_columns("users")}
    alter_statements = []

    if "description" not in existing_columns:
        alter_statements.append("ALTER TABLE users ADD COLUMN description VARCHAR(500) NULL")
    if "created_by_name" not in existing_columns:
        alter_statements.append("ALTER TABLE users ADD COLUMN created_by_name VARCHAR(100) NULL")

    if not alter_statements:
        return

    with engine.begin() as conn:
        for stmt in alter_statements:
            conn.execute(text(stmt))


def wait_for_db(retries: int = 15, delay: int = 3) -> None:
    """Retry connecting to the DB until MySQL is ready."""
    for attempt in range(1, retries + 1):
        try:
            with engine.connect():
                logger.info("Database connection established.")
                return
        except OperationalError:
            logger.warning("Database not ready (attempt %d/%d). Retrying in %ds…", attempt, retries, delay)
            time.sleep(delay)
    raise RuntimeError("Could not connect to the database after multiple retries.")


@asynccontextmanager
async def lifespan(app: FastAPI):
    wait_for_db()

    # Create all tables on startup
    Base.metadata.create_all(bind=engine)
    ensure_user_columns()

    # Seed a default admin account if none exists
    db = SessionLocal()
    try:
        if not db.query(User).filter(User.username == "admin").first():
            admin = User(
                username="admin",
                full_name="Administrator",
                email="admin@example.com",
                hashed_password=hash_password("admin123"),
                role="admin",
                description="System administrator",
                created_by_name="system",
                is_active=True,
            )
            db.add(admin)
            db.commit()
    finally:
        db.close()

    yield


app = FastAPI(title="User Management API", version="1.0.0", lifespan=lifespan)

# CORS — restrict origins to your FE URL in production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(users.router, prefix="/api")


@app.get("/api/health")
def health():
    return {"status": "ok"}
