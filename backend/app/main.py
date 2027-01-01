from app.database import Base, engine
from app import models
from fastapi import FastAPI
from app.routers import users
from app.routers import scanner
from app.routers import reports
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI(
    title="AI Phishing Detection Platform",
    description="Detect phishing URLs and suspicious email content.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
Base.metadata.create_all(bind=engine)
app.include_router(users.router)
app.include_router(scanner.router)
app.include_router(reports.router)


@app.get("/")
def home():
    return {
        "message": "Welcome to AI Phishing Detection Platform!"
    }


@app.get("/health")
def health_check():
    return {
        "status": "!!!!!!!!!!!"
    }
