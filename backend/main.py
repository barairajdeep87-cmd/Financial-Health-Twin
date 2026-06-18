import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from contextlib import asynccontextmanager
from backend.database import init_db
from backend.seed import seed_data

from backend.routes import auth, dashboard, ingestion, reports, advisor

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Setup database structure
    print("Main: Initializing Database...")
    init_db()
    # Populate with demo data if empty
    print("Main: Seeding Database...")
    seed_data()
    yield
    print("Main: Shutting down...")

app = FastAPI(
    title="FinTwin AI Core API",
    description="Backend API for the FinTwin Digital Financial Twin",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
# Enable React Dev server (typically localhost:5173 or similar) to call this backend
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "*"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth.router)
app.include_router(dashboard.router)
app.include_router(ingestion.router)
app.include_router(reports.router)
app.include_router(advisor.router)

@app.get("/")
def get_root():
    return {"status": "healthy", "service": "FinTwin AI Core Backend"}

if __name__ == "__main__":
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8000, reload=True)
