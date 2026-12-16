/* Topic notes — concise Hindi exam-point notes for high-weightage subjects.
   Each section: {h: heading, points: [...]}. Linked from Selection Coach. */
window.NOTES = {
  reasoning: {
    title: 'तर्कशक्ति (Reasoning) — ट्रिक्स',
    sections: [
      { h: 'Coding-Decoding', points: [
        'अक्षर स्थान याद रखें: A=1 … Z=26; उल्टा क्रम Z=1 … A=26 (EJOTY: E=5, J=10, O=15, T=20, Y=25)।',
        'पहले अंतर देखें: +1/+2/−1 का pattern है या अक्षर उलटे हैं — दो उदाहरणों से नियम पक्का करें।',
        'संख्या कोड में अक्षरों के स्थानों का योग/गुणनफल आम है।'
      ]},
      { h: 'श्रृंखला (Series)', points: [
        'अंतर क्रम देखें: 2, 4, 6, 8… या वर्ग/घन: n², n³, n²+1, n(n+1)।',
        'दो श्रृंखलाएँ एक साथ चल सकती हैं — विषम/सम स्थान अलग-अलग देखें।',
        'अक्षर श्रृंखला में स्थानों का अंतर निकालें।'
      ]},
      { h: 'रक्त संबंध', points: [
        'पीढ़ी के हिसाब से ऊपर-नीचे चित्र बनाएँ; "मेरे पिता के इकलौते पुत्र" = मैं स्वयं (या भाई)।',
        'पति/पत्नी, ससुराल संबंधों में लिंग जानकारी से तय करें, अनुमान न लगाएँ।'
      ]},
      { h: 'दिशा और दूरी', points: [
        'उत्तर ↑, दक्षिण ↓, पूर्व →, पश्चिम ←; दायाँ/बायाँ मुड़ना वर्तमान दिशा के सापेक्ष होता है।',
        'अंतिम दूरी के लिए पाइथागोरस: कर्ण² = आधार² + लंब² (3-4-5 त्रिक याद रखें)।'
      ]},
      { h: 'कथन-निष्कर्ष / Syllogism', points: [
        'Venn चित्र बनाएँ; "कुछ" का अर्थ कम से कम एक, "सभी" का अर्थ पूरा घेरा अंदर।',
        'निष्कर्ष तभी सही जब हर संभव चित्र में सत्य हो।'
      ]},
      { h: 'क्रम/रैंकिंग', points: [
        'कुल = ऊपर से स्थान + नीचे से स्थान − 1।',
        'बैठक व्यवस्था में निश्चित जानकारी पहले रखें, फिर सापेक्ष शर्तें।'
      ]}
    ]
  },
  numeracy: {
    title: 'गणित एवं DI — सूत्र शीट',
    sections: [
      { h: 'प्रतिशत, लाभ-हानि, छूट', points: [
        'प्रतिशत = (मान/कुल) × 100; वृद्धि% = वृद्धि/मूल × 100।',
        'लाभ% = लाभ/क्रय मूल्य × 100; विक्रय = क्रय × (100 ± लाभ%)/100।',
        'क्रमिक छूट: कुल छूट = x + y − xy/100 (% में)।'
      ]},
      { h: 'अनुपात, औसत, मिश्रण', points: [
        'औसत = कुल योग/संख्या; नया औसत = पुराना + (परिवर्तन/संख्या)।',
        'मिश्रण (alligation): सस्ती : महँगी मात्रा = (महँगी दर − माध्य) : (माध्य − सस्ती दर)।'
      ]},
      { h: 'समय-कार्य, चाल-दूरी', points: [
        'A x दिन में, B y दिन में → साथ में xy/(x+y) दिन। दक्षता = 1/दिन।',
        'चाल = दूरी/समय; km/h → m/s के लिए ×5/18, उल्टा ×18/5।',
        'सापेक्ष चाल: विपरीत दिशा में योग, समान दिशा में अंतर।'
      ]},
      { h: 'साधारण व चक्रवृद्धि ब्याज', points: [
        'SI = PRT/100। CI राशि = P(1 + R/100)^T; 2 वर्ष CI−SI = P(R/100)²।',
        'अर्धवार्षिक चक्रवृद्धि में दर आधी और समय दुगुना लेकर हिसाब करें।'
      ]},
      { h: 'संख्या पद्धति, HCF-LCM', points: [
        'दो संख्याओं का गुणनफल = HCF × LCM।',
        'विभाज्यता: 3/9 — अंकों का योग; 11 — एकांतर योग का अंतर 0 या 11 का गुणज।'
      ]},
      { h: 'Data Interpretation', points: [
        'पहले तालिका/ग्राफ के शीर्षक और इकाई देखें; प्रतिशत वृद्धि हमेशा मूल मान पर।',
        'अनुपात प्रश्नों में दोनों मान एक ही इकाई में लाएँ; अनुमान से विकल्प छाँटें, पूरा हिसाब अंत में।'
      ]}
    ]
  },
  dbms: {
    title: 'DBMS — परीक्षा नोट्स',
    sections: [
      { h: 'Keys', points: [
        'Super Key: पंक्ति को uniquely पहचानने वाला कोई भी attribute-set; Candidate Key = न्यूनतम super key।',
        'Primary Key: चुनी हुई candidate key, NULL नहीं हो सकती; Foreign Key दूसरे table की primary key को refer करती है।',
        'Composite Key = एक से अधिक column; Alternate Key = candidate keys में से primary के अलावा बाकी।'
      ]},
      { h: 'Normalization', points: [
        '1NF: atomic values, कोई repeating group नहीं। 2NF: 1NF + partial dependency नहीं (non-key attribute पूरे key पर निर्भर)।',
        '3NF: 2NF + transitive dependency नहीं। BCNF: हर determinant candidate key हो (3NF से कठोर)।',
        'Normalization से redundancy घटती है, पर joins बढ़ते हैं।'
      ]},
      { h: 'SQL', points: [
        'DDL: CREATE, ALTER, DROP, TRUNCATE। DML: INSERT, UPDATE, DELETE, SELECT। DCL: GRANT, REVOKE। TCL: COMMIT, ROLLBACK, SAVEPOINT।',
        'WHERE पंक्तियाँ छाँटता है (group से पहले), HAVING group छाँटता है (GROUP BY के बाद)।',
        'DELETE (DML, rollback संभव, WHERE चलता है) बनाम TRUNCATE (DDL, सारी पंक्तियाँ, तेज़) बनाम DROP (table ही हटता है)।',
        'JOIN: INNER = दोनों में match; LEFT = बायाँ पूरा + match; FULL = दोनों पूरे।'
      ]},
      { h: 'Transaction और ACID', points: [
        'Atomicity: सब या कुछ नहीं। Consistency: नियम बने रहें। Isolation: समानांतर transaction एक-दूसरे को न दिखें। Durability: commit के बाद स्थायी।',
        'Schedule serializable हो तो परिणाम किसी serial क्रम जैसा — यही correctness का मानक है।',
        'Deadlock: दो transaction एक-दूसरे के lock की प्रतीक्षा में; रोकथाम — lock क्रम तय करना, timeout।'
      ]},
      { h: 'ER Model और अन्य', points: [
        'Entity = वस्तु, Attribute = गुण, Relationship = संबंध; Cardinality: 1:1, 1:N, M:N।',
        'Weak entity की अपनी primary key नहीं होती, owner entity पर निर्भर।',
        'Attribute प्रकार: Simple (Age), Composite (Address = city/state/PIN), Multivalued (कई Phone नंबर, double oval), Derived (DOB से Age, dashed oval)।',
        'Index खोज तेज़ करता है पर INSERT/UPDATE धीमा; B+ tree सबसे आम index संरचना।'
      ]}
    ]
  },
  programming: {
    title: 'Programming — परीक्षा नोट्स',
    sections: [
      { h: 'C भाषा', points: [
        'printf/scanf stdio.h में; scanf में & (address) ज़रूरी, array/string में नहीं।',
        'int का आकार compiler पर निर्भर (आमतौर पर 4 byte); char 1 byte।',
        'Pointer = address रखने वाला variable; * dereference, & address-of।',
        '++i पहले बढ़ाकर उपयोग, i++ उपयोग के बाद बढ़ता है।',
        'String के अंत में \\0 (null character) होता है।'
      ]},
      { h: 'C++ / OOP', points: [
        'OOP के स्तंभ: Encapsulation, Inheritance, Polymorphism, Abstraction।',
        'Constructor का नाम class जैसा, return type नहीं; Destructor ~ClassName()।',
        'Function overloading = compile-time polymorphism; virtual function/overriding = run-time।',
        'C++ में class के सदस्य default private, struct के public।'
      ]},
      { h: 'Java', points: [
        'Platform independent: bytecode JVM पर चलता है; "Write Once, Run Anywhere"।',
        'Java में multiple inheritance class से नहीं, interface से संभव।',
        'final variable बदला नहीं जा सकता; finally block हमेशा चलता है; finalize() पुराना GC method।',
        'String immutable है; StringBuilder mutable और तेज़।'
      ]},
      { h: 'Python', points: [
        'List mutable [ ], Tuple immutable ( ), Dictionary {key: value}, Set में duplicate नहीं।',
        'Indentation से block बनता है; // floor division, ** power, % remainder।',
        'def से function; lambda छोटा anonymous function; range(n) 0 से n−1 तक।'
      ]},
      { h: 'सामान्य अवधारणाएँ', points: [
        'Compiler पूरा program एक साथ अनुवाद करता है; Interpreter पंक्ति-दर-पंक्ति।',
        'Recursion में base case अनिवार्य, वरना stack overflow।',
        'Call by value में copy जाती है, call by reference में address — मूल मान बदल सकता है।'
      ]}
    ]
  },
  networks: {
    title: 'Computer Networks — परीक्षा नोट्स',
    sections: [
      { h: 'OSI और TCP/IP मॉडल', points: [
        'OSI 7 परतें (नीचे से): Physical, Data Link, Network, Transport, Session, Presentation, Application।',
        'TCP/IP 4 परतें: Network Access, Internet, Transport, Application।',
        'Router Network layer पर, Switch Data Link पर, Hub Physical पर काम करता है।'
      ]},
      { h: 'TCP बनाम UDP', points: [
        'TCP: connection-oriented, reliable, क्रम सुनिश्चित — वेब, ईमेल, फ़ाइल।',
        'UDP: connectionless, तेज़, गारंटी नहीं — वीडियो स्ट्रीमिंग, DNS, VoIP।'
      ]},
      { h: 'IP और Addressing', points: [
        'IPv4 = 32-bit, IPv6 = 128-bit। MAC address = 48-bit, NIC में स्थायी।',
        'Private IP श्रेणियाँ: 10.x, 172.16–31.x, 192.168.x। Loopback = 127.0.0.1।',
        'Subnet mask network और host भाग अलग करता है; CIDR /24 = 255.255.255.0।'
      ]},
      { h: 'प्रोटोकॉल और Port', points: [
        'HTTP 80, HTTPS 443, FTP 21, SMTP 25, DNS 53, Telnet 23, SSH 22, POP3 110, IMAP 143।',
        'DNS domain नाम को IP में बदलता है; DHCP स्वतः IP देता है; ARP IP से MAC खोजता है।'
      ]},
      { h: 'Topology और माध्यम', points: [
        'Star: केंद्र में switch/hub, एक केबल खराब तो एक ही node प्रभावित। Bus: एक मुख्य केबल। Ring: वृत्ताकार। Mesh: सबसे विश्वसनीय, सबसे महँगा।',
        'Optical fiber सबसे तेज़ और EMI से मुक्त; coaxial और twisted pair (UTP) आम LAN केबल।'
      ]}
    ]
  },
  os: {
    title: 'OS & Computer Organization — नोट्स',
    sections: [
      { h: 'Process और Scheduling', points: [
        'Process = चलता हुआ program; Thread = process के अंदर हल्की इकाई, memory साझा।',
        'FCFS सरल पर convoy effect; SJF औसत waiting सबसे कम; Round Robin में time quantum; Priority में starvation संभव — aging से रोक।',
        'PCB (Process Control Block) में process की स्थिति, register, प्राथमिकता रहती है।'
      ]},
      { h: 'Memory Management', points: [
        'Paging: memory बराबर आकार के page/frame में; page table mapping रखती है।',
        'Virtual memory disk को RAM जैसा उपयोग करती है; page fault = page RAM में नहीं।',
        'Thrashing: page fault इतने ज़्यादा कि CPU काम से ज़्यादा paging में व्यस्त।',
        'Cache सबसे तेज़ memory; hit ratio जितना ऊँचा, उतना अच्छा।'
      ]},
      { h: 'Deadlock', points: [
        'चार शर्तें: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait — चारों एक साथ ज़रूरी।',
        "Banker's Algorithm deadlock avoidance का प्रसिद्ध तरीका।"
      ]},
      { h: 'Computer Organization', points: [
        'CPU = ALU + Control Unit + Registers; Program Counter अगला instruction पता रखता है।',
        'Instruction cycle: Fetch → Decode → Execute।',
        'Memory क्रम (तेज़ से धीमा): Register > Cache > RAM > SSD/HDD > Optical/Tape।',
        '1 byte = 8 bit; 1 KB = 1024 byte (binary); Unicode में हर भाषा के अक्षर, ASCII 7-bit (128 अक्षर)।'
      ]}
    ]
  },
  fundamentals: {
    title: 'Computer Fundamentals — नोट्स',
    sections: [
      { h: 'पीढ़ियाँ और प्रकार', points: [
        '1st Gen: Vacuum Tube; 2nd: Transistor; 3rd: IC; 4th: Microprocessor (VLSI); 5th: AI/U LSI।',
        'Supercomputer सबसे तेज़ (मौसम, शोध); Mainframe बड़े संगठन; Microcomputer = PC।',
        'Charles Babbage — Analytical Engine, "Father of Computer"; Ada Lovelace — पहली programmer।'
      ]},
      { h: 'Input / Output', points: [
        'Input: Keyboard, Mouse, Scanner, MICR (चेक), OMR (OMR शीट), Barcode reader, OCR।',
        'Output: Monitor, Printer, Plotter (बड़े नक्शे), Speaker। Impact printer (Dot Matrix) बनाम Non-impact (Laser, Inkjet)।',
        'Touch screen input+output दोनों।'
      ]},
      { h: 'Memory और Storage', points: [
        'RAM volatile (बिजली जाते ही डेटा गया), ROM non-volatile (BIOS/firmware)।',
        'SRAM तेज़ व महँगी (cache), DRAM सस्ती (मुख्य RAM)।',
        'Primary memory: RAM/ROM; Secondary: HDD, SSD, Pen drive, CD/DVD।'
      ]},
      { h: 'Number System', points: [
        'Binary आधार 2, Octal 8, Decimal 10, Hexadecimal 16 (0-9, A-F)।',
        'Binary → Decimal: स्थान मान 1,2,4,8… जोड़ें। 1 nibble = 4 bit।'
      ]},
      { h: 'Software', points: [
        'System software: OS, compiler, utility। Application software: Word, Excel, browser।',
        'Open source: Linux, LibreOffice; Proprietary: Windows, MS Office।',
        'Firmware hardware में स्थायी software (BIOS/UEFI)।'
      ]}
    ]
  },
  office: {
    title: 'MS Office — Shortcut और नोट्स',
    sections: [
      { h: 'सामान्य Shortcuts', points: [
        'Ctrl+C copy, Ctrl+X cut, Ctrl+V paste, Ctrl+Z undo, Ctrl+Y redo, Ctrl+S save, Ctrl+P print, Ctrl+F find।',
        'Ctrl+A सब चुनें, Ctrl+B bold, Ctrl+I italic, Ctrl+U underline।'
      ]},
      { h: 'MS Word', points: [
        'फ़ाइल विस्तार: .docx; पुराना .doc। Template .dotx।',
        'Mail Merge: एक पत्र कई लोगों को व्यक्तिगत नाम-पते के साथ।',
        'Header/Footer हर पृष्ठ पर दोहराते हैं; Ctrl+Enter = page break।'
      ]},
      { h: 'MS Excel', points: [
        'फ़ाइल .xlsx; हर formula = से शुरू। SUM, AVERAGE, MAX, MIN, COUNT, IF।',
        'Cell reference: A1 relative, $A$1 absolute, $A1/A$1 mixed।',
        'Row 1,048,576 और Column 16,384 (XFD) आधुनिक Excel में।',
        'VLOOKUP ऊर्ध्वाधर खोज; PivotTable सारांश विश्लेषण के लिए।'
      ]},
      { h: 'MS PowerPoint', points: [
        'फ़ाइल .pptx; F5 = slideshow शुरू से, Shift+F5 = वर्तमान slide से।',
        'Slide Master से सभी slides का design एक साथ बदलता है।'
      ]},
      { h: 'MS Access / अन्य', points: [
        'Access DBMS है; फ़ाइल .accdb; Table, Query, Form, Report मुख्य object।',
        'LibreOffice: Writer, Calc, Impress, Base — मुफ़्त open-source विकल्प।'
      ]}
    ]
  },
  history: {
    title: 'राजस्थान इतिहास — One-liner नोट्स',
    sections: [
      { h: 'प्राचीन सभ्यताएँ', points: [
        'कालीबंगा (हनुमानगढ़) — घग्घर नदी, हड़प्पा काल, जुता हुआ खेत व अग्निकुंड के प्रमाण।',
        'आहड़ (उदयपुर) — बनास संस्कृति, ताम्रयुगीन; गणेश्वर (सीकर) — ताम्र सभ्यता का केंद्र।',
        'बागोर (भीलवाड़ा) — मध्यपाषाण काल; बैराठ (कोटपूतली-बहरोड़) — मौर्य काल, अशोक शिलालेख।'
      ]},
      { h: 'प्रमुख युद्ध और संधियाँ', points: [
        'हल्दीघाटी 1576 — महाराणा प्रताप बनाम मुगल सेना (मानसिंह)।',
        'खानवा 1527 — राणा सांगा बनाम बाबर। तराइन 1191/1192 — पृथ्वीराज चौहान बनाम मुहम्मद गौरी।',
        '1818 — राजपूत राज्यों की अंग्रेज़ों से संधियाँ (सहायक संधि व्यवस्था)।'
      ]},
      { h: 'आंदोलन और एकीकरण', points: [
        'बिजोलिया किसान आंदोलन — विजयसिंह पथिक से जुड़ा, मेवाड़ क्षेत्र।',
        'प्रजामंडल आंदोलन — रियासतों में उत्तरदायी शासन की माँग।',
        'राजस्थान एकीकरण 7 चरणों में; 30 मार्च 1949 को वृहद राजस्थान — इसी दिन राजस्थान दिवस।',
        '1 नवंबर 1956 — वर्तमान स्वरूप (अजमेर-मेरवाड़ा विलय सहित)।'
      ]},
      { h: 'प्रमुख शासक', points: [
        'महाराणा प्रताप — मेवाड़, हल्दीघाटी, चावंड राजधानी। राणा कुंभा — कुंभलगढ़, विजय स्तंभ।',
        'सवाई जयसिंह द्वितीय — जयपुर स्थापना (1727), जंतर-मंतर। महाराजा गंगा सिंह — बीकानेर।',
        'पृथ्वीराज चौहान — अजमेर/दिल्ली, तराइन युद्ध।'
      ]}
    ]
  },
  geography: {
    title: 'राजस्थान भूगोल — One-liner नोट्स',
    sections: [
      { h: 'स्थिति और क्षेत्रफल', points: [
        'राजस्थान क्षेत्रफल में भारत का सबसे बड़ा राज्य (लगभग 3.42 लाख वर्ग किमी)।',
        'सबसे बड़ा जिला जैसलमेर; अंतरराष्ट्रीय सीमा पाकिस्तान से लगभग 1070 किमी।',
        'कर्क रेखा बाँसवाड़ा से होकर गुजरती है।'
      ]},
      { h: 'नदियाँ और झीलें', points: [
        'चंबल — बारहमासी नदी, कोटा-बूँदी क्षेत्र; बनास — सबसे लंबी पूर्णतः राजस्थान में बहने वाली नदी।',
        'लूनी — पश्चिमी राजस्थान की प्रमुख नदी, अंत में कच्छ की ओर लुप्त। घग्घर — मृत नदी।',
        'सांभर — सबसे बड़ी खारे पानी की झील; पिछोला/फतेहसागर — उदयपुर; आनासागर — अजमेर; नक्की — माउंट आबू।'
      ]},
      { h: 'जलवायु और मिट्टी', points: [
        'पश्चिम में थार मरुस्थल, वर्षा पूर्व से पश्चिम की ओर घटती है।',
        'मावठ — शीतकालीन वर्षा (पश्चिमी विक्षोभ से)। लू — ग्रीष्म की गर्म हवा।',
        'काली मिट्टी — हाड़ौती (कोटा-बारां); लाल-पीली मिट्टी — अरावली क्षेत्र।'
      ]},
      { h: 'पर्वत, खनिज, ऊर्जा', points: [
        'अरावली विश्व की प्राचीनतम पर्वत श्रृंखलाओं में; गुरु शिखर (माउंट आबू) सबसे ऊँची चोटी।',
        'जावर — सीसा-जस्ता; खेतड़ी — ताँबा; मकराना — संगमरमर; डेगाना — टंगस्टन।',
        'एकमात्र उत्पादक (खान विभाग, राजस्थान सरकार): सीसा-जस्ता अयस्क, सेलेनाइट और वोलास्टोनाइट में राजस्थान देश का एकमात्र उत्पादक है। जालोर — ग्रेनाइट सिटी।',
        'रावतभाटा — परमाणु बिजलीघर; भड़ला (जोधपुर) — विशाल सौर ऊर्जा पार्क।'
      ]}
    ]
  },
  culture: {
    title: 'कला एवं संस्कृति — One-liner नोट्स',
    sections: [
      { h: 'लोक देवता और संत', points: [
        'पाबूजी — ऊँटों के देवता; गोगाजी — सर्प देवता; तेजाजी — कृषि/पशु रक्षक; रामदेवजी — रुणिचा (जैसलमेर)।',
        'मीराबाई — कृष्ण भक्ति, मेड़ता/चित्तौड़; दादू दयाल — दादू पंथ; जांभोजी — बिश्नोई संप्रदाय के प्रवर्तक।'
      ]},
      { h: 'मेले और त्योहार', points: [
        'पुष्कर मेला — कार्तिक पूर्णिमा, ऊँट मेला; तेजाजी मेला — परबतसर; गोगामेड़ी मेला — हनुमानगढ़।',
        'तीज — श्रावण, जयपुर की तीज प्रसिद्ध; गणगौर — चैत्र, महिलाओं का त्योहार; मारवाड़ महोत्सव — जोधपुर।'
      ]},
      { h: 'नृत्य, संगीत, वाद्य', points: [
        'घूमर — राज्य नृत्य; कालबेलिया — सपेरा समुदाय, UNESCO सूची में; भवाई — घड़े संतुलन; गैर — होली पर।',
        'मांड गायकी — मरु क्षेत्र; रावणहत्था, कामायचा, अलगोजा, मोरचंग प्रमुख लोक वाद्य।'
      ]},
      { h: 'दुर्ग और स्थापत्य', points: [
        'चित्तौड़गढ़ — सबसे बड़ा दुर्ग, विजय स्तंभ; कुंभलगढ़ — लंबी परकोटा दीवार; आमेर — जयपुर; मेहरानगढ़ — जोधपुर; सोनार किला — जैसलमेर (पीला पत्थर)।',
        'हवा महल — जयपुर, सवाई प्रताप सिंह; जंतर-मंतर — सवाई जयसिंह।',
        'छह पहाड़ी दुर्ग UNESCO विश्व धरोहर में शामिल हैं।'
      ]},
      { h: 'हस्तकला और चित्रकला', points: [
        'ब्लू पॉटरी — जयपुर; थेवा कला — प्रतापगढ़; मीनाकारी — जयपुर; बंधेज — जोधपुर/जयपुर।',
        'किशनगढ़ शैली — बणी-ठणी; मेवाड़, मारवाड़, हाड़ौती, ढूँढाड़ प्रमुख चित्र शैलियाँ।'
      ]}
    ]
  },
  panchayat: {
    title: 'पंचायती राज एवं ग्रामीण विकास — VDO नोट्स',
    sections: [
      { h: 'संवैधानिक आधार', points: [
        '73वाँ संविधान संशोधन (1992, लागू 24 अप्रैल 1993) — भाग IX, अनुच्छेद 243–243O, 11वीं अनुसूची (29 विषय)।',
        'त्रिस्तरीय व्यवस्था: ग्राम पंचायत (ग्राम स्तर) → पंचायत समिति (ब्लॉक) → जिला परिषद (जिला)। राजस्थान में 2 अक्टूबर 1959 को नागौर से पंचायती राज की शुरुआत (देश में पहला)।',
        'ग्राम सभा: गाँव के सभी मतदाता; बैठक वर्ष में कम से कम 2 बार (राजस्थान में 4 — 26 जनवरी, 1 मई, 15 अगस्त, 2 अक्टूबर)। अध्यक्षता सरपंच करता है।',
        'आरक्षण: SC/ST जनसंख्या अनुपात में, महिलाओं को कम से कम 1/3 (राजस्थान में 50%)। कार्यकाल 5 वर्ष; भंग होने पर 6 माह में चुनाव।',
        'राज्य निर्वाचन आयोग (अनु. 243K) पंचायत चुनाव कराता है; राज्य वित्त आयोग (243I) हर 5 वर्ष में गठित होता है।'] },
      { h: 'पद व अधिकारी', points: [
        'सरपंच — ग्राम पंचायत प्रमुख; प्रधान — पंचायत समिति प्रमुख; जिला प्रमुख — जिला परिषद प्रमुख।',
        'VDO (ग्राम विकास अधिकारी) ग्राम पंचायत का सचिव/कार्यकारी अधिकारी है; BDO (विकास अधिकारी) पंचायत समिति का कार्यकारी अधिकारी; CEO जिला परिषद का मुख्य कार्यकारी।',
        'पंचायत समिति के सदस्य पंचायत समिति क्षेत्र से चुने जाते हैं; जिला परिषद सदस्य जिले के क्षेत्रों से।'] },
      { h: 'प्रमुख ग्रामीण योजनाएँ', points: [
        'MGNREGA (2005): ग्रामीण परिवार को वर्ष में 100 दिन का गारंटी रोजगार; मज़दूरी भुगतान DBT से।',
        'PMAY-ग्रामीण: बेघर/कच्चे मकान वाले परिवारों को पक्का आवास सहायता। PMGSY: ग्रामीण सड़क संपर्क।',
        'जल जीवन मिशन: हर ग्रामीण घर नल से जल (हर घर जल)। स्वच्छ भारत मिशन-ग्रामीण: शौचालय व ODF।',
        'DAY-NRLM: स्वयं सहायता समूहों (SHG) के माध्यम से महिला आजीविका। PM-KISAN: किसान परिवार को वार्षिक आय सहायता।',
        'e-Gram Swaraj: पंचायतों का डिजिटल लेखा/योजना पोर्टल; SVAMITVA: गाँव की आबादी भूमि का सर्वे व संपत्ति कार्ड।'] },
      { h: 'समितियाँ (परीक्षा ट्रिक)', points: [
        'बलवंत राय मेहता (1957) — त्रिस्तरीय पंचायती राज की सिफारिश। अशोक मेहता (1977) — द्विस्तरीय।',
        'जी.वी.के. राव (1985), एल.एम. सिंघवी (1986) — पंचायतों को संवैधानिक दर्जा की दिशा।',
        'ट्रिक: वर्ष-क्रम याद रखें 1957 → 1977 → 1985 → 1986 → 1992 (73वाँ संशोधन)।'] }
    ]
  },
};

