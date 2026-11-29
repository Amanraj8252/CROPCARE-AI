from pydantic import BaseModel
from typing import Optional, List, Any
from datetime import datetime


class ForecastDay(BaseModel):
    day: int
    date: str
    risk_score: float  # 0-100
    risk_level: str    # low, medium, high, critical


class PredictionCreate(BaseModel):
    crop_type: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    location_name: Optional[str] = None


class PredictionOut(BaseModel):
    id: int
    crop_type: str
    image_path: str
    heatmap_path: Optional[str] = None
    disease_name: str
    confidence: float
    severity: Optional[str] = None
    treatment: Optional[str] = None
    forecast_data: Optional[Any] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    location_name: Optional[str] = None
    created_at: datetime
    user_id: int

    class Config:
        from_attributes = True


class PredictionListItem(BaseModel):
    id: int
    crop_type: str
    disease_name: str
    confidence: float
    severity: Optional[str] = None
    image_path: str
    created_at: datetime

    class Config:
        from_attributes = True


class DashboardStats(BaseModel):
    total_predictions: int
    unique_diseases: int
    most_common_disease: Optional[str] = None
    avg_confidence: float
    predictions_this_month: int
    severity_breakdown: dict
