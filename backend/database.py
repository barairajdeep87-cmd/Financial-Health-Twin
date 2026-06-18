import os
from dotenv import load_dotenv
from sqlmodel import SQLModel, create_engine, Session

# Load parent directory's .env as well
dotenv_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), ".env")
load_dotenv(dotenv_path)

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/fintwin")

engine = None
is_postgres = False

try:
    # Attempt to connect to PostgreSQL
    # If the database URL uses 'postgresql://' instead of 'postgresql+psycopg2://' we can prefix it
    if DATABASE_URL.startswith("postgresql://"):
        DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg2://")
    
    engine = create_engine(DATABASE_URL, pool_pre_ping=True)
    # Test connection
    with engine.connect() as conn:
        pass
    is_postgres = True
    print("Database: Successfully connected to PostgreSQL.")
except Exception as e:
    print(f"Database: PostgreSQL connection failed ({e}). Falling back to SQLite.")
    sqlite_db_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fintwin.db")
    DATABASE_URL = f"sqlite:///{sqlite_db_path}"
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
    print(f"Database: Connected to SQLite at {sqlite_db_path}")

def init_db():
    SQLModel.metadata.create_all(engine)

def get_session():
    with Session(engine) as session:
        yield session
