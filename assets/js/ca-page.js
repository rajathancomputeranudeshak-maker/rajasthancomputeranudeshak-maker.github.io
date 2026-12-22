/* Current Affairs page: month-wise tests + 5 mixed mocks, data/tests.js se. */
(function(){'use strict';
var tests=window.TESTS||[];
var months=tests.filter(function(t){return /^ca-\d{4}-\d\d$/.test(t.id);})
 .sort(function(a,b){return b.id.localeCompare(a.id);});
var mixed=tests.filter(function(t){return /^ca-mixed-\d$/.test(t.id);});
var hn=document.getElementById('ca-hero-note');
if(hn)hn.textContent=(window.caNote?window.caNote():'करेंट अफेयर्स')+' • राजस्थान + भारत, World करेंट अफेयर्स नहीं।';
var m=document.getElementById('ca-months');
if(m)m.innerHTML=months.length?months.map(window.testCard).join(''):'<div class="empty">अभी कोई महीना टेस्ट नहीं है।</div>';
var x=document.getElementById('ca-mixed');
if(x)x.innerHTML=mixed.length?mixed.map(window.testCard).join(''):'<div class="empty">Mixed Mock जल्द आएँगे।</div>';
})();
