import random
import math
from datetime import datetime, timedelta
from typing import List, Dict, Any

# ─── Disease Database ──────────────────────────────────────────────────────────
DISEASE_DATABASE = {
    "tomato": [
        {
            "name": "Tomato Late Blight",
            "pathogen": "Phytophthora infestans",
            "severity_weights": {"mild": 0.2, "moderate": 0.5, "severe": 0.3},
            "treatment": (
                "Apply copper-based fungicides (e.g., Bordeaux mixture) immediately. "
                "Remove and destroy infected plant material. Improve air circulation by pruning. "
                "Avoid overhead irrigation. Rotate crops next season. "
                "Apply preventive fungicides (chlorothalonil or mancozeb) every 7-10 days during wet weather."
            ),
        },
        {
            "name": "Tomato Early Blight",
            "pathogen": "Alternaria solani",
            "severity_weights": {"mild": 0.4, "moderate": 0.4, "severe": 0.2},
            "treatment": (
                "Remove lower infected leaves. Apply fungicides containing azoxystrobin or pyraclostrobin. "
                "Mulch around plants to prevent soil splash. Ensure proper spacing for air circulation. "
                "Water at the base of plants to keep foliage dry."
            ),
        },
        {
            "name": "Tomato Leaf Mold",
            "pathogen": "Passalora fulva",
            "severity_weights": {"mild": 0.5, "moderate": 0.35, "severe": 0.15},
            "treatment": (
                "Reduce greenhouse humidity below 85%. Increase ventilation. "
                "Apply fungicides with chlorothalonil. Remove heavily infected leaves."
            ),
        },
        {
            "name": "Healthy Tomato",
            "pathogen": None,
            "severity_weights": {"mild": 1.0, "moderate": 0.0, "severe": 0.0},
            "treatment": "No treatment needed. Continue regular monitoring and preventive care.",
        },
    ],
    "potato": [
        {
            "name": "Potato Late Blight",
            "pathogen": "Phytophthora infestans",
            "severity_weights": {"mild": 0.25, "moderate": 0.45, "severe": 0.3},
            "treatment": (
                "Apply systemic fungicides (metalaxyl or dimethomorph) immediately. "
                "Destroy infected plant material. Hill up plants to protect tubers. "
                "Harvest early if outbreak is severe. Store tubers in cool, dry conditions."
            ),
        },
        {
            "name": "Potato Common Scab",
            "pathogen": "Streptomyces scabies",
            "severity_weights": {"mild": 0.5, "moderate": 0.4, "severe": 0.1},
            "treatment": (
                "Maintain soil pH between 5.0-5.2. Apply sulfur to lower pH. "
                "Use resistant potato varieties. Ensure adequate soil moisture during tuber initiation. "
                "Rotate crops with non-host plants for 3-4 years."
            ),
        },
        {
            "name": "Healthy Potato",
            "pathogen": None,
            "severity_weights": {"mild": 1.0, "moderate": 0.0, "severe": 0.0},
            "treatment": "No treatment needed. Continue regular monitoring.",
        },
    ],
    "corn": [
        {
            "name": "Northern Corn Leaf Blight",
            "pathogen": "Exserohilum turcicum",
            "severity_weights": {"mild": 0.3, "moderate": 0.5, "severe": 0.2},
            "treatment": (
                "Apply foliar fungicides (propiconazole or azoxystrobin) at first sign of disease. "
                "Plant resistant hybrids in future seasons. Manage crop residue by deep tillage or rotation. "
                "Ensure balanced nitrogen fertilization."
            ),
        },
        {
            "name": "Gray Leaf Spot",
            "pathogen": "Cercospora zeae-maydis",
            "severity_weights": {"mild": 0.4, "moderate": 0.4, "severe": 0.2},
            "treatment": (
                "Apply fungicides at VT/R1 growth stage. Use resistant corn hybrids. "
                "Practice crop rotation with non-corn crops. Reduce residue levels through tillage."
            ),
        },
        {
            "name": "Healthy Corn",
            "pathogen": None,
            "severity_weights": {"mild": 1.0, "moderate": 0.0, "severe": 0.0},
            "treatment": "No treatment needed.",
        },
    ],
    "wheat": [
        {
            "name": "Wheat Rust (Stem Rust)",
            "pathogen": "Puccinia graminis",
            "severity_weights": {"mild": 0.2, "moderate": 0.4, "severe": 0.4},
            "treatment": (
                "Apply triazole fungicides (tebuconazole or propiconazole) promptly. "
                "Use resistant wheat varieties. Monitor closely during warm, humid conditions. "
                "Consider early harvest to minimize losses if infection is severe."
            ),
        },
        {
            "name": "Powdery Mildew",
            "pathogen": "Blumeria graminis",
            "severity_weights": {"mild": 0.5, "moderate": 0.35, "severe": 0.15},
            "treatment": (
                "Apply sulfur-based or systemic fungicides. Plant resistant varieties. "
                "Avoid excessive nitrogen fertilization. Maintain proper plant spacing."
            ),
        },
        {
            "name": "Healthy Wheat",
            "pathogen": None,
            "severity_weights": {"mild": 1.0, "moderate": 0.0, "severe": 0.0},
            "treatment": "No treatment needed.",
        },
    ],
    "rice": [
        {
            "name": "Rice Blast",
            "pathogen": "Magnaporthe oryzae",
            "severity_weights": {"mild": 0.2, "moderate": 0.45, "severe": 0.35},
            "treatment": (
                "Apply tricyclazole or isoprothiolane fungicides early. "
                "Use certified disease-free seeds. Plant resistant varieties. "
                "Avoid excessive nitrogen. Drain fields periodically. "
                "Maintain balanced silicon nutrition."
            ),
        },
        {
            "name": "Bacterial Leaf Blight",
            "pathogen": "Xanthomonas oryzae pv. oryzae",
            "severity_weights": {"mild": 0.3, "moderate": 0.4, "severe": 0.3},
            "treatment": (
                "No highly effective chemical control. Drain fields to reduce water-borne spread. "
                "Plant resistant varieties. Use balanced fertilization (avoid excess nitrogen). "
                "Remove and destroy infected plant material."
            ),
        },
        {
            "name": "Healthy Rice",
            "pathogen": None,
            "severity_weights": {"mild": 1.0, "moderate": 0.0, "severe": 0.0},
            "treatment": "No treatment needed.",
        },
    ],
}

