# CivicAI – AI-Powered Grievance Management System

CivicAI is a web-based grievance management system designed to simplify how students submit complaints and how university staff and administrators manage and resolve them.

The application combines a React frontend with a Django REST Framework backend and AI-assisted grievance classification to support a more organized complaint-handling workflow.

**GitHub Repository:** https://github.com/swapnil395/CivicAI-AI-Grievance-System

---

## Overview

Traditional grievance-handling processes can be difficult to track, manage, and coordinate. CivicAI provides a centralized platform where students can submit grievances, staff can handle assigned complaints, and administrators can monitor and manage the grievance workflow.

## Key Features

### Student
- Access the grievance management platform.
- Submit and manage grievances.
- Track complaint status.
- Access account-related functionality.

### Staff
- Access assigned grievances.
- View complaint information.
- Handle grievances through the staff workflow.

### Administrator
- View grievance statistics through the admin dashboard.
- Search and filter complaints.
- Filter complaints by status.
- Assign complaints to active staff members in the appropriate department.
- Add new staff accounts.
- Edit staff details.
- Activate and deactivate staff accounts.
- Search staff by name, username, and email.
- Filter staff by department and account status.
- Combine multiple staff filters.

### AI-Assisted Classification
- Uses Google Gemini integration for AI-assisted grievance classification.
- Supports department-oriented complaint categorization.

---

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
| Additional Tools | Git, GitHub, python-dotenv |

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
│   └── .env                 # Create locally; not committed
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

## Getting Started

Follow these instructions to run CivicAI locally on Windows.

### Prerequisites

Install the following:

- Python
- Node.js and npm
- Git
- Google Gemini API key for AI integration

### 1. Clone the Repository

```powershell
git clone https://github.com/swapnil395/CivicAI-AI-Grievance-System.git
cd CivicAI-AI-Grievance-System
```

### 2. Backend Setup

Open PowerShell in the project root.

Create a Python virtual environment:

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

Create a file named `.env` inside the `backend` folder.

Add the following configuration:

```env
DJANGO_SECRET_KEY=replace_with_your_own_secret_key
DJANGO_DEBUG=True
GEMINI_API_KEY=replace_with_your_gemini_api_key
```

Important:
- Use your own Django secret key.
- Obtain your Gemini API key from Google AI Studio.
- Never upload `.env` files or API keys to GitHub.
- Keep production credentials separate from development credentials.

### 4. Apply Database Migrations

While inside the `backend` directory, run:

```powershell
python manage.py migrate
```

### 5. Create an Administrator Account

```powershell
python manage.py createsuperuser
```

Follow the prompts to create your administrator account.

### 6. Start the Django Backend

```powershell
python manage.py runserver
```

Backend development server:

http://127.0.0.1:8000/

Keep this terminal running.

### 7. Frontend Setup

Open a second PowerShell terminal.

Navigate to the frontend directory from the project root:

```powershell
cd frontend
```

Install frontend dependencies:

```powershell
npm install
```

Start the React application:

```powershell
npm start
```

Frontend development server:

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
          Complaint   User       AI-Assisted
          Management  Management Classification
             |          |          |
             +----------+----------+
                        |
                        v
                   SQLite Database
```

---

## Security Considerations

- Environment variables are used for sensitive configuration.
- Local environment files must not be committed.
- Local databases and virtual environments should remain excluded from version control.
- Administrative operations are protected by backend permission checks.
- Production deployment requires appropriate security settings, HTTPS, and production credentials.

---

## Future Enhancements

- Advanced grievance analytics and reporting.
- Email and notification integration.
- Improved complaint tracking and resolution insights.
- Production deployment and scalability improvements.
- Enhanced AI-based grievance analysis.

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
