from datetime import datetime
from typing import Optional, List
from sqlmodel import SQLModel, Field, Relationship

class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(unique=True, index=True)
    hashed_password: str
    full_name: str
    plan_tier: str = "Premium Member"
    health_score: int = 85

class Account(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    type: str  # "bank", "credit_card", "upi"
    balance: float
    last_synced: str  # e.g., "2 hours ago" or datetime string
    status: str  # "Active", "Updating", "Disconnected"
    user_id: int = Field(foreign_key="user.id")

class Transaction(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    entity: str
    category: str  # "Lifestyle", "Salary", "Dining", "Housing", "Transport", "Investment", "Utilities"
    date: str  # "Oct 24, 2023" or YYYY-MM-DD
    amount: float  # Negative for debit/expenses, positive for credit/income
    type: str  # "debit", "credit"
    account_id: Optional[int] = Field(default=None, foreign_key="account.id")

class Goal(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    target_amount: float
    current_amount: float
    target_date: str
    user_id: int = Field(foreign_key="user.id")

class Document(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    size: str  # e.g., "1.2 MB"
    status: str  # "Processed", "Mapping"
    upload_time: datetime = Field(default_factory=datetime.utcnow)
    user_id: int = Field(foreign_key="user.id")

class ChatMessage(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    sender: str  # "user", "ai"
    text: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    user_id: int = Field(foreign_key="user.id")

class TaxChecklist(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    item_name: str
    description: str
    deduction_amount: float
    is_completed: bool = False
    user_id: int = Field(foreign_key="user.id")
