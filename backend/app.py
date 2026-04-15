"""
Shala Saathi — Rural EdTech Backend
Flask API with SQLite storage, offline-sync support, and Grok AI integration.
"""

import os
import random
from datetime import datetime, date
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from models import db, Teacher, Attendance, LessonPlan, HealthLog, MealLog, TeachingTip
from ai_engine import generate_lesson, generate_innovation_guide, get_health_suggestion
from seed_data import TEACHING_TIPS, INNOVATION_ACTIVITIES, ENERGIZER_ACTIVITIES

app = Flask(__name__, static_folder='../frontend', static_url_path='')
CORS(app)

# Database config
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = f"sqlite:///{os.path.join(basedir, 'shala_saathi.db')}"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)


# ─── Serve Frontend ─────────────────────────────────────────────
@app.route('/')
def serve_frontend():
    return send_from_directory(app.static_folder, 'index.html')


@app.route('/sw.js')
def serve_sw():
    return send_from_directory(app.static_folder, 'sw.js')


@app.route('/manifest.json')
def serve_manifest():
    return send_from_directory(app.static_folder, 'manifest.json')


# ─── Teaching Tips ───────────────────────────────────────────────
@app.route('/api/tips', methods=['GET'])
def get_tips():
    lang = request.args.get('lang', 'english')
    tips = TeachingTip.query.all()
    result = []
    for t in tips:
        result.append({
            "id": t.id,
            "text": t.tip_text_hi if lang == 'hindi' else t.tip_text,
            "category": t.category
        })
    return jsonify(result)


@app.route('/api/tips/random', methods=['GET'])
def random_tip():
    lang = request.args.get('lang', 'english')
    tips = TeachingTip.query.all()
    if not tips:
        return jsonify({"text": "Use local materials to make learning fun!", "category": "general"})
    t = random.choice(tips)
    return jsonify({
        "id": t.id,
        "text": t.tip_text_hi if lang == 'hindi' else t.tip_text,
        "category": t.category
    })


# ─── Attendance Agent ────────────────────────────────────────────
@app.route('/api/attendance/scan', methods=['POST'])
def record_attendance():
    data = request.get_json()
    record = Attendance(
        teacher_id=data.get('teacher_id', 1),
        timestamp=datetime.fromisoformat(data['timestamp']) if 'timestamp' in data else datetime.utcnow(),
        qr_code=data.get('qr_code', ''),
        location=data.get('location', 'Staff Room'),
        synced=True
    )
    db.session.add(record)
    db.session.commit()
    return jsonify({"status": "ok", "id": record.id, "message": "Attendance recorded!"})


@app.route('/api/attendance/sync', methods=['POST'])
def sync_attendance():
    """Bulk sync offline-cached attendance records."""
    records = request.get_json()
    if not isinstance(records, list):
        records = [records]

    synced_count = 0
    for data in records:
        record = Attendance(
            teacher_id=data.get('teacher_id', 1),
            timestamp=datetime.fromisoformat(data['timestamp']) if 'timestamp' in data else datetime.utcnow(),
            qr_code=data.get('qr_code', ''),
            location=data.get('location', 'Staff Room'),
            synced=True
        )
        db.session.add(record)
        synced_count += 1

    db.session.commit()
    return jsonify({"status": "ok", "synced": synced_count})


@app.route('/api/attendance/history', methods=['GET'])
def attendance_history():
    records = Attendance.query.order_by(Attendance.timestamp.desc()).limit(30).all()
    result = []
    for r in records:
        result.append({
            "id": r.id,
            "timestamp": r.timestamp.isoformat(),
            "qr_code": r.qr_code,
            "location": r.location,
            "synced": r.synced
        })
    return jsonify(result)


# ─── Lesson Architect Agent ─────────────────────────────────────
@app.route('/api/lessons/generate', methods=['POST'])
def create_lesson():
    data = request.get_json()
    topic = data.get('topic', 'General Science')
    grade = data.get('grade', 3)
    language = data.get('language', 'english')

    # Generate using AI
    lesson = generate_lesson(topic, grade, language)

    # Save to DB
    plan = LessonPlan(
        topic=topic,
        grade=grade,
        language=language,
        content=str(lesson),
        materials=', '.join(lesson.get('materials', []))
    )
    db.session.add(plan)
    db.session.commit()

    return jsonify({"status": "ok", "lesson": lesson})


