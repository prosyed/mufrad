const wheelSurahs = [ "1. Al Fatihah", "2. Al Baqarah", "3. Ali 'Imran", "4. An Nisa", "5. Al Ma'idah", "6. Al An'am", "7. Al A'raf", "8. Al Anfal", "9. At Tawbah", "10. Yunus", "11. Hud", "12. Yusuf", "13. Ar Ra'd", "14. Ibrahim", "15. Al Hijr", "16. An Nahl", "17. Al Isra", "18. Al Kahf", "19. Maryam", "20. Ta Ha", "21. Al Anbiya", "22. Al Hajj", "23. Al Mu'minun", "24. An Nur", "25. Al Furqan", "26. Ash Shu'ara", "27. An Naml", "28. Al Qasas", "29. Al 'Ankabut", "30. Ar Rum", "31. Luqman", "32. As Sajdah", "33. Al Ahzab", "34. Saba", "35. Fatir", "36. Ya Sin", "37. As Saffat", "38. Sad", "39. Az Zumar", "40. Ghafir", "41. Fussilat", "42. Ash Shura", "43. Az Zukhruf", "44. Ad Dukhan", "45. Al Jathiyah", "46. Al Ahqaf", "47. Muhammad", "48. Al Fath", "49. Al Hujurat", "50. Qaf", "51. Adh Dhariyat", "52. At Tur", "53. An Najm", "54. Al Qamar", "55. Ar Rahman", "56. Al Waqi'ah", "57. Al Hadid", "58. Al Mujadilah", "59. Al Hashr", "60. Al Mumtahanah", "61. As Saff", "62. Al Jumu'ah", "63. Al Munafiqun", "64. At Taghabun", "65. At Talaq", "66. At Tahrim", "67. Al Mulk", "68. Al Qalam", "69. Al Haqqah", "70. Al Ma'arij", "71. Nuh", "72. Al Jinn", "73. Al Muzzammil", "74. Al Muddaththir", "75. Al Qiyamah", "76. Al Insan", "77. Al Mursalat", "78. An Naba", "79. An Nazi'at", "80. 'Abasa", "81. At Takwir", "82. Al Infitar", "83. Al Mutaffifin", "84. Al Inshiqaq", "85. Al Buruj", "86. At Tariq", "87. Al A'la", "88. Al Ghashiyah", "89. Al Fajr", "90. Al Balad", "91. Ash Shams", "92. Al Layl", "93. Ad Duha", "94. Ash Sharh", "95. At Tin", "96. Al 'Alaq", "97. Al Qadr", "98. Al Bayyinah", "99. Az Zalzalah", "100. Al 'Adiyat", "101. Al Qari'ah", "102. At Takathur", "103. Al 'Asr", "104. Al Humazah", "105. Al Fil", "106. Quraysh", "107. Al Ma'un", "108. Al Kawthar", "109. Al Kafirun", "110. An Nasr", "111. Al Masad", "112. Al Ikhlas", "113. Al Falaq", "114. An Nas" ];

const wheel=document.getElementById("wheel");
const card=document.getElementById("card");
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
wheel.innerHTML='<div class="pad"></div>'+wheelSurahs.map((o,i)=>`<div class="item" role="option" id="o${i}"><span>${o}</span></div>`).join("")+'<div class="pad"></div>';
const items=[...wheel.querySelectorAll(".item")];
let current=0,queued=false;
const row=()=>items[0].offsetHeight;

function paint(){
  queued=false;
  if(!row()) return; // wheel is hidden (display:none) -> nothing to measure
  const pos=wheel.scrollTop/row();
  current=Math.max(0,Math.min(items.length-1,Math.round(pos)));
  items.forEach((el,i)=>{
    const d=i-pos,a=Math.abs(d),s=el.firstChild;
    s.style.transform=`perspective(600px) rotateX(${calm?0:Math.max(-60,Math.min(60,-d*20))}deg) scale(${Math.max(.5,1-Math.min(a,1)*.38-Math.max(0,a-1)*.06)})`;
    s.style.opacity=Math.max(.08,1-Math.min(a,1)*.55-Math.max(0,a-1)*.15);
    el.setAttribute("aria-selected",i===current);
  });
  wheel.setAttribute("aria-activedescendant","o"+current);
}

const go=i=>wheel.scrollTo({top:Math.max(0,Math.min(items.length-1,i))*row(),behavior:calm?"auto":"smooth"});

/* ---------- Views ---------- */

// surah: 1-114, ayah: optional integer
function goTo(surah, ayah){
  wheel.style.display="none";
  const file=String(surah).padStart(3,"0")+".json";
  const name=wheelSurahs[surah-1].replace(/^\d+\.\s*/,""); // drop the "58. " prefix
  card.innerHTML=`<p class="file">${file}</p><h1>${name}</h1>`+(ayah!==undefined?`<p class="ayah">Ayah ${ayah}</p>`:"");
  card.style.display="block";
}

function showHome(){
  card.style.display="none";
  card.innerHTML="";
  wheel.style.display="";          // back to whatever your CSS says
  wheel.scrollTop=current*row();   // restore position (browsers can reset it while hidden)
  paint();
  wheel.focus();
}

/* ---------- Routing ---------- */

// ?surah=1..114  or  ?surah=1..114&ayah=xx  -> goTo; anything else -> home
function route(){
  const p=new URLSearchParams(location.search);
  const s=p.get("surah"), a=p.get("ayah");
  const surah=/^[1-9]\d{0,2}$/.test(s||"")?+s:0;
  if(surah>=1&&surah<=114) goTo(surah, /^\d+$/.test(a||"")?+a:undefined);
  else showHome();
}

// Called when a wheel option is clicked (or Enter/Space is pressed): i is 0-based
function onSelect(i){
  history.pushState(null,"","?surah="+(i+1)); // no ayah from the wheel
  goTo(i+1);
}

/* ---------- Events ---------- */

wheel.addEventListener("scroll",()=>{if(!queued){queued=true;requestAnimationFrame(paint)}},{passive:true});
items.forEach((el,i)=>el.addEventListener("click",()=>{
  if(i===current) onSelect(i); else go(i);
}));
wheel.addEventListener("keydown",e=>{
  const to={ArrowUp:current-1,ArrowDown:current+1,Home:0,End:items.length-1}[e.key];
  if(to!==undefined){e.preventDefault();go(to)}
  if(e.key==="Enter"||e.key===" "){e.preventDefault();onSelect(current)}
});
addEventListener("resize",paint);
addEventListener("popstate",route); // back/forward buttons

card.style.display="none"; // hidden by default
route();                   // decide what to show from the URL