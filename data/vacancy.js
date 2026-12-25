/* Vacancy Lock — har bharti alag, level mix nahi. 25 Dec 2026: Vishal ke aadesh par CET dono + LDC + SI + Pashu Parichar + REET + RAS Pre + Chaturth Shreni + 2nd Grade + Lab Assistant + Jail Prahari + School Lecturer + Van Rakshak + Vanpal + Agri Supervisor + Mahila Supervisor + Junior Accountant (Paper-I) + EO/RO library ke asal paper se jude (kul 23 bharti).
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
    important: 'PYQ 2023: Computer + Reasoning 108/133 (81%) — Fundamentals, Programming, Networks सबसे भारी; Rajasthan GK कम लेकिन syllabus में है। Web cross-check भी यही कहता है: number system, networking, security, basic C.',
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
    important: 'PYQ: Paper I में Reasoning+Numeracy 85/185 (46%) — सिर्फ GK से Paper I नहीं निकलेगा। Paper II में DBMS, Networks, Pedagogy भारी। Web cross-check (Jagran Josh/Course4All) भी Paper I GK+Ability, Paper II Pedagogy+Computer ही बताता है।',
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
    important: 'PYQ विश्लेषण (19 पेपर, 2,402 PYQ): Computer (basic) 17.8%, Reasoning 15.7%, Geography 15.2%, History 12.9%, Culture 11.1%, Polity 8.3%। YouTube/web analysis (Utkarsh आदि channel-आधारित गाइड) भी Part A reasoning+basic computer और Part C Rajasthan GK पर ज़ोर देता है — हमारे PYQ से मेल खाता है। Constable का computer स्तर basic है, Anudeshak वाला advanced नहीं।',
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
    important: 'PYQ 423: Reasoning 16.8% + Maths 11.1% सबसे बड़ा खंड; Hindi 12 + English 10 exact; Computer बिल्कुल basic। Web analysis भी Reasoning+Maths 30% को पहला block कहता है। भूमि अभिलेख/राजस्व आधिकारिक खंड नहीं है — mock/coach से हटाकर अलग पूरक अभ्यास में रखा है।',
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
    important: 'पहले पेपरों के PYQ 478 पर विश्लेषण: Geography 15.3%, Maths 14.6%, Hindi 12.6%, Culture 10.7%, English 10.5%। 90/200 अंक राजस्थान भूगोल-अर्थ-इतिहास-संस्कृति से। Web cross-check: VDO में Reasoning खंड नहीं, Panchayati Raj कृषि/अर्थ खंड के अंदर आता है — दोनों बातें lock में लागू हैं।',
    sources: [['Testkart — VDO syllabus', 'https://testkart.in/exams/rajasthan-gram-vikas-adhikari/syllabus'], ['ExamSyllabusHub — VDO', 'https://examsyllabushub.com/rajasthan-vdo-syllabus/']]
  }  ,
  cetgrad: {
    label: 'CET स्नातक स्तर (Graduation Level)', pattern: '150 प्रश्न • 300 अंक • 3 घंटे • गलत पर −2/3 • विकल्प E = 0',
    allowed: ['history','culture','geography','polity','economy','science','reasoning','numeracy','hindi','english','fundamentals','current','district','india-gk','office'],
    commonTopic: ['history','culture','geography','polity','economy','science','reasoning','numeracy','fundamentals','current','district','india-gk','office'],
    sections: [
      { title: 'भारत व राजस्थान का इतिहास', subjects: ['history'], topics: ['राष्ट्रीय आंदोलन, 1857 में राजस्थान, प्रजामंडल, एकीकरण','सामाजिक-धार्मिक सुधार आंदोलन, स्वतंत्रता संग्राम के प्रमुख चरण'] },
      { title: 'राजस्थान कला, संस्कृति व विरासत', subjects: ['culture','district'], topics: ['कालिबंगा, आहड़, गणेश्वर, बैराठ सभ्यताएँ','दुर्ग, महल, चित्रकला, हस्तशिल्प, लोक देवता/संत, मेले-त्योहार','राजस्थानी साहित्य, बोलियाँ, जिला विशेष'] },
      { title: 'भूगोल — भारत व राजस्थान', subjects: ['geography'], topics: ['भारत: पर्वत, पठार, नदियाँ, जलवायु, मृदा','राजस्थान: भौतिक प्रदेश, नदियाँ-झीलें, खनिज, कृषि, जनजातियाँ, पर्यटन'] },
      { title: 'राजनीति व अर्थव्यवस्था', subjects: ['polity','economy','india-gk'], topics: ['भारतीय राजनीतिक व्यवस्था, राजस्थान प्रशासन, पंचायती राज','राजस्थान अर्थव्यवस्था: कृषि, सिंचाई परियोजनाएँ, उद्योग, योजनाएँ, सहकारिता'] },
      { title: 'विज्ञान व तकनीक', subjects: ['science'], topics: ['भौतिक-रासायनिक परिवर्तन, पोषण-स्वास्थ्य, पर्यावरण','ICT, रक्षा व अंतरिक्ष तकनीक, कृषि-पशुपालन'] },
      { title: 'तर्कशक्ति व गणित', subjects: ['reasoning','numeracy'], topics: ['श्रृंखला, कोडिंग, रक्त संबंध, दिशा, बैठक व्यवस्था','प्रतिशत, ब्याज, अनुपात, औसत, समय-कार्य, क्षेत्रमिति'] },
      { title: 'सामान्य हिंदी व English', subjects: ['hindi','english'], topics: ['हिंदी व्याकरण: संधि, समास, उपसर्ग-प्रत्यय, शब्द-शुद्धि','English grammar, vocabulary, translation, comprehension'] },
      { title: 'कंप्यूटर ज्ञान व करेंट अफेयर्स', subjects: ['fundamentals','office','current'], topics: ['Computer basics, hardware-software, OS, MS Office','करेंट अफेयर्स: राजस्थान सबसे ज़्यादा, फिर भारत — विश्व बिल्कुल नहीं'] }
    ],
    important: 'असली PYQ 1,049 (8 पेपर): भूगोल 17.4%, अर्थव्यवस्था 11.2%, इतिहास 10.8%, संस्कृति 10.4%, हिंदी 9.3% — राजस्थान GK ही सबसे बड़ा खंड है। RSSB खंड-वार प्रश्न-संख्या नहीं देता; भार हमारे पेपरों से गिना है।',
    sources: [['Testkart — CET Graduation syllabus', 'https://testkart.in/exams/rajasthan-cet-graduates/syllabus'], ['RSSB आधिकारिक वेबसाइट', 'https://rssb.rajasthan.gov.in']]
  },
  cetsr: {
    label: 'CET वरिष्ठ माध्यमिक स्तर (12वीं)', pattern: '150 प्रश्न • 300 अंक • 3 घंटे • गलत पर −2/3 • विकल्प E = 0',
    allowed: ['science','numeracy','reasoning','hindi','english','geography','culture','history','polity','economy','fundamentals','current','district','india-gk','office','panchayat'],
    commonTopic: ['science','numeracy','reasoning','geography','culture','history','polity','economy','fundamentals','current','district','india-gk','office'],
    sections: [
      { title: 'रोज़मर्रा विज्ञान (10वीं स्तर)', subjects: ['science'], topics: ['भौतिकी: गति, बल, ऊर्जा, प्रकाश, विद्युत','रसायन: अम्ल-क्षार, धातु, कार्बन यौगिक','जीव विज्ञान: कोशिका, मानव तंत्र, रोग, पर्यावरण'] },
      { title: 'मानसिक योग्यता व गणित', subjects: ['reasoning','numeracy'], topics: ['श्रृंखला, कोडिंग-डिकोडिंग, रक्त संबंध, घड़ी-कैलेंडर','प्रतिशत, लाभ-हानि, ब्याज, अनुपात, समय-दूरी, क्षेत्रमिति, DI'] },
      { title: 'राजस्थान GK — इतिहास, संस्कृति, भूगोल', subjects: ['history','culture','geography','district'], topics: ['राजस्थान इतिहास, कला-संस्कृति, लोक देवता, मेले-त्योहार','राजस्थान भूगोल: प्रदेश, नदियाँ, खनिज, कृषि, जिला विशेष'] },
      { title: 'राजनीति, अर्थव्यवस्था व करेंट अफेयर्स', subjects: ['polity','economy','current','india-gk','panchayat'], topics: ['भारतीय संविधान, पंचायती राज, राजस्थान प्रशासन','योजनाएँ, बजट, आर्थिक समीक्षा, राजस्थान + भारत CA'] },
      { title: 'सामान्य हिंदी व English', subjects: ['hindi','english'], topics: ['हिंदी व्याकरण व शब्द-ज्ञान','English: tenses, voice, narration, articles, translation'] },
      { title: 'कंप्यूटर ज्ञान', subjects: ['fundamentals','office'], topics: ['Computer संगठन, RAM/ROM, input-output, file system','OS, MS Word/Excel/PowerPoint मूलभूत'] }
    ],
    important: 'असली PYQ 1,489 (12 पेपर): विज्ञान 18.4% सबसे बड़ा, गणित 11.9%, हिंदी 11.6%, भूगोल 10.7%, English 9.3% — 10वीं स्तर की विज्ञान + गणित ही खेल है। RSSB खंड-वार संख्या नहीं देता; भार हमारे पेपरों से गिना है।',
    sources: [['RSSB आधिकारिक वेबसाइट', 'https://rssb.rajasthan.gov.in']]
  }
  ,
  ldc: {
    label: 'LDC / कनिष्ठ सहायक (Clerk Grade-II)', pattern: 'Paper I + II • हर पेपर 150 प्रश्न / 100 अंक / 3 घंटे • गलत पर −1/3 • फिर Hindi+English टाइपिंग',
    allowed: ['history','culture','geography','economy','science','numeracy','hindi','english','current','district','india-gk','polity'],
    commonTopic: ['history','culture','geography','economy','science','numeracy','current','district','india-gk','polity'],
    sections: [
      { title: 'Paper I — सामान्य ज्ञान (राजस्थान + भारत)', subjects: ['geography','history','culture','economy','district','india-gk','current'], topics: ['राजस्थान भूगोल: प्रदेश, जलवायु, मृदा, खनिज, वन, जल संसाधन, जनसंख्या, जनजातियाँ','राजस्थान इतिहास व कला-संस्कृति: लोक देवता/संत, मेले-त्योहार, बोलियाँ, साहित्य','कृषि, सिंचाई परियोजनाएँ, उद्योग, योजनाएँ, पंचायती राज','करेंट अफेयर्स: राजस्थान सबसे ज़्यादा, फिर भारत — विश्व बिल्कुल नहीं'] },
      { title: 'Paper I — रोज़मर्रा विज्ञान', subjects: ['science'], topics: ['भौतिक व रासायनिक परिवर्तन, धातु-अधातु, कार्बन यौगिक','प्रकाश, विद्युत, अंतरिक्ष व IT','आनुवंशिकी, पर्यावरण, मानव शरीर, स्वास्थ्य व रोग'] },
      { title: 'Paper I — गणित (माध्यमिक स्तर)', subjects: ['numeracy'], topics: ['वैदिक गणित, वर्ग-वर्गमूल, बीजगणित','प्रतिशत, अनुपात, ब्याज, लाभ-हानि','ज्यामिति, क्षेत्रमिति, त्रिकोणमिति, सांख्यिकी'] },
      { title: 'Paper II — सामान्य हिंदी (75 प्रश्न)', subjects: ['hindi'], topics: ['संधि, समास, उपसर्ग-प्रत्यय, पर्यायवाची-विलोम, शब्द-युग्म','शब्द/वाक्य शुद्धि, मुहावरे-लोकोक्तियाँ, एक शब्द','पारिभाषिक शब्दावली, कार्यालयी पत्र, अनुवाद'] },
      { title: 'Paper II — General English (75 प्रश्न)', subjects: ['english'], topics: ['Tenses, voice, narration, articles, prepositions','Synonym-antonym, idioms, one-word substitution','Translation व comprehension'] },
      { title: 'Phase II — टाइपिंग (कंप्यूटर पर)', subjects: [], topics: ['हिंदी गति + दक्षता, English गति + दक्षता — हर भाग 25 अंक / 10 मिनट','हर पेपर में न्यूनतम 40% (Phase I) ज़रूरी है'] }
    ],
    important: 'असली PYQ 757 (6 पेपर): हिंदी 24.6% + English 23.0% — Paper II ही आधी लड़ाई है; विज्ञान 12.9%, गणित 11.9%, भूगोल 8.1%। विकल्प E = प्रश्न नहीं किया, खाली छोड़ने पर भी −1/3 लगता है।',
    sources: [['RSSB आधिकारिक वेबसाइट', 'https://rssb.rajasthan.gov.in']]
  },
  si: {
    label: 'राजस्थान पुलिस SI / प्लाटून कमांडर', pattern: 'Paper I हिंदी + Paper II GK & GS • हर पेपर 100 प्रश्न / 200 अंक / 2 घंटे • गलत पर −2/3 • फिर PET + साक्षात्कार',
    allowed: ['hindi','history','culture','geography','polity','economy','science','reasoning','numeracy','current','law','district'],
    commonTopic: ['history','culture','geography','polity','economy','science','reasoning','numeracy','current','district'],
    sections: [
      { title: 'Paper I — सामान्य हिंदी (100 प्रश्न / 200 अंक)', subjects: ['hindi'], topics: ['संधि, समास, उपसर्ग-प्रत्यय, शब्द-रचना','संज्ञा, सर्वनाम, विशेषण, क्रिया, अव्यय','पर्यायवाची, विलोम, शब्द-युग्म, एक शब्द, मुहावरे-लोकोक्तियाँ','वाक्य शुद्धि, विराम चिह्न, कार्यालयी हिंदी व अनुवाद'] },
      { title: 'Paper II — राजस्थान इतिहास, कला-संस्कृति, भूगोल', subjects: ['history','culture','geography','district'], topics: ['राजस्थान इतिहास, स्वतंत्रता आंदोलन, एकीकरण','कला, साहित्य, लोक संस्कृति, विरासत','भारत व विश्व भूगोल, राजस्थान भूगोल, जिला विशेष'] },
      { title: 'Paper II — राजनीति, प्रशासन व कानून', subjects: ['polity','law'], topics: ['भारतीय संविधान, शासन व्यवस्था, नए आपराधिक कानून','राजस्थान राजनीतिक-प्रशासनिक व्यवस्था'] },
      { title: 'Paper II — अर्थव्यवस्था व करेंट अफेयर्स', subjects: ['economy','current'], topics: ['आर्थिक अवधारणाएँ, राजस्थान अर्थव्यवस्था व योजनाएँ','करेंट अफेयर्स: राजस्थान सबसे ज़्यादा, फिर भारत — विश्व बिल्कुल नहीं'] },
      { title: 'Paper II — विज्ञान, तर्क व गणित', subjects: ['science','reasoning','numeracy'], topics: ['सामान्य विज्ञान व तकनीक','तर्कशक्ति व मानसिक योग्यता, मूल गणित'] },
      { title: 'PET व साक्षात्कार', subjects: [], topics: ['शारीरिक दक्षता परीक्षा (qualifying/अंक-आधारित, अधिसूचना अनुसार)','हर पेपर में न्यूनतम 36% और कुल 40% ज़रूरी है'] }
    ],
    important: 'पहले 11 पेपर के असली PYQ 873 पर विश्लेषण: हिंदी अकेले 51.1% — Paper I ही आधा खेल है; राजनीति 9.9%, भूगोल 9.7%, विज्ञान 6.6%। हर प्रश्न 2 अंक का है, गलत पर −2/3 — तुक्का महँगा पड़ता है।',
    sources: [['RPSC आधिकारिक वेबसाइट', 'https://rpsc.rajasthan.gov.in']]
  },
  pashu: {
    label: 'पशु परिचर (Animal Attendant)', pattern: 'एक पेपर • 150 प्रश्न • 150 अंक • 3 घंटे • गलत पर −0.25 • न्यूनतम 40%',
    allowed: ['geography','history','culture','science','numeracy','current','district','polity','economy','india-gk'],
    commonTopic: ['geography','history','culture','science','numeracy','current','district','polity','economy','india-gk'],
    sections: [
      { title: 'राजस्थान भूगोल', subjects: ['geography','district'], topics: ['स्थिति-विस्तार, भौतिक प्रदेश, मृदा, वनस्पति व वन संरक्षण','जलवायु, जल संसाधन, नदियाँ-झीलें, सिंचाई परियोजनाएँ','जनसंख्या, परिवहन, जिला विशेष'] },
      { title: 'राजस्थान इतिहास, कला-संस्कृति', subjects: ['history','culture'], topics: ['प्रमुख घटनाएँ, स्वतंत्रता आंदोलन, एकीकरण, प्रसिद्ध व्यक्तित्व','लोक संस्कृति, वेशभूषा, वाद्य, लोक देवता, बोलियाँ, मेले-त्योहार','आभूषण, हस्तकला, स्थापत्य, संगीत-नृत्य-नाटक, पर्यटन स्थल'] },
      { title: 'सामान्य विज्ञान व पशुपालन', subjects: ['science'], topics: ['भौतिक-रासायनिक परिवर्तन, धातु-अधातु, प्रकाश के नियम','आनुवंशिकी की मूल शब्दावली, मानव शरीर, रोग','पशुपालन: प्रजनन, पाचन, श्वसन, प्रमुख रोग, पशु उत्पादों का पोषण-मूल्य','मुर्गीपालन, पशु कृषि, वन्यजीव व वन्यजीव संसाधन'] },
      { title: 'गणित (माध्यमिक स्तर)', subjects: ['numeracy'], topics: ['LCM-HCF, औसत, लाभ-हानि, प्रतिशत','साधारण व चक्रवृद्धि ब्याज, अनुपात-समानुपात'] },
      { title: 'करेंट अफेयर्स', subjects: ['current','polity','economy','india-gk'], topics: ['प्रमुख समसामयिक घटनाएँ: राजस्थान सबसे ज़्यादा, फिर भारत — विश्व बिल्कुल नहीं','योजनाएँ व संस्थाएँ'] }
    ],
    important: 'असली PYQ 789 (6 पेपर): विज्ञान+पशुपालन 32.7% सबसे बड़ा, भूगोल 22.0%, गणित 18.8%, संस्कृति 17.7%। RSSB खंड-वार प्रश्न-संख्या नहीं देता; भार हमारे पेपरों से गिना है। विकल्प E = प्रश्न नहीं किया।',
    sources: [['RSSB आधिकारिक वेबसाइट', 'https://rssb.rajasthan.gov.in']]
  }

  ,
  reet: {
    label: 'REET / तृतीय श्रेणी अध्यापक (Level-1 व 2)', pattern: 'REET Mains: 150 प्रश्न • 300 अंक • 2.5 घंटे • गलत पर प्रश्न के अंक का −1/3 • विकल्प E = 0 | पात्रता (REET): 150 प्रश्न • 150 अंक • 2.5 घंटे',
    allowed: ['pedagogy','history','geography','culture','polity','economy','district','science','numeracy','hindi','english','sanskrit','fundamentals','current','india-gk','law','panchayat'],
    commonTopic: ['history','geography','culture','polity','economy','district','science','numeracy','fundamentals','current','india-gk','sanskrit'],
    sections: [
      { title: 'REET Mains — राजस्थान भूगोल, इतिहास व संस्कृति (common खंड)', subjects: ['geography','history','culture','district'], topics: ['राजस्थान भूगोल: प्रदेश, नदियाँ, जलवायु, मृदा, खनिज, कृषि, जनसंख्या','राजस्थान इतिहास: राजवंश, 1857, किसान/जनजाति आंदोलन, प्रजामंडल, एकीकरण','कला-संस्कृति: लोक देवता/संत, मेले-त्योहार, लोक नृत्य-संगीत, चित्रकला, बोलियाँ, साहित्य','जिला विशेष'] },
      { title: 'REET Mains — राजस्थान सामान्य ज्ञान व शिक्षा परिदृश्य', subjects: ['polity','economy','law','panchayat','india-gk','current'], topics: ['राजस्थान प्रशासन, पंचायती राज, योजनाएँ','शिक्षा से जुड़े कानून व नीतियाँ: RTE Act, शिक्षा नीति, विद्यालय प्रबंधन','करेंट अफेयर्स: राजस्थान सबसे ज़्यादा, फिर भारत — विश्व बिल्कुल नहीं'] },
      { title: 'शैक्षिक मनोविज्ञान, नीतियाँ व शिक्षाशास्त्र (Pedagogy)', subjects: ['pedagogy','fundamentals'], topics: ['बाल विकास व अधिगम सिद्धांत, शिक्षण विधियाँ','मूल्यांकन, समावेशी शिक्षा, ICT व शैक्षिक तकनीक'] },
      { title: 'Level-1 विषय ज्ञान (कक्षा 1–5)', subjects: ['hindi','english','numeracy','science'], topics: ['हिंदी व English भाषा-शिक्षण','गणित व पर्यावरण अध्ययन, उनकी शिक्षण विधियाँ सहित'] },
      { title: 'Level-2 विषय ज्ञान (कक्षा 6–8, चुना विषय)', subjects: ['science','numeracy','hindi','english','sanskrit'], topics: ['विज्ञान-गणित / सामाजिक विज्ञान / हिंदी / English / संस्कृत / उर्दू / पंजाबी / सिंधी — अपने विषय का पेपर ही करो, विषय आपस में नहीं मिलाए गए हैं','हर विषय के असली पेपर नीचे PYQ सूची में अलग-अलग हैं'] },
      { title: 'REET पात्रता परीक्षा (eligibility)', subjects: ['pedagogy','hindi','english','numeracy','science'], topics: ['Level-1: बाल विकास 30 + भाषा-I 30 + भाषा-II 30 + गणित 30 + पर्यावरण 30','Level-2: बाल विकास 30 + भाषा-I 30 + भाषा-II 30 + विषय 60','पात्रता पास करना Mains (भर्ती) के लिए ज़रूरी है'] }
    ],
    important: 'असली PYQ 1,585 (18 पेपर: Mains 16 + पात्रता 2): शिक्षाशास्त्र 21.2% सबसे बड़ा, संस्कृति 15.5%, भूगोल 14.3%, इतिहास 9.5%, हिंदी 9.5%। Mains में हर प्रश्न 2 अंक का है और गलत पर −1/3 कटता है — तुक्का महँगा है। Level-1, Level-2 और हर विषय के पेपर अलग-अलग रखे हैं, level mix नहीं है।',
    sources: [['RSSB आधिकारिक वेबसाइट', 'https://rssb.rajasthan.gov.in'], ['माध्यमिक शिक्षा बोर्ड, राजस्थान (पात्रता)', 'https://rajeduboard.rajasthan.gov.in']]
  },
  ras: {
    label: 'RAS प्रारम्भिक (RPSC)', pattern: 'एक पेपर (सामान्य ज्ञान व सामान्य विज्ञान) • 150 प्रश्न • 200 अंक • 3 घंटे • गलत पर प्रश्न के अंक का −1/3 • पाँचवाँ विकल्प = प्रश्न नहीं किया',
    allowed: ['history','culture','geography','polity','economy','science','reasoning','numeracy','current','district','india-gk','law','fundamentals'],
    commonTopic: ['history','culture','geography','polity','economy','science','reasoning','numeracy','current','district','india-gk','fundamentals'],
    sections: [
      { title: 'इतिहास — भारत व राजस्थान', subjects: ['history','culture','district'], topics: ['प्राचीन से आधुनिक भारत, राष्ट्रीय आंदोलन','राजस्थान इतिहास, कला-संस्कृति, साहित्य, विरासत, जिला विशेष'] },
      { title: 'भूगोल — विश्व, भारत व राजस्थान', subjects: ['geography'], topics: ['भौतिक भूगोल, जलवायु, पर्यावरण','भारत व राजस्थान: प्रदेश, नदियाँ, कृषि, खनिज, जनसंख्या'] },
      { title: 'राजनीति व प्रशासन', subjects: ['polity','law','india-gk'], topics: ['भारतीय संविधान, शासन व्यवस्था, न्यायपालिका','राजस्थान राजनीतिक-प्रशासनिक व्यवस्था, पंचायती राज'] },
      { title: 'अर्थव्यवस्था', subjects: ['economy','current'], topics: ['भारतीय व राजस्थान अर्थव्यवस्था, बजट, योजनाएँ','आर्थिक समीक्षा व करेंट अफेयर्स: राजस्थान सबसे ज़्यादा, फिर भारत — विश्व बिल्कुल नहीं'] },
      { title: 'सामान्य विज्ञान व तकनीक', subjects: ['science','fundamentals'], topics: ['भौतिकी, रसायन, जीव विज्ञान (स्नातक स्तर की सामान्य समझ)','अंतरिक्ष, रक्षा, ICT व नई तकनीक'] },
      { title: 'तर्कशक्ति, गणित व आँकड़े', subjects: ['reasoning','numeracy'], topics: ['तार्किक तर्क, विश्लेषणात्मक क्षमता','मूल गणित व Data Interpretation'] }
    ],
    important: 'पहले 11 पेपर (2008–2024) के असली PYQ 1,001 पर विश्लेषण: भूगोल 19.8% सबसे बड़ा, इतिहास 17.1%, विज्ञान 16.1%, राजनीति 15.5%, संस्कृति 8.6%। प्रारम्भिक सिर्फ़ screening है — अंक merit में नहीं जुड़ते, पर कट-ऑफ यही तय करता है। खाली छोड़ने पर भी −1/3 लगता है, इसलिए पाँचवाँ विकल्प भरना ज़रूरी है।',
    sources: [['RPSC आधिकारिक वेबसाइट', 'https://rpsc.rajasthan.gov.in']]
  }

  ,
  chaturth: {
    label: 'चतुर्थ श्रेणी कर्मचारी (Class IV)', pattern: 'एक पेपर • 120 प्रश्न • 200 अंक • 2 घंटे • माध्यमिक (10वीं) स्तर • गलत पर प्रश्न के अंक का −1/3 • विकल्प E = 0',
    allowed: ['hindi','english','geography','history','culture','district','polity','science','current','fundamentals','numeracy'],
    commonTopic: ['geography','history','culture','district','polity','science','current','fundamentals','numeracy'],
    sections: [
      { title: 'सामान्य हिंदी — 20 प्रश्न', subjects: ['hindi'], topics: ['संधि, समास, उपसर्ग-प्रत्यय, पर्यायवाची-विलोम','शब्द/वाक्य शुद्धि, मुहावरे-लोकोक्तियाँ, एक शब्द'] },
      { title: 'General English — 15 प्रश्न', subjects: ['english'], topics: ['Grammar: tenses, articles, prepositions, voice','Vocabulary, synonym-antonym, translation'] },
      { title: 'सामान्य ज्ञान — राजस्थान भूगोल (20 प्रश्न)', subjects: ['geography','district'], topics: ['स्थिति-विस्तार, भौतिक प्रदेश, नदियाँ-झीलें, जलवायु, मृदा','खनिज, वन-वन्यजीव, जनसंख्या, जिला विशेष'] },
      { title: 'सामान्य ज्ञान — इतिहास, कला-संस्कृति (20 प्रश्न)', subjects: ['history','culture'], topics: ['राजस्थान इतिहास: राजवंश, 1857, आंदोलन, एकीकरण','लोक देवता/संत, मेले-त्योहार, लोक नृत्य-संगीत, चित्रकला, बोलियाँ, साहित्य'] },
      { title: 'संविधान व राजस्थान प्रशासन (10 प्रश्न)', subjects: ['polity'], topics: ['भारतीय संविधान की मूल बातें, मौलिक अधिकार','राज्यपाल, विधानसभा, पंचायती राज, जिला प्रशासन'] },
      { title: 'सामान्य विज्ञान (5 प्रश्न) व बेसिक कंप्यूटर (5 प्रश्न)', subjects: ['science','fundamentals'], topics: ['रोज़मर्रा विज्ञान: भौतिक-रासायनिक परिवर्तन, मानव शरीर, स्वास्थ्य','Computer परिचय, RAM/ROM, input-output, MS Office मूलभूत'] },
      { title: 'करेंट अफेयर्स — 10 प्रश्न', subjects: ['current'], topics: ['करेंट अफेयर्स: राजस्थान सबसे ज़्यादा, फिर भारत — विश्व बिल्कुल नहीं','योजनाएँ व संस्थाएँ'] },
      { title: 'गणित — 15 प्रश्न (माध्यमिक स्तर)', subjects: ['numeracy'], topics: ['प्रतिशत, अनुपात, औसत, लाभ-हानि, ब्याज','LCM-HCF, क्षेत्रफल-आयतन, समय-दूरी'] }
    ],
    important: 'असली PYQ 637 (6 पेपर, सितंबर 2025): हिंदी 18.4% सबसे बड़ा, भूगोल 17.1%, संस्कृति 14.1%, गणित 13.2%, English 13.2%। यह राजस्थान की सबसे बड़ी भर्ती है — पिछले चक्र में 24.71 लाख आवेदन आए थे। 10% से ज़्यादा प्रश्न खाली छोड़ने पर अयोग्य हो जाते हैं, इसलिए विकल्प E भरना ज़रूरी है। हिंदी/English के अलग टॉपिक टेस्ट नहीं हैं — वे मॉक/PYQ में मिलेंगे, दूसरी भर्ती का level mix नहीं किया गया है।',
    sources: [['RSSB आधिकारिक वेबसाइट', 'https://rssb.rajasthan.gov.in']]
  }
  ,
  grade2: {
    label: 'वरिष्ठ अध्यापक / 2nd Grade (Paper-I GK)', pattern: 'Paper-I GK: 100 प्रश्न • 200 अंक • 2 घंटे • गलत पर प्रश्न के अंक का −1/3 • विकल्प E = 0 | Paper-II विषय-पेपर: 150 प्रश्न • 300 अंक • 2.5 घंटे (विषय-पेपर यहाँ नहीं है)',
    allowed: ['history','geography','culture','district','polity','economy','pedagogy','current','india-gk','panchayat','fundamentals'],
    commonTopic: ['history','geography','culture','district','polity','economy','current','india-gk'],
    sections: [
      { title: 'Paper-I — राजस्थान भूगोल, इतिहास व संस्कृति (40 प्रश्न)', subjects: ['geography','history','culture','district'], topics: ['राजस्थान भूगोल: प्रदेश, नदियाँ, जलवायु, मृदा, खनिज, कृषि, जनसंख्या','राजस्थान इतिहास: राजवंश, 1857, आंदोलन, प्रजामंडल, एकीकरण','कला-संस्कृति: लोक देवता/संत, मेले-त्योहार, लोक नृत्य-संगीत, चित्रकला, बोलियाँ, साहित्य'] },
      { title: 'Paper-I — राजस्थान करेंट अफेयर्स (10 प्रश्न)', subjects: ['current'], topics: ['करेंट अफेयर्स: राजस्थान सबसे ज़्यादा, फिर भारत — विश्व बिल्कुल नहीं','योजनाएँ व संस्थाएँ'] },
      { title: 'Paper-I — भारत व विश्व सामान्य ज्ञान (30 प्रश्न)', subjects: ['polity','economy','india-gk','panchayat','fundamentals'], topics: ['भारतीय संविधान, शासन व्यवस्था, पंचायती राज','भारत इतिहास-भूगोल, अर्थव्यवस्था की मूल बातें','कंप्यूटर व ICT की सामान्य समझ'] },
      { title: 'Paper-I — शैक्षिक मनोविज्ञान (20 प्रश्न)', subjects: ['pedagogy'], topics: ['बाल विकास व अधिगम सिद्धांत, शिक्षण विधियाँ','मूल्यांकन, समावेशी शिक्षा, कक्षा प्रबंधन'] },
      { title: 'Paper-II — विषय-पेपर (यहाँ नहीं है)', subjects: [], topics: ['Paper-II आपके चुने विषय का होता है (150 प्रश्न / 300 अंक) — उसके असली पेपर इस वेबसाइट पर अभी नहीं हैं, इसलिए यहाँ सिर्फ़ Paper-I GK की तैयारी है। विषय-पेपर का झूठा दावा नहीं किया गया है।','हर पेपर में न्यूनतम 40% ज़रूरी है'] }
    ],
    important: 'पहले 10 Paper-I पेपर (Group A–D) के असली PYQ 794 पर विश्लेषण: शिक्षाशास्त्र 22.4% सबसे बड़ा, राजनीति 21.9%, भूगोल 17.9%, इतिहास 15.6%, संस्कृति 11.5%। सारे प्रश्न पहले से 2 बार आ चुके हैं, इसलिए repeat max-2 तोड़े बिना मॉक नहीं बना — PYQ पेपर ही असली अभ्यास हैं। 10% से ज़्यादा खाली छोड़ने पर अयोग्य, विकल्प E भरना ज़रूरी है।',
    sources: [['RPSC आधिकारिक वेबसाइट', 'https://rpsc.rajasthan.gov.in']]
  },
  lab: {
    label: 'प्रयोगशाला सहायक (Lab Assistant)', pattern: 'Science: Paper-I GK 100 प्रश्न/200 अंक/2 घंटे + Paper-II विज्ञान 100/200/2 घंटे | Geography: एक पेपर 300 प्रश्न/300 अंक/3 घंटे • गलत पर प्रश्न के अंक का −1/3 • विकल्प E = 0',
    allowed: ['science','geography','history','culture','district','polity','economy','current','india-gk','pedagogy','numeracy'],
    commonTopic: ['geography','history','culture','district','polity','economy','current','india-gk'],
    sections: [
      { title: 'Science Paper-I — राजस्थान GK व करेंट अफेयर्स (100 प्रश्न)', subjects: ['geography','history','culture','district','current','india-gk'], topics: ['राजस्थान भूगोल, इतिहास, कला-संस्कृति','राजस्थान करेंट अफेयर्स, भारत व विश्व GK','शैक्षिक मनोविज्ञान की मूल बातें'] },
      { title: 'Science Paper-II — विज्ञान (100 प्रश्न)', subjects: ['science'], topics: ['भौतिकी, रसायन, जीव विज्ञान — माध्यमिक व वरिष्ठ माध्यमिक स्तर','प्रयोगशाला से जुड़े मूल सिद्धांत व उपकरण'] },
      { title: 'Geography — एक पेपर (300 प्रश्न)', subjects: ['geography','history','culture'], topics: ['भाग-A: राजस्थान इतिहास, कला-संस्कृति, भूगोल (100 अंक)','भाग-B: भूगोल विषय-ज्ञान — भौतिक, मानव, आर्थिक भूगोल, पर्यावरण, मानचित्र (200 अंक)'] }
    ],
    important: 'असली PYQ 368 (5 पेपर: Science Paper-I 1, Science Paper-II 2, Geography 2): विज्ञान 47.3% सबसे बड़ा, भूगोल 33.7%, इतिहास 8.7%। Science और Geography के पेपर अलग-अलग रखे हैं, आपस में मिलाए नहीं गए हैं।',
    sources: [['RSSB आधिकारिक वेबसाइट', 'https://rssb.rajasthan.gov.in']]
  },
  jail: {
    label: 'जेल प्रहरी (Jail Prahari)', pattern: 'एक पेपर • 100 प्रश्न • 400 अंक • 2 घंटे • हर प्रश्न 4 अंक, गलत पर −1 • विकल्प E = 0 • फिर PET/PST',
    allowed: ['reasoning','polity','science','geography','culture','law','india-gk','history','economy','district','current','panchayat'],
    commonTopic: ['geography','culture','india-gk','history','economy','district','current','polity','science'],
    sections: [
      { title: 'भाग-A — तर्कशक्ति (45 प्रश्न / 180 अंक)', subjects: ['reasoning'], topics: ['Series, coding-decoding, analogy, दिशा व रक्त-संबंध','तार्किक व विश्लेषणात्मक क्षमता'] },
      { title: 'भाग-B — सामान्य अध्ययन (25 प्रश्न / 100 अंक)', subjects: ['science','polity','india-gk','current','law'], topics: ['सामान्य ज्ञान, सामान्य विज्ञान, सामाजिक अध्ययन','करेंट अफेयर्स: राजस्थान सबसे ज़्यादा, फिर भारत — विश्व बिल्कुल नहीं'] },
      { title: 'भाग-C — राजस्थान GK (30 प्रश्न / 120 अंक)', subjects: ['history','culture','geography','district','economy','panchayat'], topics: ['राजस्थान इतिहास, कला-संस्कृति, भूगोल','जिला विशेष, अर्थव्यवस्था व योजनाएँ'] },
      { title: 'PET / PST', subjects: [], topics: ['लिखित के बाद शारीरिक दक्षता व मानक परीक्षा','न्यूनतम 36% अंक ज़रूरी हैं'] }
    ],
    important: 'असली PYQ 160 (2 पेपर, अप्रैल 2025 दोनों shift): तर्कशक्ति 40.6% सबसे बड़ा खंड है — वही सबसे ज़्यादा अंक देता है; राजनीति 15.0%, विज्ञान व भूगोल 11.3-11.3%। हर प्रश्न 4 अंक का है, गलत पर −1 — तुक्का महँगा पड़ता है।',
    sources: [['RSSB आधिकारिक वेबसाइट', 'https://rssb.rajasthan.gov.in']]
  },
  lecturer: {
    label: 'स्कूल व्याख्याता / 1st Grade (Paper-I)', pattern: 'Paper-I GA & GS: 75 प्रश्न • 150 अंक • 1.5 घंटे • गलत पर प्रश्न के अंक का −1/3 • विकल्प E = 0 | Paper-II विषय-पेपर: 150 प्रश्न • 300 अंक • 3 घंटे (विषय-पेपर यहाँ नहीं है)',
    allowed: ['history','polity','geography','numeracy','pedagogy','hindi','english','science','culture','reasoning','district','economy','current','india-gk','fundamentals','law'],
    commonTopic: ['history','polity','geography','culture','district','economy','current','india-gk','science','reasoning','numeracy'],
    sections: [
      { title: 'Paper-I — इतिहास (15 प्रश्न)', subjects: ['history','culture','district'], topics: ['राजस्थान व भारत इतिहास, राष्ट्रीय आंदोलन पर विशेष बल','राजस्थान कला, संस्कृति, साहित्य, विरासत'] },
      { title: 'Paper-I — विज्ञान, राजनीति, राजस्थान भूगोल (15 प्रश्न)', subjects: ['science','polity','geography','law'], topics: ['सामान्य विज्ञान, भारतीय संविधान व शासन','राजस्थान भूगोल व जिला विशेष'] },
      { title: 'Paper-I — शिक्षा प्रबंधन व परिदृश्य (15 प्रश्न)', subjects: ['pedagogy'], topics: ['शैक्षिक प्रबंधन, राजस्थान शिक्षा परिदृश्य','RTE Act 2009 व शिक्षा नीतियाँ'] },
      { title: 'Paper-I — मानसिक योग्यता, गणित, हिंदी-English (20 प्रश्न)', subjects: ['reasoning','numeracy','hindi','english'], topics: ['तर्कशक्ति, माध्यमिक स्तर का गणित व सांख्यिकी','हिंदी व English भाषा-योग्यता — अलग टॉपिक टेस्ट नहीं, मॉक/PYQ में'] },
      { title: 'Paper-I — करेंट अफेयर्स (10 प्रश्न)', subjects: ['current','economy','india-gk','fundamentals'], topics: ['करेंट अफेयर्स: राजस्थान सबसे ज़्यादा, फिर भारत — विश्व बिल्कुल नहीं'] },
      { title: 'Paper-II — विषय-पेपर (यहाँ नहीं है)', subjects: [], topics: ['Paper-II आपके विषय का होता है (150 प्रश्न / 300 अंक) — उसके असली पेपर इस वेबसाइट पर अभी नहीं हैं, इसलिए यहाँ सिर्फ़ Paper-I की तैयारी है।','हर पेपर में न्यूनतम 40% ज़रूरी है'] }
    ],
    important: 'पहले 9 Paper-I पेपर (Group A–C) के असली PYQ 539 पर विश्लेषण: इतिहास 20.8% सबसे बड़ा, राजनीति 13.0%, भूगोल 11.5%, गणित 9.6%, शिक्षाशास्त्र 9.5%। Paper-I हर विषय के लिए एक जैसा होता है — कट-ऑफ का फ़र्क़ अक्सर यहीं पड़ता है।',
    sources: [['RPSC आधिकारिक वेबसाइट', 'https://rpsc.rajasthan.gov.in']]
  },
  vanrakshak: {
    label: 'वन रक्षक (Forest Guard)', pattern: 'एक पेपर • 100 प्रश्न • 100 अंक • 2 घंटे • माध्यमिक (10वीं) स्तर • गलत पर −1/3 • विकल्प E = 0 • फिर PET/PST',
    allowed: ['culture','science','geography','history','numeracy','polity','economy','district','current','panchayat','fundamentals'],
    commonTopic: ['culture','geography','history','polity','economy','district','current','science','numeracy'],
    sections: [
      { title: 'सामान्य ज्ञान व सामाजिक अध्ययन (50 प्रश्न)', subjects: ['history','culture','geography','district','polity','economy','panchayat'], topics: ['राजस्थान इतिहास, कला-संस्कृति, भूगोल, जिला विशेष','वन व वन्यजीव, पर्यावरण संरक्षण'] },
      { title: 'रोज़मर्रा विज्ञान (20 प्रश्न)', subjects: ['science'], topics: ['भौतिक-रासायनिक परिवर्तन, मानव शरीर, स्वास्थ्य','पर्यावरण व रोज़मर्रा विज्ञान'] },
      { title: 'गणित (15 प्रश्न)', subjects: ['numeracy'], topics: ['प्रतिशत, अनुपात, औसत, लाभ-हानि, ब्याज','क्षेत्रफल-आयतन, समय-दूरी'] },
      { title: 'करेंट अफेयर्स (15 प्रश्न)', subjects: ['current','fundamentals'], topics: ['करेंट अफेयर्स: राजस्थान सबसे ज़्यादा, फिर भारत — विश्व बिल्कुल नहीं'] }
    ],
    important: 'असली PYQ 313 (4 पेपर): संस्कृति 27.8% सबसे बड़ा, विज्ञान 17.9%, भूगोल 16.3%, इतिहास 15.3%, गणित 13.7%। लिखित के बाद PET/PST होता है।',
    sources: [['RSSB आधिकारिक वेबसाइट', 'https://rssb.rajasthan.gov.in']]
  },
  vanpal: {
    label: 'वनपाल (Forester)', pattern: 'एक पेपर • 100 प्रश्न • 100 अंक • 2 घंटे • वरिष्ठ माध्यमिक (12वीं) स्तर • गलत पर −1/3 • विकल्प E = 0 • फिर PET/PST',
    allowed: ['geography','science','culture','history','numeracy','polity','economy','district','current','panchayat','india-gk','law'],
    commonTopic: ['geography','culture','history','polity','economy','district','current','science','numeracy'],
    sections: [
      { title: 'सामान्य ज्ञान व सामाजिक अध्ययन (50 प्रश्न)', subjects: ['geography','history','culture','district','polity','economy','panchayat','law'], topics: ['राजस्थान भूगोल, इतिहास, कला-संस्कृति, जिला विशेष','वन नीति, वन्यजीव संरक्षण, पर्यावरण कानून की मूल बातें'] },
      { title: 'रोज़मर्रा विज्ञान (20 प्रश्न)', subjects: ['science'], topics: ['भौतिक-रासायनिक परिवर्तन, जीव विज्ञान की मूल बातें','पर्यावरण व पारिस्थितिकी'] },
      { title: 'गणित (15 प्रश्न)', subjects: ['numeracy'], topics: ['प्रतिशत, अनुपात, औसत, लाभ-हानि, ब्याज','क्षेत्रफल-आयतन, समय-दूरी'] },
      { title: 'करेंट अफेयर्स (15 प्रश्न)', subjects: ['current','india-gk'], topics: ['करेंट अफेयर्स: राजस्थान सबसे ज़्यादा, फिर भारत — विश्व बिल्कुल नहीं'] }
    ],
    important: 'असली PYQ 229 (3 पेपर): भूगोल 21.4% सबसे बड़ा, विज्ञान 20.5%, संस्कृति 17.0%, इतिहास 15.7%, गणित 14.8%। वन रक्षक से स्तर ऊँचा (12वीं) है, इसलिए दोनों के पेपर अलग रखे हैं। कठिन प्रश्नों का pool छोटा (16) होने से मॉक नहीं बना — PYQ पेपर ही अभ्यास हैं।',
    sources: [['RSSB आधिकारिक वेबसाइट', 'https://rssb.rajasthan.gov.in']]
  },
  agri: {
    label: 'कृषि पर्यवेक्षक (Agriculture Supervisor)', pattern: 'एक पेपर • 100 प्रश्न • 300 अंक • 2 घंटे • हर प्रश्न 3 अंक, गलत पर −1 • विकल्प E = 0',
    allowed: ['science','hindi','geography','culture','history','district','economy','current','numeracy'],
    commonTopic: ['geography','culture','history','district','economy','current'],
    sections: [
      { title: 'सामान्य हिंदी (15 प्रश्न / 45 अंक)', subjects: ['hindi'], topics: ['संधि, समास, उपसर्ग-प्रत्यय, पर्यायवाची-विलोम','शब्द/वाक्य शुद्धि, मुहावरे-लोकोक्तियाँ — अलग टॉपिक टेस्ट नहीं, मॉक/PYQ में'] },
      { title: 'राजस्थान GK, इतिहास व संस्कृति (25 प्रश्न / 75 अंक)', subjects: ['geography','history','culture','district','economy','current'], topics: ['राजस्थान भूगोल, इतिहास, कला-संस्कृति, जिला विशेष','करेंट अफेयर्स: राजस्थान सबसे ज़्यादा, फिर भारत — विश्व बिल्कुल नहीं'] },
      { title: 'शस्य विज्ञान (20 प्रश्न / 60 अंक)', subjects: ['science'], topics: ['फसल उत्पादन, मृदा व उर्वरक, सिंचाई','खरपतवार व पौध संरक्षण की मूल बातें'] },
      { title: 'उद्यानिकी (20 प्रश्न / 60 अंक)', subjects: ['science'], topics: ['फल-सब्ज़ी उत्पादन, बागवानी तकनीक','पौध प्रवर्धन व नर्सरी प्रबंधन'] },
      { title: 'पशुपालन (20 प्रश्न / 60 अंक)', subjects: ['science','numeracy'], topics: ['पशु प्रजनन, पोषण, प्रमुख रोग','दुग्ध उत्पादन व पशु उत्पाद'] }
    ],
    important: 'असली PYQ 317 (4 पेपर): विज्ञान (शस्य+उद्यानिकी+पशुपालन) 61.2% — आधी से ज़्यादा लड़ाई यही है; हिंदी 15.8%, भूगोल 11.4%। हर प्रश्न 3 अंक का है, गलत पर −1।',
    sources: [['RSSB आधिकारिक वेबसाइट', 'https://rssb.rajasthan.gov.in']]
  },
  mahila: {
    label: 'महिला पर्यवेक्षक (Mahila Supervisor)', pattern: 'एक पेपर • 150 प्रश्न • 200 अंक • 3 घंटे • स्नातक स्तर • गलत पर प्रश्न के अंक का −1/3 • विकल्प E = 0',
    allowed: ['science','hindi','english','pedagogy','numeracy','reasoning','economy','culture','polity','history','fundamentals','geography','current','india-gk','law','panchayat','office'],
    commonTopic: ['economy','culture','polity','history','geography','current','india-gk','science'],
    sections: [
      { title: 'खंड-I — हिंदी (25 अंक) व English (15 अंक)', subjects: ['hindi','english'], topics: ['सामान्य हिंदी: व्याकरण, शब्द-भंडार, वाक्य शुद्धि','General English: grammar, vocabulary — अलग टॉपिक टेस्ट नहीं, PYQ में'] },
      { title: 'खंड-I — गणित व तर्कशक्ति (25 अंक)', subjects: ['numeracy','reasoning'], topics: ['प्रतिशत, अनुपात, औसत, लाभ-हानि','तार्किक व विश्लेषणात्मक क्षमता'] },
      { title: 'खंड-I — सामान्य ज्ञान (30 अंक) व प्रबंधकीय गुण (20 अंक)', subjects: ['history','geography','culture','polity','economy','current','india-gk','panchayat','law'], topics: ['राजस्थान व भारत GK, करेंट अफेयर्स: राजस्थान सबसे ज़्यादा, फिर भारत','प्रबंधन के सिद्धांत, नेतृत्व व संचार'] },
      { title: 'खंड-II — पोषण, स्वास्थ्य व योजनाएँ (65 अंक)', subjects: ['science','economy','law'], topics: ['पोषण व स्वास्थ्य, जीवन की अवस्थाओं में पोषण','महिला-बाल विकास योजनाएँ, आंगनबाड़ी व्यवस्था'] },
      { title: 'खंड-II — शिशु देखभाल व शिक्षा (20 अंक)', subjects: ['pedagogy','fundamentals','office'], topics: ['बाल विकास, प्रारंभिक शिक्षा (ECCE)','शिक्षण विधियाँ व मूल्यांकन'] }
    ],
    important: 'असली PYQ 501 (4 पेपर: सामान्य, आंगनबाड़ी कोटा व महिला अधिकारिता — पेपर अलग-अलग रखे हैं): विज्ञान (पोषण-स्वास्थ्य) 24.0% सबसे बड़ा, हिंदी 16.6%, English 13.8%, शिक्षाशास्त्र 8.6%। सारे प्रश्न पहले से 2 बार आ चुके हैं, इसलिए repeat max-2 तोड़े बिना मॉक नहीं बना — PYQ पेपर ही असली अभ्यास हैं।',
    sources: [['RSSB आधिकारिक वेबसाइट', 'https://rssb.rajasthan.gov.in']]
  },
  jracct: {
    label: 'कनिष्ठ लेखाकार (Junior Accountant) — Paper-I + Paper-II', pattern: 'Paper-I: 150 प्रश्न • 450 अंक • 2.5 घंटे • हर प्रश्न 3 अंक, गलत पर −1 • विकल्प E = 0 | Paper-II लेखा-पेपर: 150 प्रश्न • 450 अंक • 2.5 घंटे • गलत पर −1 (यहाँ 135/150 प्रश्न — हटाए गए 14 व एक संदिग्ध प्रश्न छोड़कर)',
    allowed: ['economy','science','hindi','english','numeracy','fundamentals','culture','geography','history','district','india-gk','current','web','networks','programming','security','os'],
    commonTopic: ['culture','geography','history','district','india-gk','current','science','numeracy'],
    sections: [
      { title: 'Paper-I — हिंदी व English (25+25 प्रश्न)', subjects: ['hindi','english'], topics: ['सामान्य हिंदी व General English — अलग टॉपिक टेस्ट नहीं, PYQ में'] },
      { title: 'Paper-I — राजस्थान GK (25 प्रश्न)', subjects: ['history','geography','culture','district','india-gk','current'], topics: ['राजस्थान इतिहास, भूगोल, कला-संस्कृति, जिला विशेष','करेंट अफेयर्स: राजस्थान सबसे ज़्यादा, फिर भारत — विश्व बिल्कुल नहीं'] },
      { title: 'Paper-I — सामान्य विज्ञान व गणित (25+25 प्रश्न)', subjects: ['science','numeracy'], topics: ['रोज़मर्रा विज्ञान (वरिष्ठ माध्यमिक स्तर)','गणित (माध्यमिक स्तर): प्रतिशत, अनुपात, ब्याज, क्षेत्रफल'] },
      { title: 'Paper-I — कंप्यूटर मूलभूत (25 प्रश्न)', subjects: ['fundamentals','web','networks','programming','security','os'], topics: ['Computer परिचय, MS Office, Internet व सुरक्षा की मूल बातें'] },
      { title: 'Paper-II — लेखा-पेपर (135/150 प्रश्न)', subjects: ['economy'], topics: ['Paper-II में बही-खाता, लेखांकन, अंकेक्षण, भारतीय अर्थव्यवस्था व सेवा नियम आते हैं (150 प्रश्न / 450 अंक) — उसके असली पेपर के 135 प्रश्न यहाँ हैं — बोर्ड द्वारा हटाए गए 14 प्रश्न और एक संदिग्ध प्रश्न छोड़ा गया है, सच साफ़ लिखा है।','हर पेपर में न्यूनतम 35% और कुल 40% ज़रूरी है'] }
    ],
    important: 'असली PYQ 242 (2 पेपर, 2023 भर्ती: Paper-I 107 प्रश्न + Paper-II लेखा-पेपर 135 प्रश्न)। दोनों असली पेपर ही अभ्यास का आधार हैं — Paper-II में लेखांकन, अंकेक्षण, भारतीय अर्थव्यवस्था व सेवा नियम सबसे ज़्यादा आते हैं।',
    sources: [['RSSB आधिकारिक वेबसाइट', 'https://rssb.rajasthan.gov.in']]
  },
  eoro: {
    label: 'EO / RO (नगर निकाय)', pattern: 'एक पेपर • 120 प्रश्न • 120 अंक • 2 घंटे • स्नातक स्तर • गलत पर −1/3 • भाग-A GK 80 + भाग-B नगरपालिका अधिनियम व योजनाएँ 40',
    allowed: ['geography','culture','history','polity','law','economy','district','current','panchayat','india-gk'],
    commonTopic: ['geography','culture','history','polity','economy','district','current','india-gk'],
    sections: [
      { title: 'भाग-A — सामान्य ज्ञान (80 प्रश्न)', subjects: ['history','culture','geography','district','polity','economy','current','india-gk','panchayat'], topics: ['भारतीय संविधान, राजनीतिक व्यवस्था व शासन','राजस्थान इतिहास, कला-संस्कृति, भूगोल, जिला विशेष','करेंट अफेयर्स: राजस्थान सबसे ज़्यादा, फिर भारत — विश्व बिल्कुल नहीं'] },
      { title: 'भाग-B — नगरपालिका अधिनियम व योजनाएँ (40 प्रश्न)', subjects: ['law','polity','economy'], topics: ['राजस्थान नगरपालिका अधिनियम 2009 व संबंधित नियम','शहरी निकायों की योजनाएँ, नगर वित्त व राजस्व'] }
    ],
    important: 'असली PYQ 47 (सिर्फ़ 1 पेपर, 2022 भर्ती की पुनः परीक्षा 2025 — करेंट अफेयर्स/हटाए गए प्रश्न छोड़े गए): भूगोल 19.1%, संस्कृति-इतिहास-राजनीति 17.0-17.0%, कानून 12.8%, अर्थव्यवस्था 12.8%। एक ही पेपर है इसलिए मॉक नहीं बना। न्यूनतम 40% ज़रूरी है।',
    sources: [['RPSC आधिकारिक वेबसाइट', 'https://rpsc.rajasthan.gov.in']]
  }

};
window.VACANCY_ORDER = ['chaturth','cetgrad','cetsr','grade2','lab','jail','lecturer','vanrakshak','vanpal','agri','mahila','jracct','eoro','ldc','si','pashu','reet','ras','suchna','anudeshak','police','patwar','vdo'];
/* Test is vacancy me dikhega ya nahi — lock ka ekmatra niyam */
window.vacancyAllowsTest = function (exam, t) {
  var v = window.VACANCIES[exam];
  if (!t) return false;
  if (!v) return false; /* ajnabi exam code par poori list nahi khulegi */
  if (t.exam === exam) return true;
  if (t.exam === 'gk') return true; /* GK Special hub tests har bharti ke liye */
  if (t.exam === 'both' && t.subject === 'current' && (t.type === 'topic' || t.type === 'mock')) return true; /* CA month + mixed mock har bharti ke liye common */
  if (t.exam === 'both' && t.type === 'topic' && v.commonTopic.indexOf(t.subject) !== -1) return true;
  return false;
};
