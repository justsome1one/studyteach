import math
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database import get_db
from app.models.teacher import Teacher
from app.models.user import User
from app.schemas.teacher import TeacherResponse, TeacherListResponse
from app.dependencies.auth import get_optional_user

router = APIRouter(prefix="/api/teachers", tags=["teachers"])


@router.get("", response_model=TeacherListResponse)
def list_teachers(
    search: Optional[str] = Query(None, description="Search by name, subject, or description"),
    subject: Optional[str] = Query(None, description="Filter by subject"),
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(20, ge=1, le=100, description="Items per page"),
    include_unpublished: bool = Query(False, description="Include unpublished (admins only)"),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
):
    query = db.query(Teacher)

    # Check publishing filter
    is_admin = current_user is not None and current_user.role == "admin"
    if not (is_admin and include_unpublished):
        query = query.filter(Teacher.is_published == True)

    # Subject filter (ignoring case)
    if subject and subject.strip() and subject.lower() != "all":
        query = query.filter(Teacher.subject.ilike(subject.strip()))

    # Search filter (name, subject, description)
    if search and search.strip():
        search_pattern = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Teacher.name.ilike(search_pattern),
                Teacher.subject.ilike(search_pattern),
                Teacher.description.ilike(search_pattern),
                Teacher.telegram_username.ilike(search_pattern),
            )
        )

    total = query.count()
    total_pages = max(1, math.ceil(total / limit))
    offset = (page - 1) * limit

    teachers = query.order_by(Teacher.rating.desc(), Teacher.id.desc()).offset(offset).limit(limit).all()

    return TeacherListResponse(
        items=[TeacherResponse.model_validate(t) for t in teachers],
        total=total,
        page=page,
        limit=limit,
        total_pages=total_pages,
    )


@router.get("/{id}", response_model=TeacherResponse)
def get_teacher(
    id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
):
    teacher = db.query(Teacher).filter(Teacher.id == id).first()
    if not teacher:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Teacher not found")

    is_admin = current_user is not None and current_user.role == "admin"
    if not teacher.is_published and not is_admin:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Teacher not found")

    return TeacherResponse.model_validate(teacher)
