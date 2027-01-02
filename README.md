# LeadFlow AI â€“ Intelligent CRM Automation System

An AI-powered CRM platform that automates lead qualification, scoring, prioritization, and notifications using Generative AI and workflow automation.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Python-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Groq](https://img.shields.io/badge/AI-Groq-orange)](https://groq.com/)
[![n8n](https://img.shields.io/badge/Automation-n8n-EA4B71?logo=n8n&logoColor=white)](https://n8n.io/)

**Live Application:** https://lead-flow-ai-ashen.vercel.app/

**Backend API:** https://leadflow-ai-backend-d93e.onrender.com

**API Documentation:** https://leadflow-ai-backend-d93e.onrender.com/docs

---

## Overview

LeadFlow AI is an intelligent lead management platform designed to help businesses organize, evaluate, and prioritize potential customers.

The application uses Generative AI to analyze incoming lead information, generate qualification insights, assign lead scores, and categorize prospects based on their potential.

It combines a modern React dashboard, a FastAPI backend, PostgreSQL database integration, Groq-powered AI qualification, and n8n workflow automation to streamline the lead management process.

## Features

- **AI Lead Qualification:** Analyze lead information using the Groq API.
- **Intelligent Lead Scoring:** Generate AI-powered qualification scores.
- **Lead Categorization:** Classify leads as Hot, Warm, or Cold.
- **Priority Assignment:** Assign High, Medium, or Low priority.
- **Lead Management:** Create, view, edit, update, and delete leads.
- **Search and Filtering:** Search leads and filter by category and priority.
- **Sorting:** Sort leads by score, name, and creation date.
- **Analytics Dashboard:** Visualize lead distribution and important business metrics.
- **AI Insights:** Display AI-generated reasoning and recommended next actions.
- **Activity Timeline:** Track lead-related activities and status updates.
- **Status Management:** Update lead statuses throughout the sales pipeline.
- **Database Integration:** Store and manage lead records using PostgreSQL.
- **Workflow Automation:** Trigger n8n workflows for lead notifications.
- **Email Notifications:** Automatically send Gmail notifications for hot leads.
- **REST API:** Backend services powered by FastAPI.

## AI Lead Scoring

LeadFlow AI categorizes prospects based on their qualification score.

| Score Range | Category |
|---|---|
| 75â€“100 | Hot |
| 40â€“74 | Warm |
| 0â€“39 | Cold |

The system also assigns a priority level to help businesses identify and focus on important opportunities.

---

## Screenshots

### 1. Dashboard Overview


### 2. Dashboard Views

**Dashboard View 1**

![Dashboard View 1](docs/screenshots/dashboard-1.png)

**Dashboard View 2**

![Dashboard View 2](docs/screenshots/dashboard-2.png)

**Dashboard View 3**

![Dashboard View 3](docs/screenshots/dashboard-3.png)

**Dashboard View 4**

![Dashboard View 4](docs/screenshots/dashboard-4.png)

### 3. Lead Analytics

![Lead Analytics](docs/screenshots/analytics.png)

### 4. Lead Management

![Lead Management](docs/screenshots/leads.png)

### 5. Lead Details and AI Insights

![Lead Details and AI Insights](docs/screenshots/lead-details.png)

### 6. API Documentation

![FastAPI Swagger API Documentation](docs/screenshots/api-docs.png)

---

## System Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[FastAPI Backend]

    C --> D[PostgreSQL Database]
    C --> E[Groq AI API]
    C --> F[n8n Workflow Automation]

    F --> G[Gmail Notifications]
```

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React 19, Vite, CSS |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| AI Qualification | Groq API |
| Workflow Automation | n8n |
| Notifications | Gmail |
| Charts and Analytics | Recharts |
| API Documentation | Swagger UI |
| Version Control | Git, GitHub |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| Database Hosting | Neon PostgreSQL |

## Project Structure

```text
LeadFlow-AI/
â”‚
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ app/
â”‚   â”‚   â”œâ”€â”€ ai.py
â”‚   â”‚   â”œâ”€â”€ main.py
â”‚   â”‚   â”œâ”€â”€ database/
â”‚   â”‚   â”‚   â”œâ”€â”€ connection.py
â”‚   â”‚   â”‚   â””â”€â”€ models.py
â”‚   â”‚   â””â”€â”€ routers/
â”‚   â”‚       â””â”€â”€ leads.py
â”‚   â”‚
â”‚   â”œâ”€â”€ requirements.txt
â”‚   â””â”€â”€ test_db.py
â”‚
â”œâ”€â”€ frontend/
â”‚   â”œâ”€â”€ public/
â”‚   â””â”€â”€ src/
â”‚       â”œâ”€â”€ App.jsx
â”‚       â”œâ”€â”€ App.css
â”‚       â”œâ”€â”€ index.css
â”‚       â””â”€â”€ main.jsx
â”‚
â”œâ”€â”€ docs/
â”‚   â””â”€â”€ screenshots/
â”‚       â”œâ”€â”€ dashboard.png
â”‚       â”œâ”€â”€ dashboard-1.png
â”‚       â”œâ”€â”€ dashboard-2.png
â”‚       â”œâ”€â”€ dashboard-3.png
â”‚       â”œâ”€â”€ dashboard-4.png
â”‚       â”œâ”€â”€ analytics.png
â”‚       â”œâ”€â”€ leads.png
â”‚       â”œâ”€â”€ lead-details.png
â”‚       â””â”€â”€ api-docs.png
â”‚
â”œâ”€â”€ .gitignore
â””â”€â”€ README.md
```

## Getting Started

Follow these steps to run LeadFlow AI locally.

### Prerequisites

Make sure you have installed:

- Python 3.12+
- Node.js and npm
- PostgreSQL database
- Groq API key
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Sourajeet54/LeadFlow-AI.git

cd LeadFlow-AI
```

### 2. Configure the Backend

Create and activate a Python virtual environment:

```powershell
python -m venv venv

.\venv\Scripts\Activate.ps1
```

Install the backend dependencies:

```bash
pip install -r backend/requirements.txt
```

Create a `.env` file in the project root and configure the required environment variables:

```env
DATABASE_URL=your_postgresql_connection_string
GROQ_API_KEY=your_groq_api_key
N8N_WEBHOOK_URL=your_n8n_webhook_url
```

**Important:** Never commit your `.env` file or expose API keys and database credentials.

### 3. Start the Backend

From the project root:

```powershell
cd backend

uvicorn app.main:app --reload
```

Backend URL:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

### 4. Start the Frontend

Open another terminal:

```powershell
cd frontend

npm install

npm run dev
```

Open the local Vite URL displayed in your terminal.

---

## API Overview

The backend exposes RESTful endpoints for lead management.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/leads/` | Retrieve leads with optional filters |
| POST | `/api/leads/` | Create and qualify a new lead |
| GET | `/api/leads/{lead_id}` | Retrieve a specific lead |
| PATCH | `/api/leads/{lead_id}` | Edit lead information |
| PATCH | `/api/leads/{lead_id}/status` | Update lead status |
| GET | `/api/leads/{lead_id}/activities` | Retrieve lead activity history |
| DELETE | `/api/leads/{lead_id}` | Delete a lead |

Interactive API documentation is available through FastAPI Swagger UI at `/docs`.

## Workflow Automation

LeadFlow AI integrates with n8n to automate email notifications for hot leads.

### Workflow Process

1. A user submits a new lead through the application.
2. The FastAPI backend receives and processes the lead information.
3. Groq AI analyzes the lead and generates qualification insights.
4. The lead receives a score, category, and priority.
5. The backend triggers the configured n8n webhook.
6. The n8n workflow checks the lead category.
7. Eligible hot leads trigger an automated Gmail notification.

This integration reduces manual follow-up work and helps businesses respond to promising prospects faster.

## Deployment Architecture

The application is deployed using separate frontend and backend hosting services.

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | Neon PostgreSQL |
| AI Integration | Groq API |
| Workflow Automation | n8n Cloud |
| Email Notifications | Gmail |

### Live Deployment Links

- **Frontend:** [https://lead-flow-ai-ashen.vercel.app/](https://lead-flow-ai-ashen.vercel.app/)
- **Backend:** [https://leadflow-ai-backend-d93e.onrender.com](https://leadflow-ai-backend-d93e.onrender.com)
- **API Documentation:** [https://leadflow-ai-backend-d93e.onrender.com/docs](https://leadflow-ai-backend-d93e.onrender.com/docs)

For production deployment, configure the required environment variables securely on the hosting platforms, allow the frontend domain through backend CORS settings, and ensure the frontend communicates with the deployed backend API.

**Note:** The backend is hosted on Render's free tier, so the first request after a period of inactivity may take longer while the service starts.

## Future Improvements

- Advanced AI-generated sales insights and recommendations.
- Follow-up scheduling and automated reminders.
- Data export and reporting functionality.
- Role-based access control and user authentication.
- Advanced sales pipeline analytics.
- Improved notification and communication integrations.

## Author

**Sourajeet Raha**

- **GitHub:** [https://github.com/Sourajeet54](https://github.com/Sourajeet54)
- **LinkedIn:** [https://www.linkedin.com/in/sourajeet-raha-40a589278/](https://www.linkedin.com/in/sourajeet-raha-40a589278/)

---

If you find this project useful, consider giving the repository a â­.
