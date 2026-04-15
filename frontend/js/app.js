/* ═══════════════════════════════════════════════════════════════
   Shala Saathi — Main Application
   Rural EdTech PWA • Offline-First • Big Button UI
   ═══════════════════════════════════════════════════════════════ */

const API = 'http://localhost:5000/api';

// ─── App State ──────────────────────────────────────────────────
let state = {
    currentPage: 'home',
    language: 'english',
    selectedGrade: 2,
    selectedSubject: 'Science',
    totalStudents: 30,
    lethargicCount: 0,
    isOnline: navigator.onLine,
    offlineQueue: JSON.parse(localStorage.getItem('offlineQueue') || '[]'),
    scanHistory: JSON.parse(localStorage.getItem('scanHistory') || '[]')
};

// ─── Hindi Translations ─────────────────────────────────────────
const TRANSLATIONS = {
    english: {
        'lbl-agents': 'Agents',
        'lbl-attendance': 'Attendance',
        'sub-attendance': 'QR Scan',
        'lbl-lessons': 'Lesson Plan',
        'sub-lessons': 'AI Architect',
        'lbl-innovation': 'Innovation',
        'sub-innovation': 'No-Tech Guide',
        'lbl-health': 'Health & Meals',
        'sub-health': 'Student Care',
        'lbl-tip-section': "Today's Teaching Tip",
        'lbl-tip-tag': 'Teaching Tip',
        'btn-refresh-tip': '↻ New Tip',
        'title-attendance': '📋 Attendance',
        'lbl-scan-btn': 'Scan Staff Room QR Code',
        'lbl-history': 'Scan History',
        'lbl-no-scans': 'No attendance records yet. Scan the QR code to start.',
        'title-lessons': '📖 Lesson Architect',
        'lbl-topic': 'Topic',
        'lbl-grade': 'Grade / Class',
        'lbl-generate-btn': 'Generate Lesson Plan',
        'lbl-generating': 'Creating lesson with local materials...',
        'title-innovation': '💡 Innovation Guide',
        'lbl-pick-subject': 'Pick a Subject',
        'lbl-science': 'Science',
        'lbl-math': 'Math',
        'lbl-language': 'Language',
        'lbl-social': 'Social',
        'lbl-custom-topic': 'Or Enter a Topic',
        'title-health': '🍱 Health & Meals',
        'lbl-class-health': 'Class Health Check',
        'lbl-total-students': 'Total Students Present',
        'lbl-tired-students': 'Students Looking Tired / Lethargic',
        'lbl-health-btn': 'Get Health Suggestion',
        'lbl-energizers': 'Quick Energizers',
        'lbl-meal-tracker': 'Mid-Day Meal Log',
        'lbl-log-meal-btn': 'Add Meal Item'
    },
    hindi: {
        'lbl-agents': 'एजेंट्स',
        'lbl-attendance': 'उपस्थिति',
        'sub-attendance': 'QR स्कैन',
        'lbl-lessons': 'पाठ योजना',
        'sub-lessons': 'AI आर्किटेक्ट',
        'lbl-innovation': 'नवाचार',
        'sub-innovation': 'बिना-तकनीक गाइड',
        'lbl-health': 'स्वास्थ्य और भोजन',
        'sub-health': 'छात्र देखभाल',
        'lbl-tip-section': 'आज की शिक्षण युक्ति',
        'lbl-tip-tag': 'शिक्षण युक्ति',
        'btn-refresh-tip': '↻ नई युक्ति',
        'title-attendance': '📋 उपस्थिति',
        'lbl-scan-btn': 'स्टाफ रूम QR कोड स्कैन करें',
        'lbl-history': 'स्कैन इतिहास',
        'lbl-no-scans': 'अभी तक कोई उपस्थिति रिकॉर्ड नहीं। शुरू करने के लिए QR कोड स्कैन करें।',
        'title-lessons': '📖 पाठ आर्किटेक्ट',
        'lbl-topic': 'विषय',
        'lbl-grade': 'कक्षा',
        'lbl-generate-btn': 'पाठ योजना बनाएं',
        'lbl-generating': 'स्थानीय सामग्री से पाठ बना रहे हैं...',
        'title-innovation': '💡 नवाचार गाइड',
        'lbl-pick-subject': 'विषय चुनें',
        'lbl-science': 'विज्ञान',
        'lbl-math': 'गणित',
        'lbl-language': 'भाषा',
        'lbl-social': 'समाज',
        'lbl-custom-topic': 'या कोई विषय लिखें',
        'title-health': '🍱 स्वास्थ्य और भोजन',
        'lbl-class-health': 'कक्षा स्वास्थ्य जाँच',
        'lbl-total-students': 'कुल उपस्थित छात्र',
        'lbl-tired-students': 'थके हुए / सुस्त छात्र',
        'lbl-health-btn': 'स्वास्थ्य सुझाव पाएं',
        'lbl-energizers': 'त्वरित ऊर्जा खेल',
        'lbl-meal-tracker': 'मिड-डे मील लॉग',
        'lbl-log-meal-btn': 'भोजन आइटम जोड़ें'
    }
};


