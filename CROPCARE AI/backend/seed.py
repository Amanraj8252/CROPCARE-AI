"""
Database seeder - Creates default admin user and sample data.
Run with: python seed.py
"""
import os
import sys

# Add the backend directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.db.session import SessionLocal, engine
from app.db.models import Base, User, Prediction
from app.core.security import hash_password
from datetime import datetime, timedelta
import random


def seed():
    # Create all tables
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # ─── Create Admin User ─────────────────────────────────────────────
        admin_email = "admin@cropdetect.ai"
        admin = db.query(User).filter(User.email == admin_email).first()
        if not admin:
            admin = User(
                email=admin_email,
                full_name="System Administrator",
                hashed_password=hash_password("Admin@123"),
                role="admin",
                is_active=True,
            )
            db.add(admin)
            print(f"✓ Admin user created: {admin_email} / Admin@123")
        else:
            print(f"  Admin user already exists: {admin_email}")

        # ─── Create Sample Farmer User ─────────────────────────────────────
        farmer_email = "farmer@cropdetect.ai"
        farmer = db.query(User).filter(User.email == farmer_email).first()
        if not farmer:
            farmer = User(
                email=farmer_email,
                full_name="John Farmer",
                hashed_password=hash_password("Farmer@123"),
                role="farmer",
                is_active=True,
            )
            db.add(farmer)
            db.flush()
            print(f"✓ Farmer user created: {farmer_email} / Farmer@123")

            # ─── Create Sample Predictions ─────────────────────────────────
            sample_predictions = [
                {
                    "crop_type": "Tomato",
                    "disease_name": "Tomato Late Blight",
                    "confidence": 0.94,
                    "severity": "moderate",
                    "treatment": "Apply copper-based fungicides immediately. Remove infected plants.",
                    "days_ago": 5,
                },
                {
                    "crop_type": "Potato",
                    "disease_name": "Potato Common Scab",
                    "confidence": 0.87,
                    "severity": "mild",
                    "treatment": "Maintain soil pH between 5.0-5.2. Apply sulfur.",
                    "days_ago": 12,
                },
                {
                    "crop_type": "Rice",
                    "disease_name": "Healthy Rice",
                    "confidence": 0.96,
                    "severity": "none",
                    "treatment": "No treatment needed. Plant appears healthy.",
                    "days_ago": 20,
                },
            ]

            for sp in sample_predictions:
                pred = Prediction(
                    user_id=farmer.id,
                    crop_type=sp["crop_type"],
                    image_path=f"uploads/sample_{sp['crop_type'].lower()}.jpg",
                    heatmap_path="/static/mock_heatmap.png",
                    disease_name=sp["disease_name"],
                    confidence=sp["confidence"],
                    severity=sp["severity"],
                    treatment=sp["treatment"],
                    forecast_data=[],
                    created_at=datetime.utcnow() - timedelta(days=sp["days_ago"]),
                )
                db.add(pred)

            print(f"✓ Sample predictions created for farmer")
        else:
            print(f"  Farmer user already exists: {farmer_email}")

        db.commit()
        print("\n🌱 Seed completed successfully!")
        print("\nTest Credentials:")
        print(f"  Admin → admin@cropdetect.ai / Admin@123")
        print(f"  Farmer → farmer@cropdetect.ai / Farmer@123")

    except Exception as e:
        db.rollback()
        print(f"✗ Seed failed: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()
