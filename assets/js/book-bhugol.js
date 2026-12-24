/* Rajasthan Bhugol Book (First Edition) — PDF download, chunks lazy-load hote hain */
(function(){
'use strict';
var btn=document.getElementById('book-bhugol-btn'); if(!btn)return;
var status=document.getElementById('book-bhugol-status');
var TOTAL=8, loading=false;
function loadPart(i){
 return new Promise(function(resolve,reject){
  if(window.BOOK_BHUGOL_PARTS&&window.BOOK_BHUGOL_PARTS[i])return resolve();
  var s=document.createElement('script');
  s.src='data/book-bhugol-'+i+'.js?' + (window.SITE_VER || 'v158') + '';
  s.onload=resolve; s.onerror=reject;
  document.head.appendChild(s);
 });
}
btn.onclick=function(){
 if(loading)return; loading=true; btn.disabled=true;
 var chain=Promise.resolve();
 for(var i=1;i<=TOTAL;i++){(function(n){
  chain=chain.then(function(){ if(status)status.textContent='Book load ho rahi hai… hissa '+n+'/'+TOTAL; return loadPart(n); });
 })(i);}
 chain.then(function(){
  var b64=''; for(var i=1;i<=TOTAL;i++)b64+=window.BOOK_BHUGOL_PARTS[i];
  var bin=atob(b64), bytes=new Uint8Array(bin.length);
  for(var j=0;j<bin.length;j++)bytes[j]=bin.charCodeAt(j);
  var url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
  var a=document.createElement('a');
  a.href=url; a.download='Rajasthan_Bhugol_Book_First_Edition.pdf';
  document.body.appendChild(a); a.click(); a.remove();
  if(status)status.textContent='Download shuru ho gaya — Rajasthan Bhugol Book, First Edition (100 page).';
  loading=false; btn.disabled=false;
 }).catch(function(){
  if(status)status.textContent='Load nahi hua — internet check karke dobara try karo.';
  loading=false; btn.disabled=false;
 });
};
})();
