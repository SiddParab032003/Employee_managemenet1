
from pydantic import BaseModel, ConfigDict, Field
from decimal import Decimal


class EmployeeCreate(BaseModel):

    name: str = Field(min_length=1, max_length=100)
    email: str = Field(min_length=3, max_length=100)
    department: str | None = Field(default=None, max_length=100)
    designation: str | None = Field(default=None, max_length=100)
    salary: Decimal | None = Field(default=None, ge=0, max_digits=10, decimal_places=2)


class EmployeeResponse(BaseModel):

    id: int
    name: str
    email: str
    department: str | None = None
    designation: str | None = None
    salary: Decimal | None = None

    model_config = ConfigDict(from_attributes=True)
