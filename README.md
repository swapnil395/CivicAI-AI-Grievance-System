# CivicAI – AI-Powered Grievance Management System

CivicAI is a web-based AI-assisted grievance management platform designed to simplify complaint submission, assignment, tracking, and resolution within an institution.

The platform provides separate dashboards for students, staff, and administrators. It combines a React frontend, Django REST Framework backend, and Google Gemini integration to support intelligent complaint classification and a structured grievance-resolution workflow.

**GitHub Repository:** https://github.com/swapnil395/CivicAI-AI-Grievance-System

---

## Overview

CivicAI provides a centralized system for managing institutional grievances.

Students can submit complaints and track their progress. Administrators can monitor complaints, manage staff, and assign grievances to appropriate departments. Staff members can view assigned complaints and update their resolution status.

AI-assisted classification helps recommend the relevant department and urgency level based on complaint descriptions.

## Key Features

### Student Dashboard
- Secure student login.
- Submit institutional grievances.
- View submitted complaints.
- Track complaint status.
- View AI-generated complaint analysis.

### Staff Dashboard
- Secure staff login.
- View assigned complaints.
- Monitor assigned complaint statistics.
- Update complaint status.
- Track pending, in-progress, and resolved complaints.

### Administrator Dashboard
- View overall complaint statistics.
- Search and filter complaints.
- Filter complaints by status.
- Assign complaints to active staff members based on department.
- Update complaint status.
- Add new staff accounts.
- Edit staff details.
- Activate and deactivate staff accounts.
- Search staff by name, username, and email.
- Filter staff by department and account status.
- View staff performance statistics.
- Monitor assigned, pending, in-progress, and resolved complaints.
- Export complaint and staff performance reports as CSV files.
- Navigate large complaint and staff lists using pagination.

### AI-Assisted Complaint Classification
- Google Gemini API integration.
- AI-assisted complaint categorization.
- Recommended department identification.
- Complaint urgency assessment.
- AI-generated complaint summaries and explanations.

---

## 📸 Application Screenshots

### Student Dashboard
Students can submit complaints and track their complaint status.

![Student Dashboard](screenshots/student-dashboard.webp)

### Staff Dashboard
Department staff can review assigned complaints and update their progress.

![Staff Dashboard](screenshots/staff-dashboard-resolved.webp)

### Admin Dashboard
Administrators can monitor complaints, staff performance, and resolution statistics.

![Admin Dashboard](screenshots/admin-dashboard.webp)

### AI Complaint Analysis
The AI module analyzes complaints and recommends a category, urgency level, and responsible department.

![AI Complaint Analysis](screenshots/ai-analysis-water-example.webp)

*Note: The AI analysis screenshot shows a water-supply complaint as an example.*

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React 19, JavaScript, HTML, CSS |
| Backend | Python, Django 6.1 |
| API | Django REST Framework |
| Database | SQLite |
| AI Integration | Google Gemini API |
| HTTP Client | Axios |
| Routing | React Router |
| Environment Management | python-dotenv |
| Version Control | Git and GitHub |

---

## Project Structure

```text
AI-Grievance-System/
│
├── backend/
│   ├── complaints/
│   ├── grievance_system/
│   ├── manage.py
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md
```

---

## Application Workflow

1. A student logs in and submits a grievance.
2. The backend processes the complaint and requests AI-assisted classification.
3. The system records the complaint and its analysis.
4. The administrator reviews the complaint.
5. The administrator assigns it to an appropriate staff member.
6. The assigned staff member reviews and processes the complaint.
7. Staff updates the complaint status.
8. The student and administrator can track the updated status.

### Complaint Lifecycle

**Pending → In Progress → Resolved**

---

## Getting Started

Follow these instructions to run CivicAI locally on Windows.

### Prerequisites

Install:
- Python 3.13 or compatible version.
- Node.js and npm.
- Git.
- Google Gemini API key.

### 1. Clone the Repository

