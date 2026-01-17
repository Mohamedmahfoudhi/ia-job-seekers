from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config.settings import get_settings
import logging

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

logger = logging.getLogger(__name__)

settings = get_settings()

app = FastAPI(
    title="AI Job Seekers - AI Service",
    description="Python AI service powered by CrewAI for CV analysis, job matching, and cover letter generation",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {
        "service": "AI Job Seekers - AI Service",
        "status": "running",
        "version": "1.0.0"
    }

@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "ai-service"
    }

@app.on_event("startup")
async def startup_event():
    logger.info("AI Service starting up...")
    # Initialize RabbitMQ consumer here
    logger.info("AI Service started successfully")

@app.on_event("shutdown")
async def shutdown_event():
    logger.info("AI Service shutting down...")
