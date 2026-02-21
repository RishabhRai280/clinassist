# Cavista Hackathon API (Backend)

## Prerequisites

- Python 3.9+
- [pip](https://pip.pypa.io/en/stable/)

---

## Setup Instructions

### 1. Create a Virtual Environment
It is highly recommended to use a virtual environment to isolate the dependencies for this project and ensure smooth functioning without conflicts with other system-wide Python packages.

Navigate to the `backend/` directory and run:

```bash
# On Windows
python -m venv venv

# On macOS/Linux
python3 -m venv venv
```

### 2. Activate the Virtual Environment
Before installing dependencies or running the server, you must activate the virtual environment:

```bash
# On Windows Command Prompt
venv\Scripts\activate.bat

# On Windows PowerShell
venv\Scripts\Activate.ps1

# On macOS/Linux
source venv/bin/activate
```
*(You will know it's activated when you see `(venv)` at the beginning of your terminal prompt).*

### 3. Install Dependencies
Once the virtual environment is active, install the required packages:

```bash
pip install -r requirements.txt
```

---

## Running the Server

To start the FastAPI server, run the following command from the `backend/` directory:

```bash
uvicorn main:app --reload
```

The server will start at `http://127.0.0.1:8000`. You can test the endpoints:
- Root API: [http://127.0.0.1:8000/](http://127.0.0.1:8000/)
- Health Check: [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health)
- Auto-generated API Documentation (Swagger UI): [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
