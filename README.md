# Anudeshak OS

Rajasthan Basic Computer Instructor aspirants ke liye ek free, Hindi-first study website. Iska goal sirf notes ya quiz dena nahi hai — pura study loop ek jagah chalana hai:

**Syllabus → Seekho → Practice karo → Mock do → Galti samjho → Revision karo → Progress dekho**

> Ye ek independent study project hai. Ye Rajasthan Staff Selection Board (RSSB) se affiliated nahi hai. Exam dates, pattern aur syllabus ke liye hamesha official notification ko final maano.

## Abhi kya available hai

- Dashboard with XP, level aur study stats
- Paper I aur Paper II syllabus map with progress tracking
- Rajasthan GK quiz: 479 facts, 16 categories, timer, bookmark, palette, review aur resume
- Typing practice
- Study tracker heatmap
- Focus/Pomodoro mode
- Smart notes
- Daily to-do targets
- Dark/light theme
- Apni target exam date set karne ka option

Progress abhi browser ke `localStorage` mein save hota hai, isliye dusre device/browser par automatically sync nahi hota.

## Project structure

```text
.
├── index.html                  # Dashboard
├── syllabus.html               # Paper I + Paper II syllabus map
├── quiz.html                   # Rajasthan GK exam interface
├── typing.html                 # Typing practice
├── tracker.html                # Study consistency heatmap
├── focus.html                  # Pomodoro focus mode
├── notes.html                  # Browser-based smart notes
├── todo.html                   # Daily targets
├── assets/
│   ├── css/main.css            # Shared design system
│   └── js/
│       ├── layout.js           # Shared sidebar + developer modal
│       ├── site-config.js      # Site/exam settings
│       └── app.js              # Theme, XP, dashboard, countdown
├── data/
│   └── rajasthan-gk-dates.js   # Quiz facts, quiz logic se alag
├── favicon.svg
├── robots.txt
└── sitemap.xml
```

## Local mein chalana

Koi build step nahi hai. Repository folder mein ye command chalao:

```bash
python3 -m http.server 8000
```

Phir browser mein `http://localhost:8000` kholo.

## Exam date update karna

Official exam date announce hone par `assets/js/site-config.js` mein `examDate` ko `YYYY-MM-DD` format mein set karo. Date confirm na ho to use `null` hi rakho — purani ya guessed date countdown mein mat dikhao.

Students dashboard se apni personal target date bhi set kar sakte hain.

## Roadmap

1. **Foundation:** shared layout, structured data, SEO, accessibility, syllabus map
2. **Practice engine:** topic-wise quiz, explanations, wrong-question revision
3. **Computer subject:** Fundamentals, MS Office, Programming, DSA, OS, DBMS, Networking
4. **Mock tests:** Paper I/Paper II full mocks, negative marking, weak-topic analysis
5. **Study OS:** real streak, revision planner, Hindi/English typing, progress backup
6. **PWA:** offline support aur installable app experience
7. **Accounts:** multi-device progress ki zarurat padne par login/backend

## Content quality

Naya question ya note add karte samay:

- Source verify karo
- Duplicate check karo
- Explanation likho
- Topic aur difficulty tag karo
- Purani current-affairs jaankari ko date ke saath rakho
- Galti mile to use chhupao mat, correction karo

## Developer

Designed and maintained by **Vishal Vaishnav**.
