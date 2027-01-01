<<<<<<< HEAD
\# AI Phishing Detection Platform



A Python-based cybersecurity application that detects phishing URLs and analyzes suspicious email content.



\## Features



\- User registration and login with JWT authentication.

\- Phishing URL detection using heuristic analysis.

\- Google Safe Browsing integration.

\- Suspicious email content analysis.

\- Risk scoring and classification (LOW, MEDIUM, HIGH).

\- Scan history and dashboard statistics.

\- Secure dashboard interface.



\## Technology Stack



\*\*Backend:\*\* Python, FastAPI, SQLAlchemy, SQLite



\*\*Frontend:\*\* Next.js, TypeScript, Tailwind CSS



\*\*Security:\*\* JWT authentication, password hashing, Google Safe Browsing API



\## Project Structure



\- `backend/` – FastAPI application and automated tests.

\- `frontend/` – Next.js dashboard, login and registration.

\- `requirements.txt` – Python dependencies.



\## Run Locally



\### Backend



```powershell

cd backend

.\\venv\\Scripts\\Activate.ps1

uvicorn app.main:app --reload

```



Backend API documentation: http://127.0.0.1:8000/docs



\### Frontend



Open another terminal:



```powershell

cd frontend

npm install

npm run dev

```



Frontend: http://localhost:3000



\## Run Backend Tests



From the backend directory:



```powershell

python -m pytest -v

```



\## Security



Keep API keys and JWT secrets in environment variables. Never commit `.env` files or database files containing user data.

=======
# ai-phishing-detection
>>>>>>> origin/main
