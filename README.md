# Anudeshak OS v2

Rajasthan Basic Computer Instructor aspirants ke liye ek free, Hindi-first study system. Goal sirf notes ya quiz nahi — pura study loop ek jagah:

**Syllabus → Seekho → Practice karo → Mock do → Galti samjho → Revision karo → Progress dekho**

> Ye ek independent study project hai. Ye Rajasthan Staff Selection Board (RSSB) se affiliated nahi hai. Exam dates, pattern aur syllabus ke liye hamesha official notification ko final maano. Yahan ke sawal **practice questions** hain, previous-year paper nahi.

## v2 mein kya hai

### Command Center (Dashboard)
- Level/XP ring, rank, real consecutive streak
- Syllabus %, quiz accuracy, focus minutes, typing WPM, active days
- Aaj ka Mission (5 daily targets, real activity se auto-check)
- Pichhle 7 din ka activity chart
- Continue Studying (adhoora test resume, galti notebook, agla topic, revision due)
- Sabse kamzor topic — apne attempts ke data se
- Exam countdown: official date na ho to **Date TBA** + personal target date
- **Data Safety:** pura progress JSON backup download/restore, reset option

### Practice Engine (`quiz.html`)
- **Topic Practice:** Paper/topic/category chuno, 10–50 sawal, optional timer, instant feedback + explanation
- **Daily Challenge:** date-seeded 20 mixed sawal, pehli completion par +20 XP bonus
- **Wrong-Question Notebook:** galat sawal auto-collect, retry mein sahi karne par hat jata hai
- **Bookmarks:** test ke dauraan save kiye sawalon ki practice
- **Mock Test:** 25/50/100 sawal, exam-scaled timer (100 = 120 min), palette, mark-for-review, submit confirmation
- Scoring exam pattern par: sahi **+1**, galat **−1/3**, skipped 0
- Result: score, accuracy, time/sawal, topic-wise breakdown, apne pichhle attempts se tulna, review, print/export
- Attempt history + mock score trend
- Adhoora test auto-save aur resume; keyboard shortcuts (1–4/A–D, arrows, M, B)
- Question bank: **479 Rajasthan GK facts** (16 categories, generated MCQs) + **166 computer-subject MCQs** with explanations (Fundamentals, MS Office, Programming, DSA, OS, Networks, Security, DBMS, System Analysis, Web/IoT, Pedagogy)

### Syllabus Tracker
- Paper I (10) + Paper II (12) = 22 topics
- Per-topic status: Not started / In progress / Done / Revision
- Overall + paper-wise progress rings, topic se direct practice link
- 7+ din purane done topics ke liye revision-due reminders

### Study Tools
- **Typing:** English + Hindi passages, 1/3/5 min, live WPM/accuracy, best score + history
- **Focus:** Pomodoro presets (15/25/50/90/custom), task-linked sessions, offline-generated ambient sound (rain/ocean/brown noise), session log
- **Tracker:** real date-based 26-week heatmap, current/longest streak, weekly summary, daily check-in
- **Notes:** search, tags, pin, autosave, export/import
- **To-Do:** priority, due date, filters, optional daily reset, history

### Platform
- Premium dark-first design + light theme, mobile bottom navigation
- **PWA:** installable, offline kaam karta hai (service worker, relative paths — GitHub Pages subpath safe)
- Vanilla HTML/CSS/JS, koi build step nahi
- Progress browser ke `localStorage` mein; v1 data (XP, syllabus ticks, notes, tasks, tracker) migrate hota hai, delete nahi

## Project structure

```text
.
├── index.html                  # Command Center dashboard
├── syllabus.html               # 22-topic syllabus tracker
├── quiz.html                   # Practice Engine + Mock Test
├── typing.html                 # English/Hindi typing
├── focus.html                  # Pomodoro focus
├── tracker.html                # Heatmap + streak
├── notes.html                  # Smart notes
├── todo.html                   # Daily targets
├── 404.html
├── manifest.webmanifest        # PWA manifest
├── sw.js                       # Service worker (offline)
├── assets/
│   ├── css/main.css            # v2 design system
│   ├── icons/                  # PWA icons (SVG)
│   └── js/
│       ├── core.js             # Storage, activity, streak, XP, syllabus data, backup
│       ├── layout.js           # Sidebar + topbar + bottom nav + developer modal
│       ├── app.js              # Shell + dashboard
│       ├── quiz.js             # Practice/mock engine
│       ├── syllabus.js / typing.js / focus.js / tracker.js / notes.js / todo.js
│       └── site-config.js      # Site/exam settings
├── data/
│   ├── rajasthan-gk-dates.js    # 479 GK facts, 16 categories
│   └── computer-questions.js   # 166 computer MCQs with explanations
├── favicon.svg
├── robots.txt
└── sitemap.xml
```

## Local mein chalana

Koi build step nahi hai:

```bash
python3 -m http.server 8000
```

Phir browser mein `http://localhost:8000` kholo. (Service worker/PWA ke liye http(s) server zaroori hai, `file://` par offline feature nahi chalega.)

## Exam date update karna

Official exam date announce hone par `assets/js/site-config.js` mein `examDate` ko `YYYY-MM-DD` format mein set karo. Date confirm na ho to `null` hi rakho — purani ya guessed date countdown mein mat dikhao. Students dashboard se apni personal target date bhi set kar sakte hain.

## Content quality

Naya question ya note add karte samay:

- Source verify karo; sirf unambiguous, ek-sahi-jawab wale sawal rakho
- Duplicate check karo
- Explanation likho (Hinglish, aspirant-friendly)
- Topic aur difficulty tag karo
- Practice question ko PYQ mat batao
- Galti mile to use chhupao mat, correction karo

## Roadmap

1. ~~Foundation~~ · 2. ~~Practice engine~~ · 3. ~~Computer subject bank~~ · 4. ~~Mock tests~~ · 5. ~~Study OS tools~~ · 6. ~~PWA/offline~~
7. **Content depth:** har topic ke notes, aur zyada verified MCQs, current-affairs updates
8. **Accounts:** multi-device progress ki zarurat padne par login/backend

## Developer

Designed and maintained by **Vishal Vaishnav**.
