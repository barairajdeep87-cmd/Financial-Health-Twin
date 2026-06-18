from fastapi import APIRouter, Depends
from sqlmodel import Session, select
from typing import List
from backend.database import get_session
from backend.models import Account, Transaction, Goal, User
from backend.routes.auth import get_current_user

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])

@router.get("/summary")
def get_summary(current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    accounts = session.exec(select(Account).where(Account.user_id == current_user.id)).all()
    transactions = session.exec(select(Transaction)).all() # We can get all transactions
    goals = session.exec(select(Goal).where(Goal.user_id == current_user.id)).all()
    
    # Calculate Net Worth
    # Bank balances are positive assets, credit cards balances are negative liabilities
    net_worth = sum(acc.balance for acc in accounts)
    
    # Calculate goals progress percentages
    goals_data = []
    for g in goals:
        pct = int((g.current_amount / g.target_amount) * 100) if g.target_amount > 0 else 0
        goals_data.append({
            "id": g.id,
            "name": g.name,
            "target_amount": g.target_amount,
            "current_amount": g.current_amount,
            "target_date": g.target_date,
            "percentage": pct
        })
        
    # Anomaly Alerts and AI Insights
    insights = [
        {
            "id": 1,
            "type": "anomaly",
            "title": "Anomaly Detected",
            "message": "Subscription spike: 'CloudSaaS' charged $299 (usually $29).",
            "border_color": "error",
            "icon": "warning"
        },
        {
            "id": 2,
            "type": "optimization",
            "title": "Optimization Alert",
            "message": "You could save $1,200/yr by refinancing your auto loan.",
            "border_color": "secondary",
            "icon": "lightbulb"
        },
        {
            "id": 3,
            "type": "tax",
            "title": "New Tax Strategy",
            "message": "Consider a Mega Backdoor Roth contribution for 2024.",
            "border_color": "tertiary",
            "icon": "savings"
        }
    ]
    
    # Gather accounts
    accounts_data = [{
        "id": acc.id,
        "name": acc.name,
        "type": acc.type,
        "balance": acc.balance,
        "last_synced": acc.last_synced,
        "status": acc.status
    } for acc in accounts]
    
    # Recent Transactions (limit to 10)
    # Sort transactions by date or ID descending
    sorted_transactions = sorted(transactions, key=lambda t: t.id or 0, reverse=True)
    transactions_data = [{
        "id": t.id,
        "entity": t.entity,
        "category": t.category,
        "date": t.date,
        "amount": t.amount,
        "type": t.type
    } for t in sorted_transactions[:10]]
    
    # Emergency fund calculation details
    fixed_expenses_mo = 5800.0
    bank_and_cash = sum(acc.balance for acc in accounts if acc.type in ["bank", "upi"])
    runway_months = round(bank_and_cash / fixed_expenses_mo, 1) if fixed_expenses_mo > 0 else 0.0

    return {
        "net_worth": net_worth,
        "accounts": accounts_data,
        "goals": goals_data,
        "insights": insights,
        "transactions": transactions_data,
        "emergency_runway": runway_months,
        "score": current_user.health_score
    }

@router.get("/networth-timeline")
def get_networth_timeline(current_user: User = Depends(get_current_user)):
    # Standard seed sparkline coordinates matching dashboard.html:
    # 40%, 55%, 45%, 70%, 60%, 85%, 75%, 90%, 100%
    return [
        {"interval": "Feb", "value": 1150000},
        {"interval": "Mar", "value": 1175000},
        {"interval": "Apr", "value": 1160000},
        {"interval": "May", "value": 1200000},
        {"interval": "Jun", "value": 1190000},
        {"interval": "Jul", "value": 1225000},
        {"interval": "Aug", "value": 1215000},
        {"interval": "Sep", "value": 1235000},
        {"interval": "Oct", "value": 1248500}
    ]
