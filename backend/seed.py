from datetime import datetime
from sqlmodel import Session, select
import bcrypt
from backend.models import User, Account, Transaction, Goal, Document, ChatMessage, TaxChecklist
from backend.database import engine

def hash_password(password: str) -> str:
    pwd_bytes = password.encode('utf-8')
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(pwd_bytes, salt).decode('utf-8')

def seed_data():
    with Session(engine) as session:
        # Check if user already exists
        existing_user = session.exec(select(User).where(User.email == "alex@fintwin.com")).first()
        if existing_user:
            print("Seed: Database already seeded.")
            return
        
        print("Seed: Seeding initial database data...")
        
        # 1. Create Default User
        hashed_password = hash_password("password123")
        user = User(
            id=1,
            email="alex@fintwin.com",
            hashed_password=hashed_password,
            full_name="Alex Chen",
            plan_tier="Pro Tier",
            health_score=85
        )
        session.add(user)
        session.commit()
        session.refresh(user)
        
        # 2. Create Accounts
        chase = Account(id=1, name="Chase Sapphire Banking", type="bank", balance=18200.0, last_synced="2 hours ago", status="Active", user_id=user.id)
        amex = Account(id=2, name="AMEX Platinum Card", type="credit_card", balance=-5800.0, last_synced="14 mins ago", status="Updating", user_id=user.id)
        gpay = Account(id=3, name="UPI / GPay Wallet", type="upi", balance=12450.0, last_synced="Just now", status="Active", user_id=user.id)
        
        session.add(chase)
        session.add(amex)
        session.add(gpay)
        session.commit()
        
        # 3. Create Transactions
        t1 = Transaction(entity="Apple Store", category="Lifestyle", date="Oct 24, 2023", amount=-1299.00, type="debit", account_id=amex.id)
        t2 = Transaction(entity="TechCorp Inc.", category="Salary", date="Oct 23, 2023", amount=8450.00, type="credit", account_id=chase.id)
        t3 = Transaction(entity="Le Bernardin", category="Dining", date="Oct 22, 2023", amount=-450.00, type="debit", account_id=amex.id)
        t4 = Transaction(entity="Utility Direct", category="Housing", date="Oct 20, 2023", amount=-125.40, type="debit", account_id=chase.id)
        t5 = Transaction(entity="Zomato Limited", category="Dining", date="Oct 25, 2023", amount=-420.00, type="debit", account_id=gpay.id)
        t6 = Transaction(entity="Airtel Recharge", category="Utilities", date="Oct 25, 2023", amount=-799.00, type="debit", account_id=gpay.id)
        t7 = Transaction(entity="Interest Received", category="Salary", date="Oct 25, 2023", amount=12450.00, type="credit", account_id=gpay.id)
        
        session.add(t1)
        session.add(t2)
        session.add(t3)
        session.add(t4)
        session.add(t5)
        session.add(t6)
        session.add(t7)
        
        # 4. Create Goals
        g1 = Goal(name="Financial Independence (FIRE)", target_amount=85000000.0, current_amount=54400000.0, target_date="Oct 2042", user_id=user.id)
        g2 = Goal(name="New Porsche 911 GT3", target_amount=250000.0, current_amount=70000.0, target_date="Dec 2026", user_id=user.id)
        
        session.add(g1)
        session.add(g2)
        
        # 5. Create Documents
        d1 = Document(name="Uber_Receipt_Mar24.pdf", size="1.2 MB", status="Processed", user_id=user.id)
        d2 = Document(name="HSBC_Statement_Q1.csv", size="245 KB", status="Mapping", user_id=user.id)
        
        session.add(d1)
        session.add(d2)
        
        # 6. Create ChatMessages
        m1 = ChatMessage(sender="user", text="Can I afford a ₹20L car next year?", timestamp=datetime(2023, 10, 25, 10, 42, 0), user_id=user.id)
        m2 = ChatMessage(sender="ai", text="I've projected your cash flow for 2025. Based on your current ₹4.2L monthly surplus and a ₹20L downpayment, you can afford the purchase. However, it will impact your **FIRE (Financial Independence, Retire Early)** timeline by exactly **14 months**.", timestamp=datetime(2023, 10, 25, 10, 42, 30), user_id=user.id)
        
        session.add(m1)
        session.add(m2)
        
        # 7. Create Tax Checklist items
        tc1 = TaxChecklist(item_name="Utilize Full 80C Limit", description="Remaining: ₹45,000. Consider ELSS or PPF to maximize ₹1.5L deduction.", deduction_amount=14040.0, is_completed=False, user_id=user.id)
        tc2 = TaxChecklist(item_name="Section 80D (Health Insurance)", description="Premium for parents is eligible for additional ₹50,000 deduction.", deduction_amount=15600.0, is_completed=False, user_id=user.id)
        tc3 = TaxChecklist(item_name="NPS Contribution (80CCD)", description="Additional ₹50k limit utilized.", deduction_amount=15600.0, is_completed=True, user_id=user.id)
        
        session.add(tc1)
        session.add(tc2)
        session.add(tc3)
        
        session.commit()
        print("Seed: Database seeding complete.")