# Default for unknown crop types
DEFAULT_DISEASES = [
    {
        "name": "Fungal Leaf Spot",
        "pathogen": "Cercospora sp.",
        "severity_weights": {"mild": 0.4, "moderate": 0.4, "severe": 0.2},
        "treatment": (
            "Apply broad-spectrum fungicide. Remove infected leaves. "
            "Ensure good air circulation. Avoid overhead watering."
        ),
    },
    {
        "name": "Healthy",
        "pathogen": None,
        "severity_weights": {"mild": 1.0, "moderate": 0.0, "severe": 0.0},
        "treatment": "No treatment needed. Plant appears healthy.",
    },
]


def generate_mock_prediction(crop_type: str) -> Dict[str, Any]:
    """Generate a realistic mock ML prediction for a given crop type."""
    crop_lower = crop_type.lower()
    diseases = DISEASE_DATABASE.get(crop_lower, DEFAULT_DISEASES)

    # Weighted random selection — healthy has lower probability for demo
    disease = random.choice(diseases)

    # Generate confidence score
    if "Healthy" in disease["name"]:
        confidence = round(random.uniform(0.88, 0.99), 4)
        severity = "none"
    else:
        confidence = round(random.uniform(0.72, 0.97), 4)
        weights = disease["severity_weights"]
        severity = random.choices(
            list(weights.keys()), weights=list(weights.values())
        )[0]

    # Generate 30-day forecast
    forecast = generate_forecast(disease["name"], severity)

    return {
        "disease_name": disease["name"],
        "pathogen": disease["pathogen"],
        "confidence": confidence,
        "severity": severity,
        "treatment": disease["treatment"],
        "forecast_data": forecast,
        "heatmap_url": "/static/mock_heatmap.png",
        "model_version": "CropNet-v2.3.1",
        "inference_time_ms": round(random.uniform(120, 380), 1),
    }


def generate_forecast(disease_name: str, severity: str) -> List[Dict[str, Any]]:
    """Generate a 30-day risk progression forecast."""
    base_risk = {"none": 5, "mild": 25, "moderate": 55, "severe": 80}.get(severity, 30)
    forecast = []
    start_date = datetime.utcnow()

    current_risk = float(base_risk)

    for day in range(1, 31):
        # Simulate treatment effect reducing risk over time with noise
        treatment_reduction = day * 1.2 if severity != "none" else 0
        noise = random.uniform(-8, 8)
        risk = max(2, min(98, current_risk - treatment_reduction + noise))

        if risk < 20:
            level = "low"
        elif risk < 45:
            level = "medium"
        elif risk < 70:
            level = "high"
        else:
            level = "critical"

        forecast.append({
            "day": day,
            "date": (start_date + timedelta(days=day)).strftime("%Y-%m-%d"),
            "risk_score": round(risk, 1),
            "risk_level": level,
        })
        current_risk = risk  # carry forward for continuity

    return forecast
