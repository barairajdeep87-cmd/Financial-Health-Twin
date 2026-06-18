from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from typing import List
from pydantic import BaseModel
from datetime import datetime
from backend.database import get_session
from backend.models import ChatMessage, User
from backend.routes.auth import get_current_user
from backend.advisor_graph import advisor_agent

router = APIRouter(prefix="/api/advisor", tags=["advisor"])

class ChatRequest(BaseModel):
    query: str

class ScenarioRequest(BaseModel):
    scenario_type: str  # "job_loss", "new_investment", "fire", "car"

@router.get("/chat")
def get_chat_history(current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    msgs = session.exec(select(ChatMessage).where(ChatMessage.user_id == current_user.id)).all()
    # Sort messages by timestamp ascending
    sorted_msgs = sorted(msgs, key=lambda m: m.timestamp)
    return [{
        "id": m.id,
        "sender": m.sender,
        "text": m.text,
        "timestamp": m.timestamp.isoformat()
    } for m in sorted_msgs]

@router.post("/chat")
def post_chat_message(req: ChatRequest, current_user: User = Depends(get_current_user), session: Session = Depends(get_session)):
    if not req.query.strip():
        raise HTTPException(status_code=400, detail="Empty query")
        
    # 1. Fetch previous messages from DB
    existing_msgs = session.exec(select(ChatMessage).where(ChatMessage.user_id == current_user.id)).all()
    sorted_msgs = sorted(existing_msgs, key=lambda m: m.timestamp)
    history = [{"sender": m.sender, "text": m.text} for m in sorted_msgs[-10:]] # limit context window
    
    # 2. Invoke LangGraph advisor agent
    initial_state = {
        "messages": history,
        "user_query": req.query,
        "user_id": current_user.id,
        "context": {},
        "response": ""
    }
    
    graph_output = advisor_agent.invoke(initial_state)
    ai_reply = graph_output.get("response", "I'm sorry, I could not process that query.")
    
    # 3. Save both user message and AI response in DB
    user_msg = ChatMessage(sender="user", text=req.query, user_id=current_user.id)
    ai_msg = ChatMessage(sender="ai", text=ai_reply, user_id=current_user.id)
    
    session.add(user_msg)
    session.add(ai_msg)
    session.commit()
    
    return {
        "reply": ai_reply,
        "timestamp": datetime.now().isoformat()
    }

@router.post("/scenario")
def simulate_scenario(req: ScenarioRequest, current_user: User = Depends(get_current_user)):
    # Simulates what-if charts based on the scenario
    # Returns dataset representing lines: path A (current path) vs path B (scenario path)
    
    scenario = req.scenario_type.lower()
    
    if "car" in scenario:
        chart_title = "What-If Projection: Vehicle Purchase"
        description = "Vehicle purchase impacts FIRE timeline by shifting retirement by 14 months."
        metrics = [
            {"label": "Current Retirement Age", "value": "48.5 years", "color": "text-on-surface"},
            {"label": "Post-Purchase Age", "value": "49.7 years", "color": "text-error"}
        ]
        # Coordinates for plotting two lines: current (emerald) vs post-purchase (indigo/violet)
        # 10 points
        path_current = [10, 20, 32, 45, 60, 78, 100, 125, 155, 190]
        path_scenario = [10, 15, 25, 35, 48, 62, 80, 102, 128, 158]
        confidence = "94% AI Confidence"
        
    elif "job_loss" in scenario:
        chart_title = "Stress Test: Job Loss Emergency Reserve"
        description = "Drawdown curve of emergency reserves over a 6-month period."
        metrics = [
            {"label": "Fixed Expenses", "value": "$5,800/mo", "color": "text-on-surface"},
            {"label": "Emergency Reserve", "value": "3.1 Months", "color": "text-error"}
        ]
        # Drawdown line from 100% down to 0%
        path_current = [100, 85, 70, 55, 40, 25, 10, 0, 0, 0]
        path_scenario = [100, 92, 84, 76, 68, 60, 52, 44, 36, 28] # With spending cuts
        confidence = "99% Stress Confidence"
        
    elif "new_investment" in scenario:
        chart_title = "What-If: Real Estate / Angel Allocation"
        description = "Projection of cash flow liquidity versus portfolio compound growth."
        metrics = [
            {"label": "Current Net Worth", "value": "$1.24M", "color": "text-on-surface"},
            {"label": "Projected ROI (10yr)", "value": "12.8% p.a.", "color": "text-secondary"}
        ]
        path_current = [10, 18, 28, 40, 54, 70, 90, 115, 145, 180]
        path_scenario = [10, 12, 22, 38, 58, 84, 118, 160, 212, 275] # Faster compounding
        confidence = "88% Return Confidence"
        
    else: # FIRE
        chart_title = "Core Model: Early Retirement (FIRE)"
        description = "Core wealth accumulation projection to reach the corpus of $8.5M."
        metrics = [
            {"label": "Target Corpus", "value": "$8.5M", "color": "text-secondary"},
            {"label": "Current Progress", "value": "64% Complete", "color": "text-on-surface"}
        ]
        path_current = [10, 22, 36, 52, 70, 91, 115, 142, 172, 206]
        path_scenario = [10, 24, 40, 59, 82, 108, 138, 172, 210, 252]
        confidence = "92% Base Confidence"
        
    return {
        "title": chart_title,
        "description": description,
        "metrics": metrics,
        "path_current": path_current,
        "path_scenario": path_scenario,
        "confidence_badge": confidence
    }
