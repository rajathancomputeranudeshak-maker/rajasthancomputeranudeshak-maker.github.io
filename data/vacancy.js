/* Vacancy Lock — paanch bharti, har ek alag. Mix nahi.
   allowed = syllabus subjects; commonTopic = 'both' topic tests jo is bharti
   me dikhenge (sirf common subject, level-lock wale subject apne alag tests se).
   Cross-check sources web/YouTube-channel analysis se liye gaye hain; antim
   nirnay hamare real PYQ ginati se hai. */
window.VACANCIES = {
  suchna: {
    label: 'सूचना सहायक (Informatics Assistant)', pattern: '150 प्रश्न • 100 अंक • 3 घंटे • टाइपिंग 20 WPM qualifying',
    allowed: ['reasoning','numeracy','history','geography','culture','polity','economy','district','science','current','fundamentals','os','office','dbms','programming','networks','web','security','itdev'],
    commonTopic: ['reasoning','numeracy','history','geography','culture','polity','economy','district','science','current','fundamentals','os','office','dbms','programming','networks','web','security','itdev'],
    sections: [
      { title: 'Aptitude व Reasoning', subjects: ['reasoning','numeracy'], topics: ['Series, coding-decoding, analogy','Data Interpretation व Data Sufficiency','Analytical/Logical Reasoning, Mental Ability','Quantitative Aptitude'] },
      { title: 'सामान्य ज्ञान व करेंट अफेयर्स', subjects: ['history','geography','culture','polity','economy','district','science','current','itdev'], topics: ['भारत व विशेषकर राजस्थान GK','राजस्थान इतिहास, भूगोल, कला-संस्कृति, प्रशासन, अर्थव्यवस्था, जिला विशेष','IT के प्रमुख विकास','करेंट अफेयर्स: राजस्थान सबसे ज़्यादा, फिर भारत — विश्व बिल्कुल नहीं'] },
      { title: 'Computer Fundamentals व Office', subjects: ['fundamentals','os','office','dbms'], topics: ['Computer system, input-output devices, scanner','Data representation, number system (decimal/binary/hexadecimal), files','Operating System परिचय','MS Word, Excel, PowerPoint, Access (DBMS software)'] },
      { title: 'Internet, Web व Security', subjects: ['networks','web','security'], topics: ['Internet protocols, LAN/MAN/WAN','Browsers, search, e-mail, messaging','Web publishing, HTML, multimedia, e-commerce','Virus/malware, firewall, backup व restore'] },
      { title: 'Programming Basics', subjects: ['programming'], topics: ['Algorithms व problem-solving','C language परिचय, programming techniques','OOP concepts, IDE व उसके लाभ'] },
      { title: 'टाइपिंग (Qualifying)', subjects: [], topics: ['हिंदी + English, 15-15 मिनट, न्यूनतम 20 WPM — Coach के typing अभ्यास से'] }
    ],
    important: 'PYQ 2023: Computer + Reasoning लगभग 85% — Fundamentals, Programming, Networks सबसे भारी; Rajasthan GK कम लेकिन syllabus में है। Web cross-check भी यही कहता है: number system, networking, security, basic C.',
    sources: [['Prepnity — IA syllabus', 'https://prepnity.com/exam/informatics-assistant'], ['Adda247 — IA syllabus', 'https://www.adda247.com/engineering-jobs/rsmssb-informatics-assistant-syllabus-and-exam-pattern/']]
  },
  anudeshak: {
    label: 'बेसिक कंप्यूटर अनुदेशक', pattern: 'Paper I + II • हर पेपर 100 प्रश्न / 100 अंक / 2 घंटे • −1/3 • हर पेपर 40% न्यूनतम',
    allowed: ['reasoning','numeracy','history','geography','culture','polity','economy','district','science','current','pedagogy','fundamentals','office','programming','dsa','os','networks','security','dbms','sad','web','itdev'],
    commonTopic: ['reasoning','numeracy','history','geography','culture','polity','economy','district','science','current','fundamentals','office','programming','dsa','os','networks','security','dbms','sad','web','itdev'],
    sections: [
      { title: 'Paper I — राजस्थान GK', subjects: ['culture','history','geography','science','economy','polity','district','current'], topics: ['कला-संस्कृति, इतिहास, भूगोल','सामान्य विज्ञान','राजस्थान करेंट अफेयर्स व योजनाएँ'] },
      { title: 'Paper I — General Ability', subjects: ['reasoning','numeracy'], topics: ['Logical/Analytical Reasoning, Decision Making','Mental Ability','Basic Numeracy व Data Interpretation (Class X)'] },
      { title: 'Paper II — Pedagogy व Mental Ability', subjects: ['pedagogy','itdev'], topics: ['शिक्षाशास्त्र (Pedagogy)','Mental Ability + IT के प्रमुख विकास'] },
      { title: 'Paper II — Computer', subjects: ['fundamentals','office','programming','dsa','os','networks','security','dbms','sad','web'], topics: ['Fundamentals, number system, data processing, MS Office/Access','Programming: C, C++, Java, .NET, Python, AI/ML, Blockchain, OOP','DSA: array, linked list, stack, queue, tree, graph, sorting/searching','Computer Organization व OS','Networks, Security, DBMS, SAD','Internet/Web/HTML/XML/Multimedia/E-commerce/IoT'] }
    ],
    important: 'PYQ: Paper I में Reasoning+Numeracy लगभग 44% — सिर्फ GK से Paper I नहीं निकलेगा। Paper II में DBMS, Networks, Pedagogy भारी। Web cross-check (Jagran Josh/Course4All) भी Paper I GK+Ability, Paper II Pedagogy+Computer ही बताता है।',
    sources: [['Jagran Josh — Computer Instructor syllabus', 'https://www.jagranjosh.com/articles/rssb-computer-instructor-syllabus-2026-check-latest-exam-pattern-download-subject-wise-topic-pdf-1800014250-1'], ['SarkariJob — Advt 07/2026 syllabus', 'https://www.sarkarijob.com/rssb-computer-instructor-syllabus/']]
  },
  police: {
    label: 'राजस्थान पुलिस कांस्टेबल', pattern: '150 प्रश्न • 150 अंक • 120 मिनट • Part A 60 / B 45 / C 45 • −0.25 • PET 5 km qualifying',
    allowed: ['reasoning','numeracy','fundamentals','science','current','law','history','geography','culture','polity','economy','district'],
    commonTopic: ['reasoning','numeracy','science','current','history','geography','culture','polity','economy','district'],
    sections: [
      { title: 'Part A — 60 प्रश्न', subjects: ['reasoning','numeracy','fundamentals'], topics: ['Reasoning: analogy, series, coding-decoding, blood relation, direction, classification','मूल गणित: प्रतिशत, अनुपात, औसत, DI','Basic Computer (केवल मूलभूत स्तर): hardware/software, input-output, memory, OS, MS Office, internet/e-mail, cyber basics — advanced programming/DBMS/DSA नहीं'] },
      { title: 'Part B — 45 प्रश्न', subjects: ['science','current','law','polity','economy'], topics: ['सामान्य विज्ञान (भौतिकी, रसायन, जीव विज्ञान — विद्यालय स्तर)','सामान्य ज्ञान व सामाजिक अध्ययन: संविधान, भारत GK','करेंट अफेयर्स: राजस्थान + भारत, योजनाएँ — विश्व बिल्कुल नहीं','महिला/बाल अधिकार व कानून: POCSO, घरेलू हिंसा 2005, दहेज 1961, POSH 2013, बाल विवाह, JJ Act','राजस्थान सरकार की योजनाएँ व संस्थाएँ'] },
      { title: 'Part C — 45 प्रश्न (राजस्थान GK)', subjects: ['history','geography','culture','polity','economy','district'], topics: ['इतिहास: प्राचीन स्थल, राजवंश, 1857, किसान/जनजाति आंदोलन, प्रजामंडल, एकीकरण','भूगोल: अरावली, मरुस्थल, नदियाँ, झीलें, जलवायु, खनिज','कला-संस्कृति: लोक देवता/संत, मेले-त्योहार, लोक नृत्य-संगीत, चित्रकला, बोलियाँ','राजनीति-प्रशासन व अर्थव्यवस्था, जिला विशेष'] }
    ],
    important: 'PYQ विश्लेषण (पहले 7 पेपर, 1,003 PYQ; अब कुल 19 पेपर उपलब्ध): Computer (basic) 19.6%, Reasoning 14.7%, Geography 12.7%, History 12.3%, Polity 10.7%। YouTube/web analysis (Utkarsh आदि channel-आधारित गाइड) भी Part A reasoning+basic computer और Part C Rajasthan GK पर ज़ोर देता है — हमारे PYQ से मेल खाता है। Constable का computer स्तर basic है, Anudeshak वाला advanced नहीं।',
    sources: [['आधिकारिक अधिसूचना 1360 (9 अप्रैल 2025) — राजस्थान पुलिस', 'https://police.rajasthan.gov.in'], ['Jagran Josh — Police Constable syllabus', 'https://www.jagranjosh.com/exams/rajasthan-police-constable/syllabus']]
  },
  patwar: {
    label: 'राजस्थान पटवार', pattern: '150 प्रश्न • 300 अंक • 3 घंटे • प्रति प्रश्न 2 अंक • −1/3',
    allowed: ['science','history','geography','polity','culture','economy','district','current','hindi','english','reasoning','numeracy','fundamentals','office'],
    commonTopic: ['science','history','geography','polity','culture','economy','district','current','reasoning','numeracy'],
    sections: [
      { title: 'खंड 1 — 38 प्रश्न (76 अंक): विज्ञान, भारत GK, करेंट', subjects: ['science','history','polity','geography','economy','current'], topics: ['सामान्य विज्ञान: भौतिक/रासायनिक परिवर्तन, मानव शरीर, भोजन-पोषण, स्वास्थ्य-स्वच्छता, रोग','भारत इतिहास: प्राचीन, मध्यकालीन, 18वीं सदी से आधुनिक, स्वतंत्रता आंदोलन, सामाजिक-धार्मिक सुधार','भारत राजनीति: संविधान की प्रकृति/विशेषताएँ, मौलिक अधिकार व DPSP, राष्ट्रपति/प्रधानमंत्री/संसद/सर्वोच्च न्यायालय, शासन व्यवस्था','भारत भूगोल: भौतिक स्वरूप, पर्यावरण व पारिस्थितिकी परिवर्तन','अर्थव्यवस्था व योजनाएँ','करेंट अफेयर्स: राजस्थान + भारत — विश्व बिल्कुल नहीं'] },
      { title: 'खंड 2 — 30 प्रश्न (60 अंक): राजस्थान GK', subjects: ['geography','history','culture','polity','district'], topics: ['इतिहास: प्रमुख शासक व उपलब्धियाँ, 1857, किसान/जनजाति आंदोलन, प्रजामंडल, एकीकरण','संस्कृति: मेले-त्योहार, लोक संगीत-नृत्य, संत व लोक देवता, साहित्य व बोलियाँ, चित्रकला, हस्तकला, पर्यटन स्थल, प्रसिद्ध व्यक्तित्व','राजनीति-प्रशासन: राज्यपाल, विधानसभा, उच्च न्यायालय, RPSC, जिला व्यवस्था, पंचायती राज, लोकायुक्त, मानवाधिकार व सूचना आयोग','भूगोल: स्थिति-विस्तार, भौतिक प्रदेश, नदियाँ-झीलें, जलवायु, मृदा, खनिज, वन-वन्यजीव','जिला विशेष'] },
      { title: 'खंड 3 — 22 प्रश्न (44 अंक): हिंदी व English', subjects: ['hindi','english'], topics: ['हिंदी: संधि-विच्छेद, उपसर्ग-प्रत्यय, समास-विग्रह, पर्यायवाची-विलोम, शब्द-युग्म, वाक्यांश के लिए एक शब्द, शब्द/वाक्य शुद्धि, मुहावरे-लोकोक्तियाँ','English: unseen passage, common errors, synonym-antonym, idioms, grammar usage'] },
      { title: 'खंड 4 — 45 प्रश्न (90 अंक): Reasoning व गणित', subjects: ['reasoning','numeracy'], topics: ['Reasoning: series, analogy, figure matrix, classification, alphabet test, passage-conclusion, blood relation, coding, direction, seating, input-output, ranking/time sequence, logical order, missing characters','गणित: ऐकिक नियम, औसत, अनुपात, प्रतिशत, साधारण/चक्रवृद्धि ब्याज, लाभ-हानि, क्षेत्रफल-आयतन'] },
      { title: 'खंड 5 — 15 प्रश्न (30 अंक): बेसिक कंप्यूटर', subjects: ['fundamentals','office'], topics: ['Computer features, RAM/ROM, input devices, file system','Operating System, MS Word/Excel/PowerPoint (मूलभूत स्तर)'] }
    ],
    important: 'PYQ 425: Reasoning 16.9% + Maths 11.1% सबसे बड़ा खंड; Hindi 12 + English 10 exact; Computer बिल्कुल basic। Web analysis भी Reasoning+Maths 30% को पहला block कहता है। भूमि अभिलेख/राजस्व आधिकारिक खंड नहीं है — mock/coach से हटाकर अलग पूरक अभ्यास में रखा है।',
    sources: [['Testkart — Patwari syllabus', 'https://testkart.in/exams/rajasthan-patwari/syllabus'], ['ExamSyllabusHub — Patwari', 'https://examsyllabushub.com/rajasthan-patwari-syllabus/']]
  },
  vdo: {
    label: 'राजस्थान VDO (ग्राम विकास अधिकारी)', pattern: 'CET qualifying → 160 प्रश्न • 200 अंक • 3 घंटे • प्रति प्रश्न 1.25 • −1/3',
    allowed: ['hindi','english','numeracy','current','science','geography','economy','panchayat','history','culture','district','polity','fundamentals'],
    commonTopic: ['numeracy','current','science','geography','economy','history','culture','district'],
    sections: [
      { title: 'सामान्य हिंदी — 30 अंक / 24 प्रश्न', subjects: ['hindi'], topics: ['संधि व संधि-विच्छेद, समास व समास-विग्रह, उपसर्ग-प्रत्यय (कृत/तद्धित)','पर्यायवाची, विलोम, शब्द-युग्म, वाक्यांश के लिए एक शब्द','शब्द शुद्धि, वाक्य शुद्धि','मुहावरे, लोकोक्तियाँ, पारिभाषिक शब्दावली'] },
      { title: 'General English — 20 अंक / 16 प्रश्न', subjects: ['english'], topics: ['Grammar (Senior Secondary स्तर): tenses, articles, prepositions, voice, narration, subject-verb agreement, error spotting','Synonym-antonym, vocabulary','Passage आधारित प्रश्न'] },
      { title: 'गणित — 30 अंक / 24 प्रश्न', subjects: ['numeracy'], topics: ['दशमलव-भिन्न, प्रतिशत, अनुपात-समानुपात, औसत','साधारण/चक्रवृद्धि ब्याज, लाभ-हानि, बट्टा, किस्त, साझेदारी','समय-दूरी, वृद्धि-ह्रास','बहुपद, LCM-HCF, दो चर के रैखिक समीकरण','सांख्यिकी: माध्य व माध्य विचलन','ज्यामिति: चतुर्भुज, वृत्त व कोण, परिमाप, रचनाएँ','नोट: VDO में अलग Reasoning खंड नहीं है'] },
      { title: 'सामान्य ज्ञान — 20 अंक / 16 प्रश्न', subjects: ['current','science'], topics: ['करेंट अफेयर्स (10 अंक): राजस्थान + भारत — विश्व बिल्कुल नहीं','सामान्य विज्ञान (10 अंक): दैनिक जीवन का विज्ञान, electronics, telecommunication, satellites'] },
      { title: 'भूगोल व प्राकृतिक संसाधन — 30 अंक / 24 प्रश्न', subjects: ['geography','district'], topics: ['विश्व: प्रमुख प्रदेश, नदियाँ, पर्वत, महासागर','भारत: भौगोलिक प्रदेश, पारिस्थितिकी, प्राकृतिक संसाधन, जनसंख्या, बेरोज़गारी, गरीबी, ऊर्जा व जल समस्या','राजस्थान: स्थिति-विस्तार, भौगोलिक प्रदेश, खनिज-खनन, मृदा, वन, पशुपालन, वन्यजीव, ऊर्जा-जल समस्या, पर्यावरण प्रदूषण व संरक्षण','जिला विशेष'] },
      { title: 'कृषि व आर्थिक विकास (राजस्थान) — 30 अंक / 24 प्रश्न', subjects: ['economy','panchayat','polity'], topics: ['खाद्य व वाणिज्यिक फसलें, कृषि-आधारित उद्योग','नहर व सिंचाई परियोजनाएँ (इंदिरा गांधी नहर सहित), बंजर भूमि विकास','खनिज व लघु उद्योग, निर्यात, जनजातीय अर्थव्यवस्था','पंचायती राज (73वाँ संशोधन), सहकारिता आंदोलन','राज्य कल्याण योजनाएँ व वित्तीय संस्थाएँ'] },
      { title: 'इतिहास व संस्कृति (राजस्थान) — 30 अंक / 24 प्रश्न', subjects: ['history','culture'], topics: ['राजस्थान इतिहास: राजवंश, आंदोलन, एकीकरण','कला-संस्कृति: लोक देवता/संत, मेले-त्योहार, लोक नृत्य-संगीत, चित्रकला, बोलियाँ, साहित्य'] },
      { title: 'बेसिक कंप्यूटर — 10 अंक / 8 प्रश्न', subjects: ['fundamentals'], topics: ['Computer परिचय, memory (RAM/ROM), file storage','Input-output devices, hardware-software','Operating System, MS Word/Excel/PowerPoint (मूलभूत)'] }
    ],
    important: 'PYQ 493: Geography 15%, Maths 14.4%, Hindi 12.8%, Culture 10.5%, English 10.3%। 90/200 अंक राजस्थान भूगोल-अर्थ-इतिहास-संस्कृति से। Web cross-check: VDO में Reasoning खंड नहीं, Panchayati Raj कृषि/अर्थ खंड के अंदर आता है — दोनों बातें lock में लागू हैं।',
    sources: [['Testkart — VDO syllabus', 'https://testkart.in/exams/rajasthan-gram-vikas-adhikari/syllabus'], ['ExamSyllabusHub — VDO', 'https://examsyllabushub.com/rajasthan-vdo-syllabus/']]
  }
};
window.VACANCY_ORDER = ['suchna','anudeshak','police','patwar','vdo'];
/* Test is vacancy me dikhega ya nahi — lock ka ekmatra niyam */
window.vacancyAllowsTest = function (exam, t) {
  var v = window.VACANCIES[exam];
  if (!v || !t) return true;
  if (t.exam === exam) return true;
  if (t.exam === 'gk') return true; /* GK Special hub tests har bharti ke liye */
  if (t.exam === 'both' && t.subject === 'current' && (t.type === 'topic' || t.type === 'mock')) return true; /* CA month + mixed mock har bharti ke liye common */
  if (t.exam === 'both' && t.type === 'topic' && v.commonTopic.indexOf(t.subject) !== -1) return true;
  return false;
};
