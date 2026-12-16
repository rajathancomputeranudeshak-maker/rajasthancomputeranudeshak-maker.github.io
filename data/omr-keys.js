/* CET (स्नातक स्तर) OMR Checker — answer keys.
   कुंजी सिर्फ़ आधिकारिक RSSB provisional/final key से, shift + paper code +
   booklet symbol के हिसाब से भरी जाएगी। एक भी कुंजी अंदाज़ से नहीं।
   Key का प्रारूप (जब RSSB key आए):
     keys: {
       "2027-01-16|shift1|PAPERCODE|SYMBOL": {
         label: "16 जनवरी 2027, Shift-1, पेपर कोड ..., Symbol ...",
         source: "RSSB provisional answer key (तिथि)",
         updated: "YYYY-MM-DD",
         answers: "ABCDE..."   // ठीक 150 अक्षर, प्रश्न 1 से 150 के क्रम में
         deleted: [12, 45]      // हटाए गए प्रश्न (हों तो), वरना []
       }
     }
   Symbol "*" तभी लिखें जब RSSB key सभी symbol के लिए एक ही क्रम की हो
   और यह जाँचकर पक्का किया गया हो।
   RSSB key संशोधित हो तो answers बदलकर updated तिथि और source में
   "संशोधित (Updated) key" साफ़ लिखें। */
window.OMR_KEYS = {
  exam: 'राजस्थान CET (स्नातक स्तर) 2026',
  examDates: [
    { value: '2027-01-16', label: '16 जनवरी 2027' },
    { value: '2027-01-17', label: '17 जनवरी 2027' },
    { value: '2027-01-18', label: '18 जनवरी 2027' }
  ],
  status: 'pending', /* 'pending' = key अभी नहीं आई; key भरने पर 'live' */
  updated: null,
  keys: {}
};
