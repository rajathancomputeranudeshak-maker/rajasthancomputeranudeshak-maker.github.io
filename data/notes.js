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
  }
};
