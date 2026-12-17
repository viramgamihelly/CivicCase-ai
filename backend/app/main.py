from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import Base, engine
import app.db.models
Base.metadata.create_all(bind=engine)
from app.api.routes_admin import router as admin_router
from app.api.routes_cases import router as cases_router
from app.api.routes_health import router as health_router
from app.config import settings

app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten this in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router)
app.include_router(cases_router)
app.include_router(admin_router)


@app.get("/")
def root():
    return {
        "message": "Welcome to CivicCase AI Backend",
        "docs": "/docs",
    }