// ═══════════════════════════════════════════════════════════════
// NAVIGATION
// ═══════════════════════════════════════════════════════════════

function navigateTo(page) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

    // Show target page
    const target = document.getElementById(`page-${page}`);
    if (target) {
        target.classList.add('active');
        target.style.animation = 'none';
        target.offsetHeight; // trigger reflow
        target.style.animation = '';
    }

    // Update bottom nav
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const navBtn = document.querySelector(`.nav-item[data-page="${page}"]`);
    if (navBtn) navBtn.classList.add('active');

    state.currentPage = page;

    // Load page data
    if (page === 'innovation') loadActivities();
    if (page === 'health') loadEnergizers();
    if (page === 'attendance') renderScanHistory();

    // Scroll to top
    window.scrollTo(0, 0);
}


// ═══════════════════════════════════════════════════════════════
// LANGUAGE TOGGLE
// ═══════════════════════════════════════════════════════════════

function setLanguage(lang) {
    state.language = lang;
    localStorage.setItem('language', lang);

    // Update toggle buttons
    document.getElementById('btn-en').classList.toggle('active', lang === 'english');
    document.getElementById('btn-hi').classList.toggle('active', lang === 'hindi');

    // Apply translations
    const t = TRANSLATIONS[lang];
    for (const [id, text] of Object.entries(t)) {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
    }

    // Reload tip in new language
    loadRandomTip();
}

document.getElementById('btn-en').addEventListener('click', () => setLanguage('english'));
document.getElementById('btn-hi').addEventListener('click', () => setLanguage('hindi'));


// ═══════════════════════════════════════════════════════════════
// ONLINE / OFFLINE STATUS
// ═══════════════════════════════════════════════════════════════

function updateOnlineStatus() {
    state.isOnline = navigator.onLine;
    const pill = document.getElementById('status-pill');
    const text = document.getElementById('status-text');

    if (state.isOnline) {
        pill.className = 'status-pill online';
        text.textContent = state.language === 'hindi' ? 'ऑनलाइन' : 'Online';
        syncOfflineQueue();
    } else {
        pill.className = 'status-pill offline';
        text.textContent = state.language === 'hindi' ? 'ऑफ़लाइन' : 'Offline';
    }
}

window.addEventListener('online', updateOnlineStatus);
window.addEventListener('offline', updateOnlineStatus);


// ═══════════════════════════════════════════════════════════════
// OFFLINE QUEUE & SYNC
// ═══════════════════════════════════════════════════════════════

function addToOfflineQueue(endpoint, data) {
    state.offlineQueue.push({ endpoint, data, timestamp: new Date().toISOString() });
    localStorage.setItem('offlineQueue', JSON.stringify(state.offlineQueue));
}

