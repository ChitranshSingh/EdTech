"""
AI Engine — connects to Grok API for lesson generation.
Falls back to templates when offline.
"""

import os
import json
import requests


GROK_API_URL = "https://api.x.ai/v1/chat/completions"
GROK_MODEL = "grok-3-mini"

SYSTEM_PROMPT = """You are a rural education assistant for Indian village schools. 
You create lesson plans for children aged 6-12 studying in government schools with:
- ZERO electricity or technology
- Only natural materials: pebbles, leaves, sticks, water, chalk, soil, rope, cloth
- Activities that work outdoors under a tree or in a small classroom
- Simple language appropriate for rural teachers

RULES:
1. Every lesson MUST use physical, locally available materials
2. Never suggest videos, apps, projectors, or any electronic device  
3. Include step-by-step instructions a teacher with basic training can follow
4. Add at least one fun game or activity to keep children engaged
5. Keep language simple and practical

Respond in the requested language (English or Hindi).
Format your response as JSON with these fields:
{
    "title": "Lesson title",
    "objective": "What students will learn",
    "materials": ["list", "of", "materials"],
    "duration": "estimated time",
    "steps": ["step 1", "step 2", ...],
    "activity": "A fun game or hands-on activity",
    "assessment": "How to check if students understood"
}"""


def generate_lesson(topic, grade, language="english"):
    """Generate a lesson plan using Grok API."""
    api_key = os.environ.get("GROK_API_KEY", "")

    if not api_key:
        return _fallback_lesson(topic, grade, language)

    lang_instruction = "Respond in Hindi (Devanagari script)." if language == "hindi" else "Respond in simple English."

    user_prompt = f"""Create a lesson plan for:
- Topic: {topic}
- Grade: Class {grade} (age {grade + 5}-{grade + 6} years)
- Setting: Rural Indian village school
- {lang_instruction}

Remember: Use ONLY natural materials available in a village. No electricity, no devices."""

    try:
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }

        payload = {
            "model": GROK_MODEL,
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_prompt}
            ],
            "temperature": 0.7,
            "max_tokens": 1500
        }

        response = requests.post(GROK_API_URL, headers=headers, json=payload, timeout=30)
        response.raise_for_status()

        data = response.json()
        content = data["choices"][0]["message"]["content"]

        # Try to parse as JSON, otherwise return raw text
        try:
            # Strip markdown code fences if present
            clean = content.strip()
            if clean.startswith("```"):
                clean = clean.split("\n", 1)[1]
                clean = clean.rsplit("```", 1)[0]
            return json.loads(clean)
        except (json.JSONDecodeError, IndexError):
            return {
                "title": topic,
                "objective": "Learn about " + topic,
                "materials": ["Natural materials"],
                "duration": "30 minutes",
                "steps": [content],
                "activity": "Try it yourself!",
                "assessment": "Ask students to explain what they learned"
            }

    except Exception as e:
        print(f"[AI Engine] Grok API error: {e}")
        return _fallback_lesson(topic, grade, language)


def generate_innovation_guide(topic, subject, language="english"):
    """Generate a low-resource teaching guide."""
    api_key = os.environ.get("GROK_API_KEY", "")

    if not api_key:
        return _fallback_innovation(topic, subject, language)

    lang_instruction = "Respond in Hindi (Devanagari script)." if language == "hindi" else "Respond in simple English."

    user_prompt = f"""Create a hands-on teaching activity for:
- Subject: {subject}
- Topic: {topic}
- NO technology, NO electricity, NO textbooks needed
- Use only materials found in a rural Indian village
- {lang_instruction}

Give me a creative, fun activity that any teacher can do right now with students.

Respond as JSON:
{{
    "title": "Activity name",
    "materials": ["items needed"],
    "steps": ["step-by-step instructions"],
    "why_it_works": "Brief science/pedagogy explanation",
    "fun_variation": "An extra fun way to extend this activity"
}}"""

    try:
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }

        payload = {
            "model": GROK_MODEL,
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_prompt}
            ],
            "temperature": 0.8,
            "max_tokens": 1200
        }

        response = requests.post(GROK_API_URL, headers=headers, json=payload, timeout=30)
        response.raise_for_status()

        data = response.json()
        content = data["choices"][0]["message"]["content"]

        try:
            clean = content.strip()
            if clean.startswith("```"):
                clean = clean.split("\n", 1)[1]
                clean = clean.rsplit("```", 1)[0]
            return json.loads(clean)
        except (json.JSONDecodeError, IndexError):
            return {"title": topic, "materials": [], "steps": [content], "why_it_works": "", "fun_variation": ""}

    except Exception as e:
        print(f"[AI Engine] Innovation guide error: {e}")
        return _fallback_innovation(topic, subject, language)


