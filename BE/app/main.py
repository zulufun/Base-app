import time
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import OperationalError
from .database import Base, engine
from .models import User
from .auth import hash_password
from .database import SessionLocal
from .routers import auth, users

logger = logging.getLogger("uvicorn.error")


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
