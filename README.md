# Employee_managemenet1

A React and FastAPI application for viewing, searching, and adding employee records stored in MySQL.

## Backend

1. Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL` to your MySQL connection string. URL-encode special characters in the password.
2. Ensure the MySQL account has `SELECT`, `INSERT`, `UPDATE`, and `DELETE` access to the `employee_db` database.
3. From the project root, install the backend dependencies and start FastAPI:

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

The API is available at `http://localhost:8000`.

## Frontend

In a second terminal, install dependencies and start Vite:

```bash
cd frontend
npm install
npm run dev
```

The frontend defaults to the API at `http://localhost:8000`. Set `VITE_API_URL` to override it.

## API Endpoints

- `GET /employees` lists employees.
- `GET /employees/{employee_id}` returns one employee.
- `POST /employees` creates an employee.
- `PUT /employees/{employee_id}` updates an employee.
- `DELETE /employees/{employee_id}` deletes an employee.