@app.route('/api/lessons/library', methods=['GET'])
def lesson_library():
    plans = LessonPlan.query.order_by(LessonPlan.created_at.desc()).limit(20).all()
    result = []
    for p in plans:
        result.append({
            "id": p.id,
            "topic": p.topic,
            "grade": p.grade,
            "language": p.language,
            "materials": p.materials,
            "created_at": p.created_at.isoformat()
        })
    return jsonify(result)


# ─── Innovation Guide Agent ─────────────────────────────────────
@app.route('/api/innovation/activities', methods=['GET'])
def list_activities():
    lang = request.args.get('lang', 'english')
    subject = request.args.get('subject', '')

    activities = INNOVATION_ACTIVITIES
    if subject:
        activities = [a for a in activities if a['subject'].lower() == subject.lower()]

    result = []
    for a in activities:
        result.append({
            "subject": a["subject"],
            "topic": a["topic"],
            "title": a.get("title_hi", a["title"]) if lang == "hindi" else a["title"],
            "steps": a.get("steps_hi", a["steps"]) if lang == "hindi" else a["steps"],
            "materials": a.get("materials_hi", a["materials"]) if lang == "hindi" else a["materials"],
            "grade": a["grade"],
            "duration": a["duration"]
        })

    return jsonify(result)


@app.route('/api/innovation/generate', methods=['POST'])
def generate_activity():
    data = request.get_json()
    topic = data.get('topic', 'Science')
    subject = data.get('subject', 'Science')
    language = data.get('language', 'english')

    guide = generate_innovation_guide(topic, subject, language)
    return jsonify({"status": "ok", "guide": guide})


# ─── Health & Meal Agent ─────────────────────────────────────────
@app.route('/api/health/log', methods=['POST'])
def log_health():
    data = request.get_json()
    total = data.get('total_students', 0)
    lethargic = data.get('lethargic_count', 0)
    sick = data.get('sick_count', 0)
    language = data.get('language', 'english')

    suggestion = get_health_suggestion(lethargic, total, language)

    log = HealthLog(
        teacher_id=data.get('teacher_id', 1),
        total_students=total,
        lethargic_count=lethargic,
        sick_count=sick,
        symptoms=data.get('symptoms', ''),
        suggestion=suggestion['message']
    )
    db.session.add(log)
    db.session.commit()

    return jsonify({"status": "ok", "suggestion": suggestion})


@app.route('/api/health/energizers', methods=['GET'])
def get_energizers():
    lang = request.args.get('lang', 'english')
    result = []
    for e in ENERGIZER_ACTIVITIES:
        result.append({
            "name": e.get("name_hi", e["name"]) if lang == "hindi" else e["name"],
            "description": e.get("description_hi", e["description"]) if lang == "hindi" else e["description"],
            "duration": e["duration"],
            "type": e["type"]
        })
    return jsonify(result)


@app.route('/api/meals/log', methods=['POST'])
def log_meal():
    data = request.get_json()
    meal = MealLog(
        item_name=data.get('item_name', ''),
        quantity=data.get('quantity', ''),
        unit=data.get('unit', 'kg'),
        teacher_id=data.get('teacher_id', 1)
    )
    db.session.add(meal)
    db.session.commit()
    return jsonify({"status": "ok", "id": meal.id})


@app.route('/api/meals/today', methods=['GET'])
def meals_today():
    today = date.today()
    meals = MealLog.query.filter(MealLog.date == today).all()
    result = []
    for m in meals:
        result.append({
            "id": m.id,
            "item_name": m.item_name,
            "quantity": m.quantity,
            "unit": m.unit
        })
    return jsonify(result)


# ─── Init DB & Seed ─────────────────────────────────────────────
def init_db():
    db.create_all()

    # Seed teaching tips if empty
    if TeachingTip.query.count() == 0:
        for tip_data in TEACHING_TIPS:
            tip = TeachingTip(
                tip_text=tip_data["tip_text"],
                tip_text_hi=tip_data["tip_text_hi"],
                category=tip_data["category"]
            )
            db.session.add(tip)
        db.session.commit()
        print("[Shala Saathi] Seeded teaching tips ✓")


if __name__ == '__main__':
    with app.app_context():
        init_db()
    print("\n🏫 Shala Saathi Backend running at http://localhost:5000\n")
    app.run(debug=True, host='0.0.0.0', port=5000)
