
from typing import Annotated

from fastapi import FastAPI, Depends, HTTPException, Path, Response, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import IntegrityError, ProgrammingError
from sqlalchemy.orm import Session

from database import get_db
from models import Employee
from schemas import EmployeeCreate, EmployeeResponse, EmployeeUpdate

EmployeeId = Annotated[int, Path(gt=0, le=2_147_483_647)]

app = FastAPI(title="Employee Management System")


# React frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "Employee Management API is running"}


# API 1: Get all employees
@app.get("/employees", response_model=list[EmployeeResponse])
def get_all_employees(db: Session = Depends(get_db)):

    employees = db.query(Employee).all()

    return employees


# API 2: Create employee
@app.post("/employees", response_model=EmployeeResponse, status_code=status.HTTP_201_CREATED)
def create_employee(employee_data: EmployeeCreate, db: Session = Depends(get_db)):
    existing_employee = db.query(Employee.id).filter(Employee.email == employee_data.email).first()
    if existing_employee is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An employee with this email already exists",
        )

    employee = Employee(**employee_data.model_dump())
    db.add(employee)

    try:
        db.commit()
        db.refresh(employee)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An employee with this email already exists",
        )
    except ProgrammingError as error:
        db.rollback()
        if getattr(error.orig, "errno", None) == 1142:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="The database user lacks INSERT permission on employee_db.employees",
            )
        raise

    return employee


# API 3: Update employee
@app.put("/employees/{employee_id}", response_model=EmployeeResponse)
def update_employee(employee_id: EmployeeId, employee_data: EmployeeUpdate, db: Session = Depends(get_db)):
    employee = db.query(Employee).filter(Employee.id == employee_id).first()
    if employee is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found")

    duplicate_email = db.query(Employee.id).filter(
        Employee.email == employee_data.email,
        Employee.id != employee_id,
    ).first()
    if duplicate_email is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An employee with this email already exists",
        )

    for field, value in employee_data.model_dump().items():
        setattr(employee, field, value)

    try:
        db.commit()
        db.refresh(employee)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An employee with this email already exists",
        )
    except ProgrammingError as error:
        db.rollback()
        if getattr(error.orig, "errno", None) == 1142:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="The database user lacks UPDATE permission on employee_db.employees",
            ) from error
        raise

    return employee


# API 4: Delete employee
@app.delete("/employees/{employee_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_employee(employee_id: EmployeeId, db: Session = Depends(get_db)):
    employee = db.query(Employee).filter(Employee.id == employee_id).first()
    if employee is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found")

    db.delete(employee)
    try:
        db.commit()
    except ProgrammingError as error:
        db.rollback()
        if getattr(error.orig, "errno", None) == 1142:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="The database user lacks DELETE permission on employee_db.employees",
            ) from error
        raise

    return Response(status_code=status.HTTP_204_NO_CONTENT)


# API 5: Get employee by ID
@app.get("/employees/{employee_id}", response_model=EmployeeResponse)
def get_employee_by_id(
    employee_id: EmployeeId,
    db: Session = Depends(get_db)
):

    employee = db.query(Employee).filter(
        Employee.id == employee_id
    ).first()

    if employee is None:
        raise HTTPException(
            status_code=404,
            detail="Employee not found"
        )

    return employee
