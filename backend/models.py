from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()


class Teacher(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    school = db.Column(db.String(200))
    phone = db.Column(db.String(15))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class Attendance(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    teacher_id = db.Column(db.Integer, default=1)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    qr_code = db.Column(db.String(200))
    location = db.Column(db.String(200))
    synced = db.Column(db.Boolean, default=True)


class LessonPlan(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    topic = db.Column(db.String(200), nullable=False)
    grade = db.Column(db.Integer, default=3)
    language = db.Column(db.String(20), default='english')
    content = db.Column(db.Text)
    materials = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class HealthLog(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    teacher_id = db.Column(db.Integer, default=1)
    date = db.Column(db.Date, default=datetime.utcnow)
    total_students = db.Column(db.Integer, default=0)
    lethargic_count = db.Column(db.Integer, default=0)
    sick_count = db.Column(db.Integer, default=0)
    symptoms = db.Column(db.Text)
    suggestion = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class MealLog(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    date = db.Column(db.Date, default=datetime.utcnow)
    item_name = db.Column(db.String(200))
    quantity = db.Column(db.String(100))
    unit = db.Column(db.String(50))
    teacher_id = db.Column(db.Integer, default=1)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class TeachingTip(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    tip_text = db.Column(db.Text, nullable=False)
    tip_text_hi = db.Column(db.Text)
    category = db.Column(db.String(50))
