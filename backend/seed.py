#!/usr/bin/env python3
"""
Seed script to populate initial tutors for Study&Teach.
Run with: python seed.py
"""

import sys
import os

# Add parent directory to path so app modules can be imported
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal, init_db
from app.models.teacher import Teacher


INITIAL_TEACHERS = [
    {
        "name": "Aziz Rakhimov",
        "username": "aziz_math",
        "telegram_username": "aziz_math",
        "subject": "Mathematics",
        "description": "Experienced math tutor specializing in SAT/GMAT Math, Calculus, and Olympiad preparation. 5+ years of teaching experience with over 80 students accepted to top universities.",
        "price_per_hour": 50000,
        "currency": "UZS",
        "photo_url": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
        "rating": 4.9,
        "rating_count": 28,
        "is_published": True,
    },
    {
        "name": "Madina Karimova",
        "username": "madina_ielts",
        "telegram_username": "madina_ielts",
        "subject": "English",
        "description": "Certified IELTS 8.5 instructor and CELTA holder. Specializing in Speaking and Academic Writing. Personalized roadmap for each student to achieve 7.0+ within 3 months.",
        "price_per_hour": 60000,
        "currency": "UZS",
        "photo_url": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80",
        "rating": 5.0,
        "rating_count": 42,
        "is_published": True,
    },
    {
        "name": "Bekzod Umarov",
        "username": "bekzod_physics",
        "telegram_username": "bekzod_physics",
        "subject": "Physics",
        "description": "National University physics honors graduate. Helping high school and university students master mechanics, electrodynamics, and university entrance exams.",
        "price_per_hour": 45000,
        "currency": "UZS",
        "photo_url": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80",
        "rating": 4.8,
        "rating_count": 19,
        "is_published": True,
    },
    {
        "name": "Dilnoza Alimova",
        "username": "dilnoza_chem",
        "telegram_username": "dilnoza_chem",
        "subject": "Chemistry",
        "description": "Medical Academy lecturer providing comprehensive preparation for chemistry olympiads, DTM, and university entrance. Simplifying organic chemistry reactions.",
        "price_per_hour": 55000,
        "currency": "UZS",
        "photo_url": "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&auto=format&fit=crop&q=80",
        "rating": 4.9,
        "rating_count": 31,
        "is_published": True,
    },
    {
        "name": "Jasur Nurmatov",
        "username": "jasur_code",
        "telegram_username": "jasur_code",
        "subject": "Computer Science",
        "description": "Senior Software Engineer teaching Python, Algorithms & Data Structures, and Web Development. Practical, project-based learning tailored to real-world tech careers.",
        "price_per_hour": 70000,
        "currency": "UZS",
        "photo_url": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80",
        "rating": 4.9,
        "rating_count": 37,
        "is_published": True,
    },
    {
        "name": "Kamila Saidova",
        "username": "kamila_ru",
        "telegram_username": "kamila_ru",
        "subject": "Russian",
        "description": "Philology graduate and native speaker. Russian for academic, business, and conversational purposes. Focus on natural pronunciation and active vocabulary.",
        "price_per_hour": 40000,
        "currency": "UZS",
        "photo_url": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80",
        "rating": 4.7,
        "rating_count": 15,
        "is_published": True,
    },
    {
        "name": "Otabek Yusupov",
        "username": "otabek_uzb",
        "telegram_username": "otabek_uzb",
        "subject": "Uzbek",
        "description": "Native linguist providing modern Uzbek language lessons for foreigners and local students. Literary Uzbek, conversational fluency, and grammar fundamentals.",
        "price_per_hour": 35000,
        "currency": "UZS",
        "photo_url": "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80",
        "rating": 4.8,
        "rating_count": 12,
        "is_published": True,
    },
    {
        "name": "Sardor Tursunov",
        "username": "sardor_econ",
        "telegram_username": "sardor_econ",
        "subject": "Economics",
        "description": "Master of Finance graduate tutoring Microeconomics, Macroeconomics, and Financial Modeling for AP/IB courses and university degrees.",
        "price_per_hour": 65000,
        "currency": "UZS",
        "photo_url": "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=400&auto=format&fit=crop&q=80",
        "rating": 4.9,
        "rating_count": 22,
        "is_published": True,
    },
    {
        "name": "Farrukh Shodiev",
        "username": "farrukh_ai",
        "telegram_username": "farrukh_ai",
        "subject": "Computer Science",
        "description": "Machine Learning and Artificial Intelligence tutor. Covers PyTorch, Neural Networks, and Data Science fundamentals. Draft profile pending review.",
        "price_per_hour": 80000,
        "currency": "UZS",
        "photo_url": "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&auto=format&fit=crop&q=80",
        "rating": 5.0,
        "rating_count": 3,
        "is_published": False,  # Unpublished to demonstrate admin visibility
    },
]


def seed_database():
    print("Initializing database tables...")
    init_db()

    db = SessionLocal()
    try:
        existing_count = db.query(Teacher).count()
        if existing_count > 0:
            print(f"Database already contains {existing_count} teachers. Skipping seed to prevent duplicates.")
            return

        print(f"Seeding {len(INITIAL_TEACHERS)} teachers into database...")
        for t_data in INITIAL_TEACHERS:
            teacher = Teacher(**t_data)
            db.add(teacher)

        db.commit()
        print("✅ Database successfully seeded with tutors!")
    except Exception as e:
        db.rollback()
        print(f"❌ Error seeding database: {e}")
        raise e
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