async function syncOfflineQueue() {
    if (state.offlineQueue.length === 0) return;

    const queue = [...state.offlineQueue];
    state.offlineQueue = [];
    localStorage.setItem('offlineQueue', JSON.stringify(state.offlineQueue));

    let syncedCount = 0;

    for (const item of queue) {
        try {
            await fetch(`${API}${item.endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(item.data)
            });
            syncedCount++;
        } catch (e) {
            // Put back in queue if still failing
            state.offlineQueue.push(item);
        }
    }

    localStorage.setItem('offlineQueue', JSON.stringify(state.offlineQueue));

    if (syncedCount > 0) {
        showToast(
            state.language === 'hindi'
                ? `✅ ${syncedCount} रिकॉर्ड सिंक हुए!`
                : `✅ ${syncedCount} records synced!`,
            'success'
        );
    }
}


// ═══════════════════════════════════════════════════════════════
// TOAST NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    setTimeout(() => toast.classList.remove('show'), 3000);
}


// ═══════════════════════════════════════════════════════════════
// TEACHING TIPS
// ═══════════════════════════════════════════════════════════════

async function loadRandomTip() {
    try {
        const res = await fetch(`${API}/tips/random?lang=${state.language}`);
        const tip = await res.json();
        document.getElementById('tip-text').textContent = tip.text;
    } catch (e) {
        // Offline fallback
        const fallbackTips = [
            "Use shadows on the ground to teach students about time and the movement of the sun.",
            "Collect different leaves. Let students sort by size, shape, and color — teaches classification!",
            "Use pebbles for addition and subtraction. Group 5, take away 2 — how many remain?"
        ];
        const fallbackTipsHi = [
            "छात्रों को समय सिखाने के लिए ज़मीन पर छाया का उपयोग करें।",
            "विभिन्न पत्तियाँ इकट्ठा करें। आकार और रंग से छाँटें — वर्गीकरण सिखाता है!",
            "जोड़-घटाव के लिए कंकड़ उपयोग करें। 5 रखें, 2 हटाएं — कितने बचे?"
        ];
        const tips = state.language === 'hindi' ? fallbackTipsHi : fallbackTips;
        document.getElementById('tip-text').textContent = tips[Math.floor(Math.random() * tips.length)];
    }
}


// ═══════════════════════════════════════════════════════════════
// ATTENDANCE — QR SCANNER
// ═══════════════════════════════════════════════════════════════

let qrScanner = null;

function startQRScan() {
    const readerDiv = document.getElementById('qr-reader');

    // If scanner is running, stop it
    if (qrScanner) {
        qrScanner.stop().then(() => {
            qrScanner.clear();
            qrScanner = null;
            readerDiv.innerHTML = '';
        }).catch(() => {});
        return;
    }

    readerDiv.innerHTML = '';
    document.getElementById('scan-success').style.display = 'none';

    try {
        qrScanner = new Html5Qrcode('qr-reader');
        qrScanner.start(
            { facingMode: 'environment' },
            { fps: 10, qrbox: { width: 250, height: 250 } },
            onQRScanSuccess,
            () => {} // ignore scan errors
        ).catch(err => {
            console.log('[QR] Camera error:', err);
            // Simulate a scan for demo purposes
            simulateQRScan();
        });
    } catch (e) {
        console.log('[QR] Init error:', e);
        simulateQRScan();
    }
}

function onQRScanSuccess(decodedText) {
    // Stop scanner
    if (qrScanner) {
        qrScanner.stop().then(() => {
            qrScanner.clear();
            qrScanner = null;
            document.getElementById('qr-reader').innerHTML = '';
        }).catch(() => {});
    }

    recordAttendance(decodedText);
}

function simulateQRScan() {
    // For demo/desktop: simulate a scan after a short delay
    showToast(
        state.language === 'hindi'
            ? '📷 कैमरा उपलब्ध नहीं — डेमो स्कैन चल रहा है...'
            : '📷 Camera not available — running demo scan...',
        'info'
    );

    setTimeout(() => {
        recordAttendance('STAFF-ROOM-QR-001');
    }, 1500);
}

async function recordAttendance(qrCode) {
    const now = new Date();
    const record = {
        teacher_id: 1,
        timestamp: now.toISOString(),
        qr_code: qrCode,
        location: 'Staff Room',
        synced: false
    };

    // Save locally first (offline-first!)
    state.scanHistory.unshift(record);
    if (state.scanHistory.length > 30) state.scanHistory.pop();
    localStorage.setItem('scanHistory', JSON.stringify(state.scanHistory));

    // Show success
    const successDiv = document.getElementById('scan-success');
    successDiv.style.display = 'block';
    document.getElementById('scan-msg').textContent =
        state.language === 'hindi' ? '✅ उपस्थिति दर्ज हो गई!' : '✅ Attendance Recorded!';
    document.getElementById('scan-time-display').textContent = formatTime(now);

    // Try to sync to server
    if (state.isOnline) {
        try {
            const res = await fetch(`${API}/attendance/scan`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(record)
            });
            if (res.ok) {
                record.synced = true;
                localStorage.setItem('scanHistory', JSON.stringify(state.scanHistory));
            }
        } catch (e) {
            addToOfflineQueue('/attendance/scan', record);
        }
    } else {
        addToOfflineQueue('/attendance/scan', record);
    }

    renderScanHistory();
    showToast(
        state.language === 'hindi' ? '✅ उपस्थिति सफलतापूर्वक दर्ज!' : '✅ Attendance recorded successfully!',
        'success'
    );
}

function renderScanHistory() {
    const container = document.getElementById('attendance-list');

    if (state.scanHistory.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📋</div>
                <p>${state.language === 'hindi' ? 'अभी तक कोई रिकॉर्ड नहीं।' : 'No records yet. Scan QR to start.'}</p>
            </div>`;
        return;
    }

    container.innerHTML = state.scanHistory.map(r => {
        const time = new Date(r.timestamp);
        const synced = r.synced;
        return `
            <div class="scan-item">
                <div class="scan-icon ${synced ? '' : 'pending'}">${synced ? '✅' : '⏳'}</div>
                <div class="scan-info">
                    <div class="scan-time">${formatTime(time)}</div>
                    <div class="scan-detail">${r.location || 'Staff Room'} • ${r.qr_code || 'QR-001'}</div>
                </div>
                <div class="scan-status ${synced ? 'synced' : 'pending'}">${synced ? (state.language === 'hindi' ? 'सिंक' : 'Synced') : (state.language === 'hindi' ? 'पेंडिंग' : 'Pending')}</div>
            </div>`;
    }).join('');
}

function formatTime(date) {
    if (typeof date === 'string') date = new Date(date);
    const options = { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' };
    return date.toLocaleDateString(state.language === 'hindi' ? 'hi-IN' : 'en-IN', options);
}


// ═══════════════════════════════════════════════════════════════
// LESSON ARCHITECT
// ═══════════════════════════════════════════════════════════════

function selectGrade(grade) {
    state.selectedGrade = grade;
    document.querySelectorAll('.grade-btn').forEach(b => {
        b.classList.toggle('active', parseInt(b.dataset.grade) === grade);
    });
}

async function generateLesson() {
    const topic = document.getElementById('input-topic').value.trim();
    if (!topic) {
        showToast(
            state.language === 'hindi' ? '⚠️ कृपया कोई विषय लिखें!' : '⚠️ Please enter a topic!',
            'error'
        );
        return;
    }

    const loader = document.getElementById('lesson-loader');
    const resultDiv = document.getElementById('lesson-result');
    loader.classList.add('active');
    resultDiv.innerHTML = '';

    try {
        const res = await fetch(`${API}/lessons/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                topic: topic,
                grade: state.selectedGrade,
                language: state.language
            })
        });

        const data = await res.json();
        const lesson = data.lesson;

        renderLessonResult(lesson);
    } catch (e) {
        // Offline fallback
        renderLessonResult({
            title: `${topic} — ${state.language === 'hindi' ? 'कक्षा' : 'Class'} ${state.selectedGrade}`,
            objective: state.language === 'hindi' ? `${topic} की बुनियादी समझ` : `Basic understanding of ${topic}`,
            materials: state.language === 'hindi' ? ['कंकड़', 'पत्तियाँ', 'चॉक', 'छड़ियाँ'] : ['Pebbles', 'Leaves', 'Chalk', 'Sticks'],
            duration: state.language === 'hindi' ? '30 मिनट' : '30 minutes',
            steps: state.language === 'hindi'
                ? ['विषय परिचय दें', 'स्थानीय उदाहरणों से समझाएं', 'हाथों से गतिविधि करवाएं', 'चर्चा करें', 'सारांश पूछें']
                : ['Introduce the topic', 'Explain with local examples', 'Hands-on activity', 'Group discussion', 'Ask for summary'],
            activity: state.language === 'hindi' ? 'बाहर जाकर प्रयोग करें!' : 'Go outside and experiment!',
            assessment: state.language === 'hindi' ? 'हर छात्र से एक बात पूछें' : 'Ask each student to share one thing they learned'
        });
    } finally {
        loader.classList.remove('active');
    }
}

function renderLessonResult(lesson) {
    const resultDiv = document.getElementById('lesson-result');

    const materialsHtml = (lesson.materials || []).map(m =>
        `<span class="material-tag">${m}</span>`
    ).join('');

    const stepsHtml = (lesson.steps || []).map((s, i) =>
        `<li data-step="${i + 1}">${s}</li>`
    ).join('');

    resultDiv.innerHTML = `
        <div class="result-card">
            <div class="result-title">📖 ${lesson.title || 'Lesson Plan'}</div>

            ${lesson.objective ? `
            <div class="result-section">
                <div class="result-section-label">${state.language === 'hindi' ? 'उद्देश्य' : 'Objective'}</div>
                <p class="result-text">${lesson.objective}</p>
            </div>` : ''}

            <div class="result-section">
                <div class="result-section-label">${state.language === 'hindi' ? 'सामग्री' : 'Materials'}</div>
                <div>${materialsHtml}</div>
            </div>

            ${lesson.duration ? `
            <div class="result-section">
                <div class="result-section-label">${state.language === 'hindi' ? 'समय' : 'Duration'}</div>
                <p class="result-text">${lesson.duration}</p>
            </div>` : ''}

            <div class="result-section">
                <div class="result-section-label">${state.language === 'hindi' ? 'कदम' : 'Steps'}</div>
                <ol class="steps-list">${stepsHtml}</ol>
            </div>

            ${lesson.activity ? `
            <div class="result-section">
                <div class="result-section-label">${state.language === 'hindi' ? 'मज़ेदार गतिविधि' : 'Fun Activity'}</div>
                <p class="result-text">🎮 ${lesson.activity}</p>
            </div>` : ''}

            ${lesson.assessment ? `
            <div class="result-section">
                <div class="result-section-label">${state.language === 'hindi' ? 'मूल्यांकन' : 'Assessment'}</div>
                <p class="result-text">📝 ${lesson.assessment}</p>
            </div>` : ''}
        </div>`;
}


// ═══════════════════════════════════════════════════════════════
// INNOVATION GUIDE
// ═══════════════════════════════════════════════════════════════

function selectSubject(subject, btn) {
    state.selectedSubject = subject;
    document.querySelectorAll('.subject-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    loadActivities();
}

async function loadActivities() {
    const container = document.getElementById('activities-list');

    try {
        const res = await fetch(`${API}/innovation/activities?lang=${state.language}&subject=${state.selectedSubject}`);
        const activities = await res.json();
        renderActivities(container, activities);
    } catch (e) {
        // Offline fallback — use built-in data
        renderActivities(container, getOfflineActivities());
    }
}

function getOfflineActivities() {
    // Minimal offline fallback
    return [
        {
            title: state.language === 'hindi' ? 'पत्ता और पत्थर का प्रयोग' : 'Leaf & Stone Experiment',
            steps: state.language === 'hindi'
                ? ['पत्ता और पत्थर उठाएं', 'दोनों को एक साथ गिराएं', 'पूछें: कौन तेज़ गिरा?']
                : ['Pick up a leaf and stone', 'Drop both together', 'Ask: Which fell faster?'],
            materials: state.language === 'hindi' ? ['पत्ता', 'पत्थर'] : ['Leaf', 'Stone'],
            grade: '3-5',
            duration: '10 min'
        }
    ];
}

function renderActivities(container, activities) {
    if (activities.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">💡</div>
                <p>${state.language === 'hindi' ? 'इस विषय के लिए अभी कोई गतिविधि नहीं।' : 'No activities for this subject yet.'}</p>
            </div>`;
        return;
    }

    container.innerHTML = activities.map(a => {
        const stepsHtml = (a.steps || []).map((s, i) =>
            `<li data-step="${i + 1}">${s}</li>`
        ).join('');

        const materialsHtml = (a.materials || []).map(m =>
            `<span class="material-tag">${m}</span>`
        ).join('');

        return `
            <div class="activity-card">
                <div class="activity-header">
                    <div class="activity-title">${a.title}</div>
                    <div class="activity-meta">
                        <span class="activity-badge badge-grade">${a.grade}</span>
                        <span class="activity-badge badge-time">${a.duration}</span>
                    </div>
                </div>
                <div style="margin-bottom:8px;">${materialsHtml}</div>
                <span class="activity-badge badge-notech" style="margin-bottom:10px;display:inline-block;">🚫🔌 ${state.language === 'hindi' ? 'बिजली नहीं चाहिए' : 'No Tech Needed'}</span>
                <ol class="steps-list">${stepsHtml}</ol>
            </div>`;
    }).join('');
}

async function generateInnovation() {
    const topic = document.getElementById('input-innovation-topic').value.trim();
    if (!topic) {
        showToast(state.language === 'hindi' ? '⚠️ कोई विषय लिखें!' : '⚠️ Enter a topic!', 'error');
        return;
    }

    const loader = document.getElementById('innovation-loader');
    loader.classList.add('active');

    try {
        const res = await fetch(`${API}/innovation/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                topic: topic,
                subject: state.selectedSubject,
                language: state.language
            })
        });

        const data = await res.json();
        const guide = data.guide;

        const container = document.getElementById('activities-list');
        const stepsHtml = (guide.steps || []).map((s, i) =>
            `<li data-step="${i + 1}">${s}</li>`
        ).join('');

        const materialsHtml = (guide.materials || []).map(m =>
            `<span class="material-tag">${m}</span>`
        ).join('');

        container.innerHTML = `
            <div class="result-card">
                <div class="result-title">💡 ${guide.title || topic}</div>
                
                ${guide.materials ? `
                <div class="result-section">
                    <div class="result-section-label">${state.language === 'hindi' ? 'सामग्री' : 'Materials'}</div>
                    <div>${materialsHtml}</div>
                </div>` : ''}

                <div class="result-section">
                    <div class="result-section-label">${state.language === 'hindi' ? 'कदम' : 'Steps'}</div>
                    <ol class="steps-list">${stepsHtml}</ol>
                </div>

                ${guide.why_it_works ? `
                <div class="result-section">
                    <div class="result-section-label">${state.language === 'hindi' ? 'यह क्यों काम करता है' : 'Why It Works'}</div>
                    <p class="result-text">🧠 ${guide.why_it_works}</p>
                </div>` : ''}

                ${guide.fun_variation ? `
                <div class="result-section">
                    <div class="result-section-label">${state.language === 'hindi' ? 'मज़ेदार वेरिएशन' : 'Fun Variation'}</div>
                    <p class="result-text">🎉 ${guide.fun_variation}</p>
                </div>` : ''}
            </div>`;

    } catch (e) {
        showToast(state.language === 'hindi' ? '⚠️ ऑफ़लाइन — कृपया बाद में कोशिश करें' : '⚠️ Offline — try again later', 'error');
    } finally {
        loader.classList.remove('active');
    }
}


// ═══════════════════════════════════════════════════════════════
// HEALTH & MEALS
// ═══════════════════════════════════════════════════════════════

function adjustCounter(type, delta) {
    if (type === 'total') {
        state.totalStudents = Math.max(0, state.totalStudents + delta);
        document.getElementById('count-total').textContent = state.totalStudents;
    } else {
        state.lethargicCount = Math.max(0, Math.min(state.totalStudents, state.lethargicCount + delta));
        document.getElementById('count-lethargic').textContent = state.lethargicCount;
    }
}

async function submitHealthCheck() {
    const resultDiv = document.getElementById('health-result');

    try {
        const res = await fetch(`${API}/health/log`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                total_students: state.totalStudents,
                lethargic_count: state.lethargicCount,
                sick_count: 0,
                language: state.language
            })
        });

        const data = await res.json();
        renderHealthSuggestion(resultDiv, data.suggestion);
    } catch (e) {
        // Offline fallback — compute locally
        const ratio = state.lethargicCount / Math.max(state.totalStudents, 1);
        let suggestion;

        if (state.language === 'hindi') {
            if (ratio > 0.5) {
                suggestion = { alert: 'high', message: '⚠️ आधे से अधिक छात्र सुस्त हैं!', suggestion: 'तुरंत 5 मिनट का जंपिंग जैक ब्रेक लें।', follow_up: 'मिड-डे मील जाँचें।' };
            } else if (ratio > 0.25) {
                suggestion = { alert: 'medium', message: '📢 कुछ छात्र थके हुए हैं।', suggestion: '"शिक्षक कहते हैं" खेल खेलें — 3 मिनट।', follow_up: '' };
            } else {
                suggestion = { alert: 'low', message: '✅ कक्षा अच्छी चल रही है!', suggestion: 'हर 45 मिनट में ब्रेक दें।', follow_up: '' };
            }
        } else {
            if (ratio > 0.5) {
                suggestion = { alert: 'high', message: '⚠️ More than half the students are lethargic!', suggestion: 'Take a 5-minute Jumping Jack break now.', follow_up: 'Check mid-day meal quality.' };
            } else if (ratio > 0.25) {
                suggestion = { alert: 'medium', message: '📢 Some students look tired.', suggestion: 'Play "Teacher Says" for 3 minutes.', follow_up: '' };
            } else {
                suggestion = { alert: 'low', message: '✅ Class is going well!', suggestion: 'Give a break every 45 minutes.', follow_up: '' };
            }
        }

        renderHealthSuggestion(resultDiv, suggestion);
    }
}

function renderHealthSuggestion(container, suggestion) {
    container.innerHTML = `
        <div class="alert-card alert-${suggestion.alert}">
            <div class="alert-message">${suggestion.message}</div>
            <div class="alert-suggestion">${suggestion.suggestion}</div>
            ${suggestion.follow_up ? `<div class="alert-followup">${suggestion.follow_up}</div>` : ''}
        </div>`;
}

async function loadEnergizers() {
    const container = document.getElementById('energizers-list');
    const icons = ['🏃', '🙋', '🌳', '🐾'];

    try {
        const res = await fetch(`${API}/health/energizers?lang=${state.language}`);
        const energizers = await res.json();

        container.innerHTML = energizers.map((e, i) => `
            <div class="energizer-card">
                <div class="energizer-icon">${icons[i % icons.length]}</div>
                <div class="energizer-info">
                    <h4>${e.name}</h4>
                    <p>${e.description}</p>
                </div>
                <div class="energizer-time">${e.duration}</div>
            </div>
        `).join('');
    } catch (err) {
        // Offline fallback
        container.innerHTML = `
            <div class="energizer-card">
                <div class="energizer-icon">🏃</div>
                <div class="energizer-info">
                    <h4>${state.language === 'hindi' ? 'जंपिंग जैक' : 'Jumping Jacks'}</h4>
                    <p>${state.language === 'hindi' ? 'गिनती करते हुए जंपिंग जैक करें!' : 'Do jumping jacks while counting!'}</p>
                </div>
                <div class="energizer-time">2 min</div>
            </div>
            <div class="energizer-card">
                <div class="energizer-icon">🙋</div>
                <div class="energizer-info">
                    <h4>${state.language === 'hindi' ? 'शिक्षक कहते हैं' : 'Teacher Says'}</h4>
                    <p>${state.language === 'hindi' ? 'नाक छुओ, ताली बजाओ — तेज़ और मज़ेदार!' : 'Touch nose, clap twice — quick and fun!'}</p>
                </div>
                <div class="energizer-time">3 min</div>
            </div>`;
    }
}

async function logMeal() {
    const item = document.getElementById('input-meal-item').value.trim();
    const qty = document.getElementById('input-meal-qty').value.trim();

    if (!item) {
        showToast(state.language === 'hindi' ? '⚠️ आइटम का नाम लिखें!' : '⚠️ Enter item name!', 'error');
        return;
    }

    const mealData = { item_name: item, quantity: qty || '1', unit: 'kg' };

    if (state.isOnline) {
        try {
            await fetch(`${API}/meals/log`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(mealData)
            });
        } catch (e) {
            addToOfflineQueue('/meals/log', mealData);
        }
    } else {
        addToOfflineQueue('/meals/log', mealData);
    }

    // Add to local UI
    const container = document.getElementById('meals-list');
    const itemHtml = `
        <div class="meal-item" style="animation: slideUp 0.3s ease;">
            <div class="meal-name">🍛 ${item}</div>
            <div class="meal-qty">${qty || '1'} kg</div>
        </div>`;

    container.innerHTML = itemHtml + container.innerHTML;

    // Clear inputs
    document.getElementById('input-meal-item').value = '';
    document.getElementById('input-meal-qty').value = '';

    showToast(state.language === 'hindi' ? '✅ भोजन लॉग किया!' : '✅ Meal logged!', 'success');
}


// ═══════════════════════════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
    // Restore language
    const savedLang = localStorage.getItem('language') || 'english';
    setLanguage(savedLang);

    // Load tip
    loadRandomTip();

    // Update status
    updateOnlineStatus();

    // Try syncing on load
    if (state.isOnline) syncOfflineQueue();

    console.log('🏫 Shala Saathi loaded — Ready for rural education!');
});
