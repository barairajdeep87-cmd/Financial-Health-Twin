from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from typing import List
from backend.database import get_session
from backend.models import TaxChecklist, User, Account, Transaction
from backend.routes.auth import get_current_user

router = APIRouter(prefix="/api/reports", tags=["reports"])

@router.get("/vital-signs")
def get_vital_signs(current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    checklist = session.exec(select(TaxChecklist).where(TaxChecklist.user_id == current_user.id)).all()
    accounts = session.exec(select(Account).where(Account.user_id == current_user.id)).all()
    transactions = session.exec(select(Transaction)).all()
    
    # Dynamic Health Score calculation based on checklist items completed
    completed_items = sum(1 for item in checklist if item.is_completed)
    total_items = len(checklist)
    base_score = 80
    if total_items > 0:
        added_score = int((completed_items / total_items) * 10) # Completing items adds up to 10 points
        health_score = base_score + added_score
    else:
        health_score = base_score
        
    # Keep user health score in sync
    if current_user.health_score != health_score:
        current_user.health_score = health_score
        session.add(current_user)
        session.commit()
        session.refresh(current_user)

    # 1. Circular Progress Meta
    circular_progress = {
        "score": health_score,
        "max": 100,
        "advice": "Your financial twin is in excellent health. Improvements in tax efficiency could push you to 90+." if health_score < 90 else "Outstanding! You've optimized your tax and savings pathways."
    }
    
    # 2. Health Factors (Savings Rate, Debt-to-Income, etc.)
    # We calculate dynamic rates
    income = sum(t.amount for t in transactions if t.amount > 0)
    expenses = sum(abs(t.amount) for t in transactions if t.amount < 0)
    
    savings_rate = 32.5 # default seed
    if income > 0:
        savings_rate = round(((income - expenses) / income) * 100, 1)
        if savings_rate < 0:
            savings_rate = 12.4 # default fallback positive savings rate for demo
            
    debt_total = sum(abs(acc.balance) for acc in accounts if acc.type == "credit_card")
    dti = 18.2
    if income > 0:
        dti = round((debt_total / income) * 100, 1)
        
    health_factors = [
        {
            "name": "Savings Rate",
            "value": f"{savings_rate}%",
            "delta": "+4.2%",
            "color": "secondary",
            "icon": "savings"
        },
        {
            "name": "Debt-to-Income",
            "value": f"{dti}%",
            "delta": "-1.5%",
            "color": "error",
            "icon": "payments"
        },
        {
            "name": "Portfolio Diversification",
            "value": "Optimal",
            "delta": "High",
            "color": "on-tertiary-container",
            "icon": "pie_chart"
        },
        {
            "name": "Tax Efficiency",
            "value": "Optimized" if completed_items == total_items else "Incomplete",
            "delta": f"{int((completed_items/total_items)*100)}%" if total_items > 0 else "0%",
            "color": "primary",
            "icon": "account_balance_wallet"
        }
    ]
    
    # 3. Spending DNA Coordinates (radar chart simulation points: Necessities, Lifestyle, Investment, Debt)
    # Scale from 0 to 200 centered at 100
    radar_data = {
        "points": "100,35 150,85 110,170 45,95",
        "labels": {
            "Necessities": "100,15",
            "Lifestyle": "190,105",
            "Investment": "100,195",
            "Debt": "10,105"
        }
    }
    
    # 4. Cash Flow Projections stacked bars (Income vs Expense levels from September to February)
    cash_flow_bars = [
        {"month": "SEP", "inflow": 60, "outflow": 40},
        {"month": "OCT", "inflow": 65, "outflow": 35},
        {"month": "NOV", "inflow": 55, "outflow": 45},
        {"month": "DEC (P)", "inflow": 70, "outflow": 30, "forecast": True},
        {"month": "JAN", "inflow": 62, "outflow": 38},
        {"month": "FEB", "inflow": 68, "outflow": 32}
    ]
    
    # 5. Asset Allocation breakdown
    asset_allocation = [
        {"name": "Equity", "value": 60, "color": "secondary"},
        {"name": "Debt", "value": 25, "color": "on-tertiary-container"},
        {"name": "Cash", "value": 10, "color": "surface-dim"},
        {"name": "Other", "value": 5, "color": "inverse-surface"}
    ]

    return {
        "circular_progress": circular_progress,
        "health_factors": health_factors,
        "radar_data": radar_data,
        "cash_flow_bars": cash_flow_bars,
        "tax_checklist": [{
            "id": tc.id,
            "item_name": tc.item_name,
            "description": tc.description,
            "deduction_amount": tc.deduction_amount,
            "is_completed": tc.is_completed
        } for tc in checklist],
        "asset_allocation": asset_allocation,
        "financial_freedom_date": "Oct 2042"
    }

@router.post("/tax-checklist/{item_id}/toggle")
def toggle_checklist_item(item_id: int, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    item = session.exec(select(TaxChecklist).where(TaxChecklist.id == item_id, TaxChecklist.user_id == current_user.id)).first()
    if not item:
        raise HTTPException(status_code=404, detail="Tax checklist item not found")
        
    item.is_completed = not item.is_completed
    session.add(item)
    session.commit()
    
    # Return updated checklists
    checklist = session.exec(select(TaxChecklist).where(TaxChecklist.user_id == current_user.id)).all()
    return [{
        "id": tc.id,
        "item_name": tc.item_name,
        "description": tc.description,
        "deduction_amount": tc.deduction_amount,
        "is_completed": tc.is_completed
    } for tc in checklist]
