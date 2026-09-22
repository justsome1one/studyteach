from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text
from sqlalchemy.sql import func
from app.database import Base


class Teacher(Base):
    __tablename__ = "teachers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    username = Column(String(255), nullable=True)
    telegram_username = Column(String(255), nullable=False)
    subject = Column(String(100), nullable=False, index=True)
    description = Column(Text, nullable=False)
    price_per_hour = Column(Integer, nullable=False)
    currency = Column(String(10), default="UZS", nullable=False)
    photo_url = Column(String(1024), nullable=True)
    rating = Column(Float, default=5.0, nullable=False)
    rating_count = Column(Integer, default=0, nullable=False)
    is_published = Column(Boolean, default=True, index=True, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "username": self.username,
            "telegram_username": self.telegram_username,
            "subject": self.subject,
            "description": self.description,
            "price_per_hour": self.price_per_hour,
            "currency": self.currency,
            "photo_url": self.photo_url,
            "rating": self.rating,
            "rating_count": self.rating_count,
            "is_published": self.is_published,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