```powershell
git clone https://github.com/swapnil395/CivicAI-AI-Grievance-System.git
cd CivicAI-AI-Grievance-System
```

### 2. Backend Setup

Create a virtual environment:

```powershell
python -m venv venv
```

Activate it:

```powershell
.\venv\Scripts\Activate.ps1
```

Install backend dependencies:

```powershell
cd backend
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend` folder.

```env
DJANGO_SECRET_KEY=replace_with_your_own_secret_key
DJANGO_DEBUG=True
GEMINI_API_KEY=replace_with_your_gemini_api_key
```

**Important:**
- Use your own Django secret key.
- Obtain a Gemini API key from Google AI Studio.
- Never upload `.env` files or API keys to GitHub.
- Use secure production credentials when deploying.

### 4. Apply Database Migrations

```powershell
python manage.py migrate
```

### 5. Create an Administrator Account

```powershell
python manage.py createsuperuser
```

Follow the prompts.

### 6. Start the Django Backend

```powershell
python manage.py runserver
```

Backend URL:

http://127.0.0.1:8000/

### 7. Start the React Frontend

Open a second PowerShell terminal from the project root:

```powershell
cd frontend
npm install
npm start
```

Frontend URL:

http://localhost:3000/

---

## Application Architecture

```text
          STUDENT / STAFF / ADMIN
                     |
                     v
               React Frontend
                 (Port 3000)
                     |
                     v
                 Axios API
                     |
                     v
          Django REST Framework
                 (Port 8000)
                     |
          +----------+----------+
          |          |          |
          v          v          v
      Complaint    User       AI-Assisted
      Management  Management Classification
          |          |          |
          +----------+----------+
                     |
                     v
                SQLite Database
```

---

## API Endpoints

The following are the main API routes used by the application:

| Endpoint | Purpose |
|---|---|
| `/api/complaints/` | Complaint operations |
| `/api/staff/complaints/` | Staff complaint operations |
| `/api/admin/complaints/` | Admin complaint management |
| `/api/admin/staff/` | Staff management |
| `/api/admin/complaints/<id>/status/` | Update complaint status |
| `/api/admin/complaints/<id>/assign/` | Assign complaint to staff |

**Note:** Protected endpoints require appropriate authentication and permissions.

---

## Testing and Verification

The following application workflows were manually verified during development:

- Admin, student, and staff login.
- Student complaint submission.
- AI-assisted complaint analysis.
- Admin complaint visibility.
- Department-based staff assignment.
- Staff complaint visibility.
- Staff complaint status updates.
- Complaint status synchronization across dashboards.
- Complaint resolution tracking.
- Pagination.
- CSV report exports.
- Role-based access restrictions on the Admin API.

### Authorization Verification

| User Role | Admin API Access | Result |
|---|---|---|
| Student | Forbidden (403) | Passed |
| Staff | Forbidden (403) | Passed |
| Administrator | Successful (200) | Passed |

These results reflect manual testing of the local development application.

---

## Security Considerations

- Sensitive configuration is stored in environment variables.
- Environment files are excluded from version control.
- Backend API endpoints use token authentication.
- Administrative operations use backend permission checks.
- Student and staff accounts are restricted from administrator-only endpoints.
- Production deployment requires HTTPS, secure credentials, appropriate `DEBUG` settings, and production server configuration.

---

## Future Enhancements

- Email and notification integration.
- Advanced grievance analytics.
- Improved complaint tracking and reporting.
- Production deployment and scalability improvements.
- Enhanced AI classification accuracy.
- Dedicated automated backend and frontend test suites.

---

## Author

**Swapnil Adlinge**

Computer Science Engineering Student  
Pimpri Chinchwad University, Pune

- GitHub: https://github.com/swapnil395
- LinkedIn: https://linkedin.com/in/swapnil-adlinge

---

## License

This project is currently available as a public GitHub repository. A formal license can be added separately if the project is intended for reuse or distribution.