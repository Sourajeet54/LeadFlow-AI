
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routers.leads import router as leads_router
from .database.connection import Base, engine
from .database import models

app = FastAPI(
    title="LeadFlow AI",
    description="Intelligent Lead Generation and CRM Automation System",
    version="1.0.0"
)

@app.on_event("startup")
def create_database_tables():
    Base.metadata.create_all(bind=engine)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://lead-flow-ai-ashen.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(leads_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to LeadFlow AI!",
        "status": "Application is running successfully"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "project": "LeadFlow AI"
    }