def get_health_suggestion(lethargic_count, total_students, language="english"):
    """Simple rule-based health suggestions — no API needed."""
    ratio = lethargic_count / max(total_students, 1)

    if language == "hindi":
        if ratio > 0.5:
            return {
                "alert": "high",
                "message": "⚠️ आधे से अधिक छात्र सुस्त हैं!",
                "suggestion": "तुरंत 5 मिनट का 'जंपिंग जैक गिनती' ब्रेक लें। फिर पानी पीने को कहें।",
                "follow_up": "अगर यह रोज़ हो रहा है, तो मिड-डे मील की पोषण गुणवत्ता जाँचें।"
            }
        elif ratio > 0.25:
            return {
                "alert": "medium",
                "message": "📢 कुछ छात्र थके हुए दिख रहे हैं।",
                "suggestion": "'शिक्षक कहते हैं' खेल खेलें — 3 मिनट। बच्चे तरोताज़ा हो जाएंगे!",
                "follow_up": "सुनिश्चित करें कि सभी ने सुबह नाश्ता किया हो।"
            }
        else:
            return {
                "alert": "low",
                "message": "✅ कक्षा अच्छी तरह चल रही है!",
                "suggestion": "पढ़ाई जारी रखें। हर 45 मिनट में 2 मिनट का ब्रेक दें।",
                "follow_up": ""
            }
    else:
        if ratio > 0.5:
            return {
                "alert": "high",
                "message": "⚠️ More than half the students are lethargic!",
                "suggestion": "Take an immediate 5-minute 'Jumping Jack Count' break. Then ask everyone to drink water.",
                "follow_up": "If this happens daily, check the nutritional quality of mid-day meals."
            }
        elif ratio > 0.25:
            return {
                "alert": "medium",
                "message": "📢 Some students look tired.",
                "suggestion": "Play 'Teacher Says' game — 3 minutes. Kids will feel refreshed!",
                "follow_up": "Make sure all students had breakfast this morning."
            }
        else:
            return {
                "alert": "low",
                "message": "✅ Class is going well!",
                "suggestion": "Continue teaching. Give a 2-minute break every 45 minutes.",
                "follow_up": ""
            }


def _fallback_lesson(topic, grade, language):
    """Offline fallback with a generic lesson template."""
    if language == "hindi":
        return {
            "title": f"{topic} — कक्षा {grade}",
            "objective": f"{topic} के बारे में बुनियादी समझ विकसित करना",
            "materials": ["कंकड़", "पत्तियाँ", "छड़ियाँ", "चॉक", "रस्सी"],
            "duration": "30 मिनट",
            "steps": [
                f"छात्रों से पूछें कि वे {topic} के बारे में क्या जानते हैं",
                "स्थानीय उदाहरणों से जोड़कर समझाएं",
                "प्राकृतिक सामग्री से गतिविधि करवाएं",
                "समूह चर्चा और प्रश्नोत्तर करें",
                "छात्रों से सारांश बताने को कहें"
            ],
            "activity": "छोटे समूहों में बाहर जाकर प्रयोग करें",
            "assessment": "हर छात्र से एक बात बताने को कहें जो उन्होंने सीखी"
        }
    return {
        "title": f"{topic} — Class {grade}",
        "objective": f"Develop basic understanding of {topic}",
        "materials": ["Pebbles", "Leaves", "Sticks", "Chalk", "Rope"],
        "duration": "30 minutes",
        "steps": [
            f"Ask students what they already know about {topic}",
            "Explain using local, real-world examples",
            "Do a hands-on activity with natural materials",
            "Group discussion and Q&A",
            "Ask students to summarize what they learned"
        ],
        "activity": "Go outside in small groups and try it yourselves!",
        "assessment": "Ask each student to share one thing they learned"
    }


def _fallback_innovation(topic, subject, language):
    """Offline fallback for innovation guide."""
    if language == "hindi":
        return {
            "title": f"{topic} — बिना बिजली के सीखें",
            "materials": ["प्रकृति से उपलब्ध सामग्री"],
            "steps": [
                f"{topic} को सरल शब्दों में समझाएं",
                "आसपास की चीज़ों से प्रयोग करें",
                "छात्रों को खुद करने दें",
                "परिणाम पर चर्चा करें"
            ],
            "why_it_works": "हाथ से करके सीखना (hands-on learning) सबसे प्रभावी है",
            "fun_variation": "इसे एक प्रतियोगिता बना दें!"
        }
    return {
        "title": f"{topic} — Learn Without Electricity",
        "materials": ["Materials from nature"],
        "steps": [
            f"Explain {topic} in simple words",
            "Use objects around you to demonstrate",
            "Let students try it themselves",
            "Discuss the results together"
        ],
        "why_it_works": "Hands-on learning is the most effective method",
        "fun_variation": "Turn it into a competition!"
    }
