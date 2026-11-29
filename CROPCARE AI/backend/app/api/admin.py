from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.deps import get_db, require_admin, get_current_user
from app.db.models import User, Prediction
from app.schemas.auth import UserOut
from app.schemas.prediction import PredictionOut

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/users", response_model=List[UserOut])
def list_users(
    skip: int = 0,
    limit: int = 50,
    role: Optional[str] = Query(None, description="Filter by role: farmer | admin"),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """List all users. Filter by role if needed."""
    q = db.query(User)
    if role:
        q = q.filter(User.role == role)
    return q.order_by(User.created_at.desc()).offset(skip).limit(limit).all()


@router.get("/users/{user_id}", response_model=UserOut)
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Get a specific user by ID."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.put("/users/{user_id}/toggle-active")
def toggle_user_active(
    user_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin),
):
    """Activate or deactivate a user account."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.id == current_admin.id:
        raise HTTPException(status_code=400, detail="Cannot deactivate your own account")

    user.is_active = not user.is_active
    db.commit()
    return {"message": f"User {'activated' if user.is_active else 'deactivated'} successfully", "is_active": user.is_active}


@router.get("/predictions", response_model=List[PredictionOut])
def list_all_predictions(
    skip: int = 0,
    limit: int = 50,
    crop_type: Optional[str] = Query(None),
    include_deleted: bool = False,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """List all predictions across all users."""
    q = db.query(Prediction)
    if not include_deleted:
        q = q.filter(Prediction.is_deleted == False)
    if crop_type:
        q = q.filter(Prediction.crop_type.ilike(f"%{crop_type}%"))
    return q.order_by(Prediction.created_at.desc()).offset(skip).limit(limit).all()


@router.delete("/predictions/{prediction_id}")
def delete_prediction(
    prediction_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Soft-delete a prediction (marks is_deleted=True)."""
    prediction = db.query(Prediction).filter(Prediction.id == prediction_id).first()
    if not prediction:
        raise HTTPException(status_code=404, detail="Prediction not found")

    prediction.is_deleted = True
    db.commit()
    return {"message": "Prediction deleted successfully", "id": prediction_id}


@router.get("/analytics")
def get_admin_analytics(
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Admin analytics dashboard data."""
    from datetime import datetime

    total_users = db.query(User).count()
    total_farmers = db.query(User).filter(User.role == "farmer").count()
    total_admins = db.query(User).filter(User.role == "admin").count()
    total_predictions = db.query(Prediction).filter(Prediction.is_deleted == False).count()

    # Disease distribution
    disease_dist = (
        db.query(Prediction.disease_name, func.count(Prediction.id).label("count"))
        .filter(Prediction.is_deleted == False)
        .group_by(Prediction.disease_name)
        .order_by(func.count(Prediction.id).desc())
        .limit(10)
        .all()
    )

    # Crop type distribution
    crop_dist = (
        db.query(Prediction.crop_type, func.count(Prediction.id).label("count"))
        .filter(Prediction.is_deleted == False)
        .group_by(Prediction.crop_type)
        .all()
    )

    # Monthly prediction counts (last 6 months)
    monthly = (
        db.query(
            func.date_trunc("month", Prediction.created_at).label("month"),
            func.count(Prediction.id).label("count"),
        )
        .filter(Prediction.is_deleted == False)
        .group_by(func.date_trunc("month", Prediction.created_at))
        .order_by(func.date_trunc("month", Prediction.created_at).desc())
        .limit(6)
        .all()
    )

    return {
        "users": {
            "total": total_users,
            "farmers": total_farmers,
            "admins": total_admins,
        },
        "predictions": {
            "total": total_predictions,
        },
        "disease_distribution": [
            {"disease": row[0], "count": row[1]} for row in disease_dist
        ],
        "crop_distribution": [
            {"crop": row[0], "count": row[1]} for row in crop_dist
        ],
        "monthly_predictions": [
            {"month": str(row[0])[:7] if row[0] else None, "count": row[1]}
            for row in monthly
        ],
    }
