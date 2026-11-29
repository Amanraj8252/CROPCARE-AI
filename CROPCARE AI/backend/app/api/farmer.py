import os
import uuid
import shutil
from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.deps import get_db, require_farmer
from app.db.models import User, Prediction, EnvironmentalData
from app.schemas.prediction import PredictionOut, PredictionListItem, DashboardStats
from app.ml.mock_model import generate_mock_prediction
from app.core.config import settings

router = APIRouter(prefix="/farmer", tags=["Farmer"])

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}


def save_upload(file: UploadFile) -> str:
    """Save uploaded image and return relative path."""
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"File type '{ext}' not allowed. Use jpg, png, or webp.")

    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    filename = f"{uuid.uuid4().hex}{ext}"
    filepath = os.path.join(settings.UPLOAD_DIR, filename)

    with open(filepath, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    return filepath


@router.post("/predict", response_model=PredictionOut, status_code=status.HTTP_201_CREATED)
async def create_prediction(
    crop_type: str = Form(...),
    latitude: float = Form(None),
    longitude: float = Form(None),
    location_name: str = Form(None),
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_farmer),
):
    """
    Upload a crop image and get a disease prediction.
    Returns disease name, confidence, heatmap path, treatment, and 30-day forecast.
    """
    # Validate file size
    contents = await image.read()
    size_mb = len(contents) / (1024 * 1024)
    if size_mb > settings.MAX_FILE_SIZE_MB:
        raise HTTPException(status_code=413, detail=f"File too large. Max size: {settings.MAX_FILE_SIZE_MB}MB")
    await image.seek(0)

    # Save the uploaded image
    image_path = save_upload(image)

    # Run mock ML prediction
    ml_result = generate_mock_prediction(crop_type)

    # Create DB record
    prediction = Prediction(
        user_id=current_user.id,
        crop_type=crop_type,
        image_path=image_path,
        heatmap_path=ml_result.get("heatmap_url"),
        disease_name=ml_result["disease_name"],
        confidence=ml_result["confidence"],
        severity=ml_result["severity"],
        treatment=ml_result["treatment"],
        forecast_data=ml_result["forecast_data"],
        latitude=latitude,
        longitude=longitude,
        location_name=location_name,
    )
    db.add(prediction)
    db.flush()

    # Save environmental data if location provided
    if latitude is not None and longitude is not None:
        env = EnvironmentalData(
            prediction_id=prediction.id,
            latitude=latitude,
            longitude=longitude,
        )
        db.add(env)

    db.commit()
    db.refresh(prediction)
    return prediction


@router.get("/history", response_model=List[PredictionListItem])
def get_history(
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_farmer),
):
    """Get the current farmer's prediction history."""
    predictions = (
        db.query(Prediction)
        .filter(Prediction.user_id == current_user.id, Prediction.is_deleted == False)
        .order_by(Prediction.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return predictions


@router.get("/predictions/{prediction_id}", response_model=PredictionOut)
def get_prediction(
    prediction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_farmer),
):
    """Get a specific prediction with full details."""
    prediction = (
        db.query(Prediction)
        .filter(
            Prediction.id == prediction_id,
            Prediction.user_id == current_user.id,
            Prediction.is_deleted == False,
        )
        .first()
    )
    if not prediction:
        raise HTTPException(status_code=404, detail="Prediction not found")
    return prediction


@router.get("/dashboard", response_model=DashboardStats)
def get_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_farmer),
):
    """Get aggregated dashboard statistics for the current farmer."""
    from datetime import datetime, timedelta

    base_query = db.query(Prediction).filter(
        Prediction.user_id == current_user.id,
        Prediction.is_deleted == False,
    )

    total = base_query.count()
    unique_diseases = base_query.distinct(Prediction.disease_name).count()

    # Most common disease
    most_common_row = (
        base_query
        .with_entities(Prediction.disease_name, func.count(Prediction.disease_name).label("cnt"))
        .group_by(Prediction.disease_name)
        .order_by(func.count(Prediction.disease_name).desc())
        .first()
    )
    most_common = most_common_row[0] if most_common_row else None

    # Avg confidence
    avg_conf_row = base_query.with_entities(func.avg(Prediction.confidence)).scalar()
    avg_conf = round(float(avg_conf_row or 0), 4)

    # This month
    month_start = datetime.utcnow().replace(day=1, hour=0, minute=0, second=0)
    this_month = base_query.filter(Prediction.created_at >= month_start).count()

    # Severity breakdown
    severity_rows = (
        base_query
        .with_entities(Prediction.severity, func.count(Prediction.severity).label("cnt"))
        .group_by(Prediction.severity)
        .all()
    )
    severity_breakdown = {row[0] or "unknown": row[1] for row in severity_rows}

    return DashboardStats(
        total_predictions=total,
        unique_diseases=unique_diseases,
        most_common_disease=most_common,
        avg_confidence=avg_conf,
        predictions_this_month=this_month,
        severity_breakdown=severity_breakdown,
    )
