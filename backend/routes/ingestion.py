from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlmodel import Session, select
from typing import List, Optional
from pydantic import BaseModel
import random
from datetime import datetime
from backend.database import get_session
from backend.models import Account, Transaction, Document, User
from backend.routes.auth import get_current_user

router = APIRouter(prefix="/api/ingestion", tags=["ingestion"])

class LinkBankRequest(BaseModel):
    institution_name: str
    username: str
    password: str

class ManualEntryRequest(BaseModel):
    name: str
    amount: float
    category: str
    account_id: int

@router.post("/link-bank")
def link_bank(req: LinkBankRequest, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    # Mocking Plaid credentials check
    if not req.institution_name or not req.username:
        raise HTTPException(status_code=400, detail="Missing required bank credentials")
    
    # Check if they linked Chase, AMEX, Citibank, etc.
    # Set random initial balance
    balance = round(random.uniform(5000, 25000), 2)
    acc_type = "credit_card" if "card" in req.institution_name.lower() or "amex" in req.institution_name.lower() else "bank"
    if acc_type == "credit_card":
        balance = -round(random.uniform(1000, 8000), 2)
        
    new_acc = Account(
        name=req.institution_name,
        type=acc_type,
        balance=balance,
        last_synced="Just now",
        status="Active",
        user_id=current_user.id
    )
    session.add(new_acc)
    session.commit()
    session.refresh(new_acc)
    return new_acc

@router.post("/manual-entry")
def create_manual_entry(req: ManualEntryRequest, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    # Validate account
    account = session.exec(select(Account).where(Account.id == req.account_id, Account.user_id == current_user.id)).first()
    if not account:
        raise HTTPException(status_code=404, detail="Selected account/wallet not found")
    
    # Create transaction
    # Since expenses are entered as positive amounts, we convert to negative for debit
    # In manual entry, we treat category types as debits/expenses by default unless specified
    amount_signed = -req.amount if req.amount > 0 else req.amount
    
    # Update account balance
    account.balance += amount_signed
    account.last_synced = "Just now"
    session.add(account)
    
    new_tx = Transaction(
        entity=req.name,
        category=req.category,
        date=datetime.now().strftime("%b %d, %Y"),
        amount=amount_signed,
        type="debit" if amount_signed < 0 else "credit",
        account_id=account.id
    )
    session.add(new_tx)
    session.commit()
    session.refresh(new_tx)
    return new_tx

@router.get("/documents")
def get_documents(current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    docs = session.exec(select(Document).where(Document.user_id == current_user.id)).all()
    # Sort docs by upload_time descending
    return sorted(docs, key=lambda d: d.upload_time, reverse=True)

@router.post("/upload-doc")
async def upload_document(
    file: UploadFile = File(...),
    doc_type: str = Form("receipt"), # "receipt" or "statement"
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    # Determine size representation
    file_bytes = await file.read()
    size_kb = len(file_bytes) / 1024
    size_str = f"{size_kb:.1f} KB" if size_kb < 1024 else f"{(size_kb/1024):.1f} MB"
    
    # Create document
    new_doc = Document(
        name=file.filename,
        size=size_str,
        status="Processed",
        user_id=current_user.id
    )
    session.add(new_doc)
    
    # Create mock transaction matching receipt/statement upload
    if doc_type == "receipt" or "receipt" in file.filename.lower():
        # Mocking OCR extraction
        entities = ["Uber Ride", "Starbucks", "Blue Tokai Coffee", "Whole Foods", "AWS Cloud Service"]
        categories = ["Transport", "Dining", "Dining", "Lifestyle", "Utilities"]
        idx = random.randint(0, len(entities)-1)
        entity = entities[idx]
        category = categories[idx]
        amount = -round(random.uniform(50, 450), 2)
        
        # Link to first account (Chase by default)
        account = session.exec(select(Account).where(Account.user_id == current_user.id, Account.type == "bank")).first()
        acc_id = account.id if account else None
        if account:
            account.balance += amount
            session.add(account)
            
        new_tx = Transaction(
            entity=entity,
            category=category,
            date=datetime.now().strftime("%b %d, %Y"),
            amount=amount,
            type="debit",
            account_id=acc_id
        )
        session.add(new_tx)
        
    elif "statement" in file.filename.lower() or file.filename.endswith(".csv") or file.filename.endswith(".xlsx"):
        # Statement batch uploads - insert a transaction representing statement reconciliation
        account = session.exec(select(Account).where(Account.user_id == current_user.id, Account.type == "bank")).first()
        acc_id = account.id if account else None
        
        new_tx = Transaction(
            entity="Statement Import: " + file.filename,
            category="Investment",
            date=datetime.now().strftime("%b %d, %Y"),
            amount=0.0, # reconciliation entry
            type="credit",
            account_id=acc_id
        )
        session.add(new_tx)
        
    session.commit()
    session.refresh(new_doc)
    return {"message": "Document uploaded and processed successfully", "document": new_doc}

@router.post("/toggle-upi")
def toggle_upi(current_user: User = Depends(get_current_user)):
    return {"message": "UPI / SMS Sync settings updated successfully."}
