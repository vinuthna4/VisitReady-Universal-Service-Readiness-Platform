# VisitReady – Backend Starter

## 1. Requirements
- Python 3.10 or newer
- VS Code (recommended)

## 2. Create and activate a virtual environment

### Windows PowerShell
```powershell
cd visitready_backend
py -m venv venv
.\venv\Scripts\Activate.ps1
```

If PowerShell blocks activation, run:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\venv\Scripts\Activate.ps1
```

## 3. Install packages
```powershell
python -m pip install -r requirements.txt
```

## 4. Start the API
```powershell
python -m uvicorn app.main:app --reload
```

## 5. Open API documentation
Visit:
http://127.0.0.1:8000/docs

## 6. First test
Call `GET /readiness/blood_test`. It should initially return `ready`.

Then use `PATCH /resources/lab_machine/status` with this JSON:
```json
{
  "status": "unavailable"
}
```

Call `GET /readiness/blood_test` again. It should now return `blocked`.

## Important
This is the first working prototype. It uses in-memory demo data, so changes reset when the server restarts. PostgreSQL persistence, authentication, real-time WebSockets, frontend and advanced scheduling will be added in later milestones. A `ready` result means all configured resources are marked available in this prototype; it is not a guarantee of actual service completion.