/* Blueprint Update 1: remaining subjects ke notes */
Object.assign(window.NOTES, {
  polity: { title: 'राजनीति एवं प्रशासन — One-Liner', sections: [
    { h: 'राज्यपाल व मुख्यमंत्री', points: [
      'राज्यपाल की नियुक्ति राष्ट्रपति करता है (अनुच्छेद 155), कार्यकाल 5 वर्ष, पद पर रहते हुए प्रसादपर्यंत।',
      'मुख्यमंत्री विधानसभा में बहुमत दल का नेता; मंत्रिपरिषद विधानसभा के प्रति सामूहिक रूप से उत्तरदायी (164)।',
      'राजस्थान विधानसभा 200 सीटें; विधान परिषद नहीं है।',
      'धन विधेयक केवल विधानसभा में, राज्यपाल की पूर्व अनुमति से।']},
    { h: 'पंचायती राज व नगरीय निकाय', points: [
      '73वाँ संशोधन (1992) पंचायती राज, 74वाँ नगरीय निकाय; 11वीं अनुसूची में 29 विषय।',
      'राजस्थान में त्रिस्तरीय: ग्राम पंचायत → पंचायत समिति → जिला परिषद।',
      'पंचायती राज का शुभारंभ 2 अक्टूबर 1959, नागौर (पं. नेहरू) से — राजस्थान पहला राज्य।',
      'राज्य निर्वाचन आयोग पंचायत/नगर निकाय चुनाव कराता है; राज्य वित्त आयोग हर 5 वर्ष।']},
    { h: 'न्यायपालिका व आयोग', points: [
      'राजस्थान उच्च न्यायालय जोधपुर में, जयपुर खंडपीठ।',
      'RPSC अध्यक्ष/सदस्यों की नियुक्ति राज्यपाल, हटाना राष्ट्रपति (सर्वोच्च न्यायालय जाँच के बाद)।',
      'लोकायुक्त भ्रष्टाचार शिकायतों की जाँच करता है; राज्य मानवाधिकार आयोग जयपुर में।',
      'अनुच्छेद 356 राष्ट्रपति शासन; 352 राष्ट्रीय आपात; 360 वित्तीय आपात।']},
    { h: 'परीक्षा ट्रिक', points: [
      'संशोधन याद रखें: 42वाँ = लघु संविधान, 52वाँ = दल-बदल, 61वाँ = मतदान आयु 18, 86वाँ = शिक्षा अधिकार।',
      'राजस्थान से लोकसभा 25, राज्यसभा 10 सीटें — बार-बार पूछा जाता है।']}
  ]},
  economy: { title: 'अर्थव्यवस्था एवं योजनाएँ — One-Liner', sections: [
    { h: 'कृषि व सिंचाई', points: [
      'इंदिरा गांधी नहर (राजस्थान नहर) सतलुज-व्यास संगम हरिके बैराज से; पश्चिमी राजस्थान की जीवनरेखा।',
      'माही बजाज सागर, जाखम, बीसलपुर (बनास नदी, टोंक — जयपुर पेयजल) प्रमुख परियोजनाएँ।',
      'राजस्थान बाजरा, सरसों, ग्वार उत्पादन में अग्रणी; कृषि मुख्यतः वर्षा-आधारित (मानसून निर्भर)।',
      'खरीफ: बाजरा, ज्वार, मक्का, मूंगफली; रबी: गेहूँ, सरसों, चना, जौ।']},
    { h: 'उद्योग व खनिज', points: [
      'राजस्थान सीमेंट, संगमरमर (मकराना), जस्ता (जावर), तांबा (खेतड़ी), सीसा-जस्ता में प्रसिद्ध।',
      'सांभर झील नमक उत्पादन; डेगाना टंगस्टन; जालोर ग्रेनाइट।',
      'RIICO औद्योगिक क्षेत्र विकसित करता है; RFC लघु उद्योग ऋण; RAJSICO हस्तशिल्प/लघु उद्योग।',
      'भिवाड़ी, अलवर, जयपुर, कोटा प्रमुख औद्योगिक केंद्र; कोटा रसायन/उर्वरक।']},
    { h: 'योजनाएँ (स्थायी तथ्य)', points: [
      'योजना के नाम/राशि बदलती रहती है — परीक्षा से पहले नवीनतम बजट/योजना राशि आधिकारिक स्रोत से जाँचें।',
      'मनरेगा: ग्रामीण परिवार को 100 दिन रोज़गार गारंटी (केंद्र प्रायोजित)।',
      'मुख्यमंत्री चिरंजीवी/आयुष्मान जैसी स्वास्थ्य योजनाएँ नकदरहित इलाज से जुड़ी हैं — वर्तमान स्वरूप जाँचें।',
      'सौर ऊर्जा में राजस्थान अग्रणी; भड़ला (जोधपुर) बड़ा सौर पार्क।']},
    { h: 'परीक्षा ट्रिक', points: [
      'नदी-परियोजना जोड़ी पक्की करें: चंबल-कोटा बैराज, माही-बजाज सागर, बनास-बीसलपुर, सतलुज-इंदिरा गांधी नहर।',
      'खनिज-स्थान: जावर-जस्ता, खेतड़ी-तांबा, मकराना-संगमरमर, सांभर-नमक, डेगाना-टंगस्टन।']}
  ]},
  science: { title: 'सामान्य विज्ञान — ट्रिक्स', sections: [
    { h: 'भौतिकी', points: [
      'SI मात्रक: बल-न्यूटन, कार्य/ऊर्जा-जूल, शक्ति-वॉट, दाब-पास्कल, आवृत्ति-हर्ट्ज़।',
      'v = u + at, s = ut + ½at², v² = u² + 2as — तीन समीकरण पक्के करें।',
      'ओम नियम V = IR; श्रेणी में R जुड़ता है, समांतर में 1/R जुड़ता है।',
      'प्रकाश की चाल निर्वात में 3×10⁸ m/s; ध्वनि की चाल वायु में ~343 m/s, माध्यम चाहिए।']},
    { h: 'रसायन', points: [
      'pH < 7 अम्लीय, = 7 उदासीन, > 7 क्षारीय; मानव रक्त pH ~7.4।',
      'धोने का सोडा Na₂CO₃, खाने का सोडा NaHCO₃, प्लास्टर ऑफ पेरिस CaSO₄·½H₂O।',
      'सबसे हल्की धातु लीथियम, सबसे भारी प्राकृतिक तत्व यूरेनियम; द्रव धातु पारा।',
      'जंग लगना ऑक्सीकरण है; गैल्वनीकरण में जस्ते की परत चढ़ाई जाती है।']},
    { h: 'जीव विज्ञान', points: [
      'कोशिका का पावरहाउस माइटोकॉन्ड्रिया; प्रोटीन संश्लेषण राइबोसोम; प्रकाश संश्लेषण क्लोरोप्लास्ट।',
      'विटामिन: A-दृष्टि, C-स्कर्वी, D-रिकेट्स (धूप), B12-रक्ताल्पता, K-रक्त जमना।',
      'इंसुलिन अग्नाशय से, थायरॉक्सिन थायरॉयड से; रक्त समूह खोज लैंडस्टीनर।',
      'DNA दोहरी कुंडली वॉटसन-क्रिक; मानव गुणसूत्र 46 (23 जोड़े)।']},
    { h: 'परीक्षा ट्रिक', points: [
      'रोग-कारक: मलेरिया-प्लाज्मोडियम (मादा एनाफिलीज़), टीबी-बैक्टीरिया, डेंगू-वायरस (एडीज़)।',
      'मात्रक व आविष्कारक वाले सवाल सबसे ज़्यादा आते हैं — सूची बनाकर दोहराएँ।']}
  ]},
  dsa: { title: 'Data Structures & Algorithms — ट्रिक्स', sections: [
    { h: 'Complexity', points: [
      'Binary Search O(log n), Linear Search O(n), Bubble/Selection/Insertion O(n²), Merge/Quick (avg) O(n log n)।',
      'Stack LIFO (push/pop), Queue FIFO (enqueue/dequeue); Circular Queue में जगह बर्बाद नहीं होती।',
      'Linked List में insertion/deletion O(1) (node पता हो तो), access O(n); Array में access O(1)।',
      'Hashing में average search O(1); collision: chaining या open addressing से सुलझता है।']},
    { h: 'Tree व Graph', points: [
      'BST में inorder traversal sorted क्रम देता है; height h वाले binary tree में अधिकतम 2^(h+1)−1 node।',
      'Traversal: Preorder (Root-L-R), Inorder (L-Root-R), Postorder (L-R-Root)।',
      'BFS queue से, DFS stack/recursion से; Dijkstra shortest path (negative weight नहीं)।',
      'AVL/Red-Black balanced BST हैं — search O(log n) गारंटी।']},
    { h: 'Sorting व Searching', points: [
      'Merge Sort stable + O(n) extra space; Quick Sort in-place, worst O(n²) (pivot खराब हो तो)।',
      'Heap Sort O(n log n), heapify O(n); Counting/Radix तुलना-आधारित नहीं हैं।',
      'Binary Search के लिए data sorted होना अनिवार्य है — सबसे आम trap।',
      'Recursion में base case न हो तो stack overflow।']},
    { h: 'परीक्षा ट्रिक', points: [
      'Postfix/Prefix conversion और stack से expression evaluation हर बार आता है — अभ्यास करें।',
      'n node वाले tree में edges = n−1; complete graph edges = n(n−1)/2।']}
  ]},
  security: { title: 'Network Security — One-Liner', sections: [
    { h: 'मूल अवधारणाएँ', points: [
      'CIA Triad: Confidentiality, Integrity, Availability — सुरक्षा के तीन स्तंभ।',
      'Symmetric encryption एक ही key (AES, DES); Asymmetric में public-private key pair (RSA)।',
      'Hashing one-way है (SHA-256); password plain text में कभी store नहीं, salted hash में।',
      'Digital Signature authenticity + non-repudiation देता है; private key से sign, public से verify।']},
    { h: 'हमले (Attacks)', points: [
      'Phishing: फर्जी ईमेल/साइट से जानकारी चुराना; Ransomware: data lock कर फिरौती।',
      'DoS/DDoS: सेवा बंद करने के लिए भारी traffic; MITM: बीच में बैठकर सुनना/बदलना।',
      'SQL Injection: input में SQL घुसाना — parameterized query से बचाव।',
      'Malware प्रकार: Virus (host चाहिए), Worm (स्वयं फैलता है), Trojan (भेष बदलकर), Spyware।']},
    { h: 'सुरक्षा उपाय', points: [
      'Firewall network traffic filter करता है; IDS घुसपैठ पहचानता, IPS रोकता भी है।',
      'HTTPS = HTTP + TLS encryption; VPN encrypted tunnel बनाता है।',
      '2FA/MFA: password + OTP/biometric — दो अलग कारक।',
      'Backup 3-2-1 नियम: 3 copy, 2 media, 1 offsite।']},
    { h: 'परीक्षा ट्रिक', points: [
      'Port याद रखें: HTTP 80, HTTPS 443, FTP 21, SSH 22, SMTP 25, DNS 53।',
      'Encryption बनाम Hashing: encryption reversible, hashing नहीं — trap सवाल।']}
  ]},
  sad: { title: 'System Analysis & Design — One-Liner', sections: [
    { h: 'SDLC मॉडल', points: [
      'Waterfall: क्रमिक चरण, बदलाव कठिन; Spiral: risk-driven; Agile: छोटे iteration, ग्राहक सहयोग।',
      'Prototype मॉडल में पहले नमूना बनाकर feedback लेते हैं — requirements अस्पष्ट हों तो उपयोगी।',
      'SDLC चरण: Planning → Analysis → Design → Development → Testing → Deployment → Maintenance।',
      'Feasibility: Technical, Economic, Operational, Legal — चारों जाँचें।']},
    { h: 'DFD व ER Diagram', points: [
      'DFD में process (गोला), data flow (तीर), data store, external entity (आयत)।',
      'Context Diagram = Level-0 DFD, पूरा system एक process।',
      'ER Diagram: Entity (आयत), Attribute (अंडाकार), Relationship (हीरा)।',
      'Data Dictionary सभी data elements की परिभाषा रखता है।']},
    { h: 'Testing व Maintenance', points: [
      'Unit → Integration → System → Acceptance testing क्रम।',
      'Black Box: अंदर का code देखे बिना; White Box: code path जाँचकर।',
      'Alpha testing developer स्थल पर, Beta असली users के पास।',
      'Maintenance प्रकार: Corrective, Adaptive, Perfective, Preventive।']},
    { h: 'परीक्षा ट्रिक', points: [
      'Coupling कम + Cohesion ज़्यादा = अच्छा design — उल्टा trap आता है।',
      'CASE tools SDLC को automate करते हैं; UML object-oriented modeling की भाषा है।']}
  ]},
  web: { title: 'Internet, Web & IoT — One-Liner', sections: [
    { h: 'Web मूलभूत', points: [
      'HTTP stateless protocol है; cookie/session से state बनाए रखते हैं।',
      'URL के भाग: protocol://domain/path?query — DNS domain को IP में बदलता है।',
      'HTML structure, CSS presentation, JavaScript behavior — तीनों की भूमिका अलग।',
      'GET data माँगता है, POST भेजता है; 404 Not Found, 500 Server Error।']},
    { h: 'Internet सेवाएँ', points: [
      'IPv4 32-bit, IPv6 128-bit; MAC address 48-bit, NIC पर स्थायी।',
      'Email protocol: SMTP भेजना, POP3/IMAP प्राप्त करना।',
      'Cloud मॉडल: SaaS (software), PaaS (platform), IaaS (infrastructure)।',
      'Browser rendering engine HTML/CSS को पेज में बदलता है।']},
    { h: 'IoT', points: [
      'IoT = sensors + connectivity + data processing; स्मार्ट मीटर, कृषि sensor उदाहरण।',
      'RFID radio wave से पहचान; NFC बहुत कम दूरी (कुछ cm) संपर्क।',
      'MQTT हल्का messaging protocol — IoT devices में आम।',
      'Edge computing data को source के पास process करता है, latency घटती है।']},
    { h: 'परीक्षा ट्रिक', points: [
      'WWW के आविष्कारक Tim Berners-Lee; पहला web browser WorldWideWeb।',
      'Static बनाम Dynamic website: dynamic database से content बनाता है।']}
  ]},
  pedagogy: { title: 'शिक्षाशास्त्र (Pedagogy) — ट्रिक्स', sections: [
    { h: 'अधिगम सिद्धांत', points: [
      'पावलोव: शास्त्रीय अनुबंधन (कुत्ता-घंटी); स्किनर: क्रियाप्रसूत अनुबंधन (पुरस्कार/दंड)।',
      'थॉर्नडाइक: प्रयत्न-त्रुटि, तत्परता/अभ्यास/प्रभाव के नियम।',
      'पियाजे: संज्ञानात्मक विकास चरण; वायगोत्स्की: ZPD व सामाजिक अधिगम।',
      'ब्लूम taxonomy: Remember → Understand → Apply → Analyze → Evaluate → Create।']},
    { h: 'बाल विकास', points: [
      'विकास क्रम: शैशव → बाल्यावस्था → किशोरावस्था; विकास सिर से पैर (cephalocaudal) दिशा में।',
      'व्यक्तिगत भिन्नता: हर बच्चा अलग गति से सीखता है — शिक्षण उसी अनुसार।',
      'खेल-आधारित अधिगम छोटे बच्चों के लिए सबसे प्रभावी।',
      'समावेशी शिक्षा: विशेष आवश्यकता वाले बच्चे सामान्य कक्षा में, उचित सहायता के साथ।']},
    { h: 'शिक्षण विधियाँ व मूल्यांकन', points: [
      'CCE: सतत व व्यापक मूल्यांकन; Formative सीखने के दौरान, Summative अंत में।',
      'ICT शिक्षण: कंप्यूटर/प्रोजेक्टर से दृश्य-श्रव्य अनुभव, अमूर्त concept स्पष्ट।',
      'Lesson plan के भाग: उद्देश्य, पूर्व ज्ञान, प्रस्तुतीकरण, मूल्यांकन, गृहकार्य।',
      'प्रश्न कौशल: खुले प्रश्न सोच बढ़ाते हैं, बंद प्रश्न तथ्य जाँचते हैं।']},
    { h: 'परीक्षा ट्रिक', points: [
      'सिद्धांत-नाम जोड़ी पक्की करें: पावलोव-कुत्ता, स्किनर-बॉक्स, कोहलर-सूझ (चिंपैंजी), गार्डनर-बहु बुद्धि।',
      'NEP 2020: 5+3+3+4 संरचना — वर्तमान प्रश्नों में आम।']}
  ]},
  district: { title: 'जिला विशेष — One-Liner', sections: [
    { h: 'प्रसिद्ध जिले', points: [
      'जयपुर: गुलाबी शहर, हवा महल, आमेर किला, जंतर-मंतर (UNESCO)।',
      'जोधपुर: नीला शहर, मेहरानगढ़ किला, उम्मेद भवन।',
      'उदयपुर: झीलों का शहर, सिटी पैलेस, पिछोला झील।',
      'जैसलमेर: स्वर्ण नगरी, सोनार किला, थार मरुस्थल, सम सैंड ड्यून्स।']},
    { h: 'ऐतिहासिक स्थान', points: [
      'चित्तौड़गढ़: विजय स्तंभ (राणा कुंभा), कीर्ति स्तंभ, पद्मिनी महल।',
      'अजमेर: ख्वाजा मोइनुद्दीन चिश्ती दरगाह, अढ़ाई दिन का झोपड़ा, आनासागर।',
      'बीकानेर: जूनागढ़ किला, करणी माता मंदिर (देशनोक, चूहों का मंदिर)।',
      'कोटा: चंबल नदी, कोटा बैराज, शिक्षा नगरी।']},
    { h: 'विशेष पहचान', points: [
      'मकराना (नागौर): सफेद संगमरमर, ताजमहल में प्रयुक्त।',
      'सांभर (जयपुर): खारी झील, नमक उत्पादन।',
      'रणथंभौर (सवाई माधोपुर): बाघ अभयारण्य; केवलादेव (भरतपुर): पक्षी विहार (UNESCO)।',
      'माउंट आबू (सिरोही): राजस्थान का एकमात्र हिल स्टेशन, दिलवाड़ा जैन मंदिर।']},
    { h: 'परीक्षा ट्रिक', points: [
      'जिला-उपनाम जोड़ी सबसे ज़्यादा पूछी जाती है: गुलाबी-जयपुर, नीला-जोधपुर, स्वर्ण-जैसलमेर, झील-उदयपुर।',
      'नए जिलों की संख्या/सीमा बदल सकती है — ज़िला-गणना वाले तथ्य नवीनतम अधिसूचना से जाँचें।']}
  ]},
  law: {
    title: 'महिला/बाल अधिकार एवं कानून — पुलिस कांस्टेबल Part B',
    sections: [
      { h: 'संविधान: महिला-बाल प्रावधान', points: [
        'अनुच्छेद 14: विधि के समक्ष समता; 15(3): महिलाओं व बच्चों के लिए विशेष उपबंध की छूट; 16: लोक नियोजन में अवसर की समता।',
        'अनुच्छेद 21: प्राण व दैहिक स्वतंत्रता; 21A: 6–14 वर्ष के बच्चों को निःशुल्क व अनिवार्य शिक्षा (86वाँ संशोधन, 2002)।',
        'अनुच्छेद 23: मानव तस्करी व बलात् श्रम निषेध; 24: 14 वर्ष से कम आयु के बच्चों का कारखानों/खतरनाक कार्यों में नियोजन निषेध।',
        'अनुच्छेद 39(d): समान कार्य हेतु समान वेतन; 39(e): श्रमिकों व बच्चों के स्वास्थ्य की रक्षा; 39(f): बच्चों को स्वस्थ विकास के अवसर।',
        'अनुच्छेद 42: कार्य की न्यायसंगत व मानवोचित दशाएँ और प्रसूति सहायता; 51A(k): 6–14 वर्ष के बच्चे को शिक्षा का अवसर देना अभिभावक का कर्तव्य।',
        'अनुच्छेद 243D/243T: पंचायतों व नगरपालिकाओं में महिलाओं हेतु आरक्षण (कम से कम एक-तिहाई)।']},
      { h: 'प्रमुख कानून (वर्ष सहित)', points: [
        'POCSO अधिनियम, 2012: बच्चों के विरुद्ध यौन अपराधों से संरक्षण; बालक = 18 वर्ष से कम आयु।',
        'किशोर न्याय (बालकों की देखरेख और संरक्षण) अधिनियम, 2015: विधि-विवादित व देखरेख-आवश्यक बच्चों हेतु; बाल कल्याण समिति (CWC) व किशोर न्याय बोर्ड (JJB)।',
        'बाल श्रम (प्रतिषेध और विनियमन) अधिनियम, 1986 (संशोधन 2016): 14 वर्ष से कम आयु के बच्चों के नियोजन पर सामान्य रोक।',
        'RTE अधिनियम, 2009: 6–14 वर्ष के बच्चों को निःशुल्क व अनिवार्य शिक्षा का अधिकार (1 अप्रैल 2010 से प्रभावी)।',
        'घरेलू हिंसा से महिला संरक्षण अधिनियम, 2005: संरक्षण अधिकारी व सेवा प्रदाता; निवास व संरक्षण आदेश का प्रावधान।',
        'कार्यस्थल पर महिला यौन उत्पीड़न (POSH) अधिनियम, 2013: आंतरिक शिकायत समिति (ICC) अनिवार्य।',
        'बाल विवाह प्रतिषेध अधिनियम, 2006: विवाह हेतु न्यूनतम आयु — लड़की 18 वर्ष, लड़का 21 वर्ष।',
        'दहेज प्रतिषेध अधिनियम, 1961: दहेज लेना-देना दंडनीय; मातृत्व लाभ अधिनियम, 1961: प्रसूति अवकाश संबंधी संरक्षण।']},
      { h: 'हेल्पलाइन व संस्थान', points: [
        'महिला हेल्पलाइन: 181; चाइल्ड हेल्पलाइन: 1098; आपातकालीन नंबर: 112; साइबर अपराध हेल्पलाइन: 1930।',
        'वन स्टॉप सेंटर (सखी): हिंसा-प्रभावित महिलाओं को एक ही स्थान पर चिकित्सा, कानूनी व मनोवैज्ञानिक सहायता।',
        'राष्ट्रीय महिला आयोग: सांविधिक निकाय (1992); राष्ट्रीय बाल अधिकार संरक्षण आयोग (NCPCR): 2007 में गठित।',
        'बेटी बचाओ बेटी पढ़ाओ: लिंगानुपात सुधार व बालिका शिक्षा हेतु केंद्र सरकार की पहल।']},
      { h: 'परीक्षा ट्रिक', points: [
        'अनुच्छेद-जोड़ी पक्की करें: 39(d)=समान वेतन, 42=प्रसूति सहायता, 24=बाल श्रम निषेध, 21A=शिक्षा।',
        'वर्ष-क्रम याद रखें: दहेज 1961 → बाल श्रम 1986 → घरेलू हिंसा 2005 → बाल विवाह 2006 → RTE 2009 → POCSO 2012 → POSH 2013 → JJ Act 2015।',
        'आयु-trap: POCSO/JJ में बालक 18 से कम; RTE 6–14; अनुच्छेद 24 में 14 से कम — विकल्पों में आयु ध्यान से देखें।']}
    ]},
  current: {
    title: 'करेंट अफेयर्स — पढ़ने की रणनीति',
    sections: [
      { h: 'वजन (Syllabus Weightage)', points: [
        'सबसे ज़्यादा राजस्थान: योजनाएँ, पुरस्कार, नियुक्तियाँ, खेल, IT/digital पहल।',
        'फिर भारत: राष्ट्रीय पुरस्कार, खेल, विज्ञान/अंतरिक्ष, डिजिटल इंडिया।',
        'थोड़ा विश्व: Nobel/बड़े पुरस्कार, विश्व खेल, शिखर सम्मेलन, AI/IT विकास।']},
      { h: 'Expiry नियम', points: [
        'केवल पिछले 6–8 माह के तथ्य परीक्षा में काम के हैं; हर प्रश्न पर माह tag है।',
        'हर हफ़्ते पुराने (>8 माह) प्रश्न हटाकर नए जुड़ते हैं — ताज़ा टेस्ट ही दें।']},
      { h: 'परीक्षा ट्रिक', points: [
        'तथ्य को माह + श्रेणी (योजना/पुरस्कार/खेल/नियुक्ति) से जोड़कर याद करें।',
        'संख्या वाले तथ्य (राशि, रैंक, प्रतिशत) सबसे ज़्यादा trap बनते हैं — विकल्पों के करीब के अंक देखें।']}
    ]},
  hindi: {
    title: 'सामान्य हिंदी — पटवार खंड 3',
    sections: [
      { h: 'व्याकरण के पक्के बिंदु', points: [
        'संधि: स्वर (दीर्घ/गुण/वृद्धि/यण/अयादि), व्यंजन, विसर्ग — विच्छेद में मूल शब्द पहचानें।',
        'समास: अव्ययीभाव (यथाशक्ति), तत्पुरुष (राजपुत्र), द्वंद्व (माता-पिता), द्विगु (त्रिलोक), कर्मधारय (नीलकमल), बहुव्रीहि (दशानन)।',
        'उपसर्ग/प्रत्यय: अति-, अनु-, उप-, प्रति-; -ता, -पन, -आहट, -इक (इतिहास+इक=ऐतिहासिक)।',
        'कारक चिह्न: ने (कर्ता), को (कर्म/संप्रदान), से (करण/अपादान), का/की/के (संबंध), में/पर (अधिकरण)।']},
      { h: 'शब्द-ज्ञान', points: [
        'पर्यायवाची/विलोम/अनेकार्थक/समश्रुत भिन्नार्थक (अंश-अंस, कुल-कूल)।',
        'तत्सम-तद्भव: अग्नि→आग, हस्त→हाथ, ग्राम→गाँव, कर्म→काम।',
        'मुहावरे: आँखों का तारा, ईद का चाँद, ऊँट के मुँह में जीरा — अर्थ सहित याद करें।']},
      { h: 'परीक्षा ट्रिक', points: [
        'शुद्ध-अशुद्ध में मात्रा (ि/ी, ु/ू), अनुस्वार-चंद्रबिंदु और रेफ़ (कर्म/क्रम) सबसे ज़्यादा trap हैं।',
        'वाक्य-शुद्धि में कर्ता-क्रिया लिंग/वचन मेल पहले जाँचें।']}
    ]},
  english: {
    title: 'General English — Patwar Section 3',
    sections: [
      { h: 'Grammar core', points: [
        'Tenses: time marker first (yesterday→past, since/for→perfect continuous, tomorrow→future).',
        'Subject-verb agreement: each/everyone = singular; either...or = verb agrees with nearer subject.',
        'Articles: a/an by sound (an hour, a university); the for unique/specific (the Ganga, the sun).',
        'Prepositions fixed pairs: good at, afraid of, depend on, married to, senior to.']},
      { h: 'Vocabulary', points: [
        'Synonym/antonym, one-word substitution, idioms (break the ice, once in a blue moon).',
        'Spelling traps: occurrence, separate, necessary, accommodation, committee.']},
      { h: 'Exam trick', points: [
        'Error-spotting: check verb form and preposition first.',
        'Comprehension: read questions before passage; answer from text, not general knowledge.']}
    ]},
  itdev: {
    title: 'IT Developments — One-liner नोट्स',
    sections: [
      { h: 'मुख्य अवधारणाएँ', points: [
        'Cloud: IaaS = बुनियादी ढाँचा, PaaS = मंच, SaaS = तैयार सॉफ़्टवेयर सेवा।',
        'IoT = वस्तुओं का इंटरनेट से जुड़ाव; AI/ML में मशीन डेटा से सीखती है।',
        'Blockchain = वितरित, छेड़छाड़-रोधी बहीखाता; हर block पिछले से hash द्वारा जुड़ा।',
        'Trap: 5G/6G, AI मॉडल और सरकारी पोर्टल के नाम तारीख़ के साथ बदलते हैं — वर्तमान तथ्य ताज़ा आँकड़ों से जाँचें।']},
      { h: 'सरकारी डिजिटल पहल', points: [
        'Digital India, UMANG, DigiLocker, e-Sign — नागरिक सेवाओं के डिजिटल मंच।',
        'राजस्थान: SSO ID से राज्य सेवाएँ; e-Mitra सेवा केंद्र।']}
    ]
  },
  revenue: {
    title: 'भूमि अभिलेख एवं राजस्व — पटवार कार्य-ज्ञान (पूरक)',
    sections: [
      { h: 'मुख्य अभिलेख', points: [
        'खसरा: प्रत्येक भूखंड (खेत) का नंबर, क्षेत्रफल व फसल का अभिलेख।',
        'खतौनी/जमाबंदी: खातेदार (काश्तकार) के अधिकारों का अभिलेख — किसके नाम कितनी भूमि है।',
        'गिरदावरी: प्रत्येक फसल मौसम (खरीफ/रबी/जायद) में बोई फसल का खेत-वार निरीक्षण व प्रविष्टि।',
        'नामांतरण (Mutation/दाखिल-खारिज): विक्रय/विरासत/दान पर अभिलेख में नाम परिवर्तन।',
        'नक्शा (शजरा): ग्राम का भूखंड-वार मानचित्र; खसरा नंबर नक्शे से मिलान होता है।']},
      { h: 'प्रशासनिक ढाँचा', points: [
        'पटवार हल्का → गिरदावर सर्किल → तहसील → उपखंड → जिला; पटवारी राजस्व विभाग का ग्राम-स्तरीय कर्मचारी है।',
        'राजस्थान भू-राजस्व अधिनियम, 1956: भू-अभिलेख व राजस्व प्रशासन का मुख्य अधिनियम।',
        'राजस्थान काश्तकारी अधिनियम, 1955: काश्तकारों के अधिकारों से संबंधित।']},
      { h: 'माप-इकाइयाँ व ट्रिक', points: [
        '1 हेक्टेयर = 10,000 वर्ग मीटर; 1 एकड़ ≈ 4,047 वर्ग मीटर। बीघा का मान क्षेत्र अनुसार भिन्न हो सकता है — प्रश्न की इकाई ध्यान से देखें।',
        'Trap: खसरा = भूखंड का अभिलेख, खतौनी/जमाबंदी = स्वामित्व का अभिलेख — दोनों उलटकर विकल्प दिए जाते हैं।']}
    ]},
});
