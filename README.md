\# LeadFlow AI – Intelligent CRM Automation System



An AI-powered CRM platform that automates lead qualification, scoring, prioritization, and notifications using Generative AI and workflow automation.



\[!\[React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)

\[!\[FastAPI](https://img.shields.io/badge/FastAPI-Python-009688?logo=fastapi)](https://fastapi.tiangolo.com/)

\[!\[PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-4169E1?logo=postgresql)](https://www.postgresql.org/)

\[!\[AI](https://img.shields.io/badge/AI-Groq-orange)](https://groq.com/)

\[!\[Automation](https://img.shields.io/badge/Automation-n8n-EA4B71)](https://n8n.io/)



\## Overview



LeadFlow AI is an intelligent lead management platform designed to help businesses organize and prioritize potential customers. It uses AI to evaluate incoming leads, generate qualification insights, assign scores, and categorize leads by priority.



\## Features



\- \*\*AI Lead Qualification:\*\* Analyze lead information using the Groq API.

\- \*\*Lead Scoring:\*\* Generate qualification scores.

\- \*\*Lead Categorization:\*\* Classify leads as Hot, Warm, or Cold.

\- \*\*Priority Assignment:\*\* Assign High, Medium, or Low priority.

\- \*\*Lead Management:\*\* Create, view, update, and delete leads.

\- \*\*Search and Filtering:\*\* Search leads and filter by category and priority.

\- \*\*Sorting:\*\* Sort leads by score, name, and creation date.

\- \*\*Analytics Dashboard:\*\* Visualize lead distribution and key metrics.

\- \*\*Database Integration:\*\* Store lead records using PostgreSQL.

\- \*\*Workflow Automation:\*\* Trigger n8n workflows for lead notifications.

\- \*\*Email Notifications:\*\* Send Gmail notifications for hot leads.

\- \*\*REST API:\*\* Backend services powered by FastAPI.



\## Screenshots



Add your actual application screenshots to `docs/screenshots/`.



| Dashboard | Lead Management |

|---|---|

| !\[Dashboard](docs/screenshots/dashboard.png) | !\[Lead Management](docs/screenshots/leads.png) |



| Lead Details and AI Insights | API Documentation |

|---|---|

| !\[Lead Details](docs/screenshots/lead-details.png) | !\[API Docs](docs/screenshots/api-docs.png) |



\## System Architecture



```mermaid

flowchart TD

&#x20;   A\[User] --> B\[React Frontend]

&#x20;   B --> C\[FastAPI Backend]

&#x20;   C --> D\[PostgreSQL Database]

&#x20;   C --> E\[Groq AI]

&#x20;   C --> F\[n8n Workflow]

&#x20;   F --> G\[Gmail Notifications]

```



\## Technology Stack



| Component | Technology |

|---|---|

| Frontend | React 19, Vite, CSS |

| Backend | Python, FastAPI |

| Database | PostgreSQL |

| AI Qualification | Groq API |

| Workflow Automation | n8n |

| Notifications | Gmail |

| Charts | Recharts |

| API Testing | Swagger UI |

| Version Control | Git, GitHub |



\## Project Structure



```text

LeadFlow-AI/

├── backend/

│   ├── app/

│   │   ├── ai.py

│   │   ├── main.py

│   │   ├── database/

│   │   └── routers/

│   ├── requirements.txt

│   └── test\_db.py

├── database/

│   └── connection.py

├── frontend/

│   ├── public/

│   └── src/

│       ├── App.jsx

│       ├── App.css

│       ├── index.css

│       └── main.jsx

├── docs/

│   └── screenshots/

├── .gitignore

└── README.md

```



\## Getting Started



\### Prerequisites



\- Python 3.12+

\- Node.js and npm

\- PostgreSQL

\- Groq API key



\### 1. Clone the repository



```bash

git clone https://github.com/Sourajeet54/LeadFlow-AI.git

cd LeadFlow-AI

```



\### 2. Configure the backend



```bash

python -m venv venv

```



Activate the virtual environment on Windows:



```powershell

.\\venv\\Scripts\\Activate.ps1

```



Install dependencies:



```bash

pip install -r backend/requirements.txt

```



Create a `.env` file in the project root and configure the environment variables required by the backend, including your database connection and Groq API key.



\*\*Never commit your `.env` file or expose API keys.\*\*



\### 3. Start the backend



```powershell

cd backend

uvicorn app.main:app --reload

```



Backend: `http://127.0.0.1:8000`



Interactive API documentation: `http://127.0.0.1:8000/docs`



\### 4. Start the frontend



Open another terminal:



```powershell

cd frontend

npm install

npm run dev

```



Open the local Vite URL shown in the terminal.



\## API Overview



| Method | Endpoint | Description |

|---|---|---|

| GET | `/api/leads/` | Retrieve leads with optional filters |

| POST | `/api/leads/` | Create and qualify a lead |

| GET | `/api/leads/{lead\_id}` | Retrieve a lead |

| PATCH | `/api/leads/{lead\_id}/status` | Update lead status |

| DELETE | `/api/leads/{lead\_id}` | Delete a lead |



Interactive API documentation is available through FastAPI Swagger UI at `/docs`.



\## Workflow Automation



LeadFlow AI integrates with n8n to automate notifications.



1\. A lead is submitted through the application.

2\. The backend evaluates the lead using AI.

3\. The lead receives a score, category, and priority.

4\. The automation workflow processes eligible hot leads.

5\. Gmail sends a notification.



\## Deployment Guide



The application can be deployed using separate frontend and backend hosting.



\- \*\*Frontend:\*\* Vercel

\- \*\*Backend:\*\* Render

\- \*\*Database:\*\* A hosted PostgreSQL provider

\- \*\*Automation:\*\* n8n Cloud



Before deployment:



1\. Configure production database and AI environment variables on the backend host.

2\. Configure CORS to allow the deployed frontend domain.

3\. Update the frontend API base URL to point to the deployed backend.

4\. Configure the production n8n webhook URL securely.

5\. Build and test the frontend against the deployed API.



Do not use localhost API URLs in a production frontend.



\## Future Improvements



\- Lead activity history and audit logs.

\- Advanced AI-generated sales insights.

\- Follow-up scheduling and reminders.

\- More detailed analytics and reporting.

\- Role-based access control.

\- Production deployment and monitoring.



\## Author



\*\*Sourajeet Raha\*\*



\- GitHub: \[@Sourajeet54](https://github.com/Sourajeet54)

\- LinkedIn: \[Sourajeet Raha](https://www.linkedin.com/in/sourajeet-raha-40a589278/)



\---



If you find this project useful, consider giving the repository a ⭐.

