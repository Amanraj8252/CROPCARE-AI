# 🌾 Smart Crop Disease Detection System

An AI-powered full-stack web application for detecting crop diseases from leaf images. Built with FastAPI, React, PostgreSQL, and JWT authentication.

---

## 🚀 Features

### Farmer
- 📸 Upload leaf images (drag & drop)
- 🌱 Select crop type (Tomato, Potato, Corn, Wheat, Rice, etc.)
- 🤖 AI-powered disease detection with confidence scores
- 💊 Treatment recommendations
- 📈 30-day risk forecast chart
- 📋 Prediction history with search
- 📊 Personal analytics dashboard

### Admin
- 👥 User management (activate/deactivate accounts)
- 📊 Analytics: disease and crop distribution charts
- 🗂️ All predictions with soft-delete capability

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + Tailwind CSS v4 + Recharts |
| Backend | FastAPI (Python 3.11) |
| Database | PostgreSQL 15 |
| Auth | JWT (python-jose + bcrypt) |
| Deployment | Docker + Docker Compose |

---

## 📁 Project Structure

```
SmartCropDisease_Detection_Using_AI/
├── backend/
│   ├── app/
│   │   ├── api/          # auth.py, farmer.py, admin.py
│   │   ├── core/         # config.py, security.py, deps.py
│   │   ├── db/           # models.py, session.py, base.py
│   │   ├── ml/           # mock_model.py (disease database)
│   │   ├── schemas/      # auth.py, prediction.py
│   │   └── main.py       # FastAPI entry point
│   ├── seed.py           # Database seeder
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/          # Axios service layer
│   │   ├── components/   # Layout, shared components
│   │   ├── context/      # AuthContext (JWT)
│   │   ├── pages/        # All page components
│   │   └── routes/       # ProtectedRoute, RoleRoute
│   ├── .env.example
│   └── Dockerfile
└── docker-compose.yml
```

---

## ⚡ Quick Start

### Option A: Local Development

**Prerequisites:** Python 3.11+, Node.js 20+, PostgreSQL 15

#### 1. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate       # Windows
source venv/bin/activate     # Linux/Mac

# Install dependencies
pip install -r requirements.txt

# Configure environment
copy .env.example .env
# Edit .env: set your DATABASE_URL and SECRET_KEY

# Seed the database
python seed.py

# Start the server
uvicorn app.main:app --reload --port 8000
```

API docs available at: **http://localhost:8000/docs**

#### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
copy .env.example .env

# Start development server
npm run dev
```

App available at: **http://localhost:5173**

---

### Option B: Docker Compose (Full Stack)

```bash
# Clone the project
cd SmartCropDisease_Detection_Using_AI

# Start all services (PostgreSQL + Backend + Frontend)
docker-compose up --build

# In a separate terminal, seed the database
docker exec crop_disease_backend python seed.py
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| Swagger Docs | http://localhost:8000/docs |
| ReDoc | http://localhost:8000/redoc |

---

## 🔑 Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@cropdetect.ai | Admin@123 |
| Farmer | farmer@cropdetect.ai | Farmer@123 |

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register a new user |
| POST | `/api/v1/auth/login` | Login and get JWT token |

### Farmer
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/farmer/predict` | Upload image + get prediction |
| GET | `/api/v1/farmer/history` | Get prediction history |
| GET | `/api/v1/farmer/predictions/{id}` | Get single prediction |
| GET | `/api/v1/farmer/dashboard` | Get dashboard stats |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/users` | List all users |
| PUT | `/api/v1/admin/users/{id}/toggle-active` | Activate/deactivate user |
| GET | `/api/v1/admin/predictions` | All predictions |
| DELETE | `/api/v1/admin/predictions/{id}` | Soft-delete prediction |
| GET | `/api/v1/admin/analytics` | Analytics data |

---

## 🧠 ML Mock Model

The prediction endpoint simulates a CNN model with a built-in disease database for 5 crop types:

| Crop | Diseases |
|------|---------|
| Tomato | Late Blight, Early Blight, Leaf Mold |
| Potato | Late Blight, Common Scab |
| Corn | Northern Leaf Blight, Gray Leaf Spot |
| Wheat | Stem Rust, Powdery Mildew |
| Rice | Rice Blast, Bacterial Leaf Blight |

The mock model returns realistic confidence scores, severity ratings, treatment recommendations, and 30-day risk forecasts. Replace `app/ml/mock_model.py` with your actual CNN inference code.

---

## 🗃️ Database Schema

```sql
-- Users table
users (id, email, full_name, hashed_password, role, is_active, created_at)

-- Predictions table  
predictions (id, user_id, crop_type, image_path, heatmap_path,
             disease_name, confidence, severity, treatment,
             forecast_data, latitude, longitude, location_name,
             is_deleted, created_at)

-- Environmental data table
environmental_data (id, prediction_id, latitude, longitude,
                    temperature, humidity, rainfall, wind_speed, recorded_at)
```

---

## 🌍 Environment Variables

### Backend (.env)
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/crop_disease_db
SECRET_KEY=your-super-secret-jwt-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
UPLOAD_DIR=uploads
MAX_FILE_SIZE_MB=10
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:8000/api/v1
```

---

## 📜 License

MIT License — Built for educational and demonstration purposes.
