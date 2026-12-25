/* 1-Page Revision: 80/20 notes ke har vishay ka ek page (section ke pehle
   points, ghana layout). Print-friendly. */
(function(){'use strict';
var notes={};Object.assign(notes,window.NOTES||{});Object.assign(notes,window.NOTES_INDIA||{});
var sel=document.getElementById('rev-subject'), page=document.getElementById('rev-page');
if(!sel||!page)return;
var keys=Object.keys(notes).filter(function(k){return notes[k]&&notes[k].sections&&notes[k].sections.length;});
sel.innerHTML=keys.map(function(k){return '<option value="'+k+'">'+window.esc(notes[k].title||k)+'</option>';}).join('');
function render(){
 var n=notes[sel.value]; if(!n)return;
 var total=0;
 var html='<article class="panel one-page"><h2>'+window.esc(n.title||sel.value)+' — 1-Page Revision</h2>';
 n.sections.forEach(function(sec){
  var pts=(sec.points||[]).slice(0,4); total+=pts.length;
  html+='<h3>'+window.esc(sec.h)+'</h3><ul>'+pts.map(function(p){
   return '<li>'+window.esc(p)+'</li>';}).join('')+'</ul>';
 });
 html+='<p class="sub">कुल '+total+' मुख्य बिंदु, '+n.sections.length+' खंड — पूरा विवरण 80/20 नोट्स में। • <b>© Vishal Vaishnav • Rajasthan PYQ • rajasthanpyq.dpdns.org • Telegram: t.me/rajasthanpyqv</b> • सब कुछ FREE</p></article>';
 page.innerHTML=html;
}
sel.onchange=render; render();
})();
