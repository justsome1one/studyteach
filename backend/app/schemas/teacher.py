from pydantic import BaseModel, ConfigDict, Field
from typing import Optional, List
from datetime import datetime


class TeacherBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=255)
    username: Optional[str] = None
    telegram_username: str = Field(..., min_length=2, max_length=255)
    subject: str = Field(..., min_length=2, max_length=100)
    description: str = Field(..., min_length=10, max_length=2000)
    price_per_hour: int = Field(..., gt=0)
    currency: str = Field(default="UZS", max_length=10)
    photo_url: Optional[str] = None
    rating: float = Field(default=5.0, ge=0.0, le=5.0)
    rating_count: int = Field(default=0, ge=0)
    is_published: bool = True


class TeacherCreate(TeacherBase):
    pass


class TeacherUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=255)
    username: Optional[str] = None
    telegram_username: Optional[str] = Field(None, min_length=2, max_length=255)
    subject: Optional[str] = Field(None, min_length=2, max_length=100)
    description: Optional[str] = Field(None, min_length=10, max_length=2000)
    price_per_hour: Optional[int] = Field(None, gt=0)
    currency: Optional[str] = Field(None, max_length=10)
    photo_url: Optional[str] = None
    rating: Optional[float] = Field(None, ge=0.0, le=5.0)
    rating_count: Optional[int] = Field(None, ge=0)
    is_published: Optional[bool] = None


class TeacherResponse(TeacherBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class TeacherListResponse(BaseModel):
    items: List[TeacherResponse]
    total: int
    page: int
    limit: int
    total_pages: int
