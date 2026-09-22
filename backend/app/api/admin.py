from typing import Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database import get_db
from app.models.teacher import Teacher
from app.models.user import User
from app.schemas.teacher import TeacherCreate, TeacherUpdate, TeacherResponse
from app.dependencies.auth import get_admin_user

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/teachers")
def list_admin_teachers(
    search: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status", description="all, published, unpublished"),
    subject: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_admin_user),
):
    # Total counts
    total_count = db.query(Teacher).count()
    published_count = db.query(Teacher).filter(Teacher.is_published == True).count()
    unpublished_count = db.query(Teacher).filter(Teacher.is_published == False).count()

    query = db.query(Teacher)

    if status_filter == "published":
        query = query.filter(Teacher.is_published == True)
    elif status_filter == "unpublished":
        query = query.filter(Teacher.is_published == False)

    if subject and subject.strip() and subject.lower() != "all":
        query = query.filter(Teacher.subject.ilike(subject.strip()))

    if search and search.strip():
        search_pattern = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Teacher.name.ilike(search_pattern),
                Teacher.subject.ilike(search_pattern),
                Teacher.telegram_username.ilike(search_pattern),
            )
        )

    teachers = query.order_by(Teacher.id.desc()).all()

    return {
        "stats": {
            "total": total_count,
            "published": published_count,
            "unpublished": unpublished_count,
        },
        "teachers": [TeacherResponse.model_validate(t) for t in teachers],
    }


@router.post("/teachers", response_model=TeacherResponse, status_code=status.HTTP_201_CREATED)
def create_teacher(
    payload: TeacherCreate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_admin_user),
):
    clean_username = payload.telegram_username.lstrip("@").strip()
    teacher = Teacher(
        name=payload.name.strip(),
        username=payload.username,
        telegram_username=clean_username,
        subject=payload.subject.strip(),
        description=payload.description.strip(),
        price_per_hour=payload.price_per_hour,
        currency=payload.currency.strip().upper(),
        photo_url=payload.photo_url,
        rating=payload.rating,
        rating_count=payload.rating_count,
        is_published=payload.is_published,
    )
    db.add(teacher)
    db.commit()
    db.refresh(teacher)
    return TeacherResponse.model_validate(teacher)


@router.put("/teachers/{id}", response_model=TeacherResponse)
def update_teacher(
    id: int,
    payload: TeacherUpdate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_admin_user),
):
    teacher = db.query(Teacher).filter(Teacher.id == id).first()
    if not teacher:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Teacher not found")

    update_data = payload.model_dump(exclude_unset=True)
    if "telegram_username" in update_data and update_data["telegram_username"]:
        update_data["telegram_username"] = update_data["telegram_username"].lstrip("@").strip()
    if "currency" in update_data and update_data["currency"]:
        update_data["currency"] = update_data["currency"].strip().upper()

    for key, value in update_data.items():
        setattr(teacher, key, value)

    db.commit()
    db.refresh(teacher)
    return TeacherResponse.model_validate(teacher)


@router.delete("/teachers/{id}", status_code=status.HTTP_200_OK)
def delete_teacher(
    id: int,
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_admin_user),
):
    teacher = db.query(Teacher).filter(Teacher.id == id).first()
    if not teacher:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Teacher not found")

    db.delete(teacher)
    db.commit()
    return {"message": "Teacher deleted successfully", "id": id}


@router.post("/teachers/{id}/publish", response_model=TeacherResponse)
def publish_teacher(
    id: int,
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_admin_user),
):
    teacher = db.query(Teacher).filter(Teacher.id == id).first()
    if not teacher:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Teacher not found")

    teacher.is_published = True
    db.commit()
    db.refresh(teacher)
    return TeacherResponse.model_validate(teacher)


@router.post("/teachers/{id}/unpublish", response_model=TeacherResponse)
def unpublish_teacher(
    id: int,
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_admin_user),
):
    teacher = db.query(Teacher).filter(Teacher.id == id).first()
    if not teacher:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Teacher not found")

    teacher.is_published = False
    db.commit()
    db.refresh(teacher)
    return TeacherResponse.model_validate(teacher)
