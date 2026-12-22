const allSurahs = [ "1. Al Fatihah", "2. Al Baqarah", "3. Ali 'Imran", "4. An Nisa", "5. Al Ma'idah", "6. Al An'am", "7. Al A'raf", "8. Al Anfal", "9. At Tawbah", "10. Yunus", "11. Hud", "12. Yusuf", "13. Ar Ra'd", "14. Ibrahim", "15. Al Hijr", "16. An Nahl", "17. Al Isra", "18. Al Kahf", "19. Maryam", "20. Ta Ha", "21. Al Anbiya", "22. Al Hajj", "23. Al Mu'minun", "24. An Nur", "25. Al Furqan", "26. Ash Shu'ara", "27. An Naml", "28. Al Qasas", "29. Al 'Ankabut", "30. Ar Rum", "31. Luqman", "32. As Sajdah", "33. Al Ahzab", "34. Saba", "35. Fatir", "36. Ya Sin", "37. As Saffat", "38. Sad", "39. Az Zumar", "40. Ghafir", "41. Fussilat", "42. Ash Shura", "43. Az Zukhruf", "44. Ad Dukhan", "45. Al Jathiyah", "46. Al Ahqaf", "47. Muhammad", "48. Al Fath", "49. Al Hujurat", "50. Qaf", "51. Adh Dhariyat", "52. At Tur", "53. An Najm", "54. Al Qamar", "55. Ar Rahman", "56. Al Waqi'ah", "57. Al Hadid", "58. Al Mujadilah", "59. Al Hashr", "60. Al Mumtahanah", "61. As Saff", "62. Al Jumu'ah", "63. Al Munafiqun", "64. At Taghabun", "65. At Talaq", "66. At Tahrim", "67. Al Mulk", "68. Al Qalam", "69. Al Haqqah", "70. Al Ma'arij", "71. Nuh", "72. Al Jinn", "73. Al Muzzammil", "74. Al Muddaththir", "75. Al Qiyamah", "76. Al Insan", "77. Al Mursalat", "78. An Naba", "79. An Nazi'at", "80. 'Abasa", "81. At Takwir", "82. Al Infitar", "83. Al Mutaffifin", "84. Al Inshiqaq", "85. Al Buruj", "86. At Tariq", "87. Al A'la", "88. Al Ghashiyah", "89. Al Fajr", "90. Al Balad", "91. Ash Shams", "92. Al Layl", "93. Ad Duha", "94. Ash Sharh", "95. At Tin", "96. Al 'Alaq", "97. Al Qadr", "98. Al Bayyinah", "99. Az Zalzalah", "100. Al 'Adiyat", "101. Al Qari'ah", "102. At Takathur", "103. Al 'Asr", "104. Al Humazah", "105. Al Fil", "106. Quraysh", "107. Al Ma'un", "108. Al Kawthar", "109. Al Kafirun", "110. An Nasr", "111. Al Masad", "112. Al Ikhlas", "113. Al Falaq", "114. An Nas" ];

let g = {};

const wheel = document.getElementById("wheel");
const card = document.getElementById("card");
const prev = document.getElementById("prev");
const next = document.getElementById("next");

let viewId = 0;
let listingPromise;
let items = [];
let current = 0, queued = false;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const row = () => items[0].offsetHeight;

async function loadSurahNumbers() {
    const response = await fetch("/quran/listing.txt");
    if (!response.ok) throw new Error(`Could not load surah listing (HTTP ${response.status})`);

    return (await response.text())
        .trim()
        .split(/\s+/)
        .map(Number)
        .filter(n => Number.isInteger(n) && n >= 1 && n <= allSurahs.length);
}

function initWheel(surahNumbers) {
    const wheelSurahs = surahNumbers.map(n => allSurahs[n - 1]);
    wheel.innerHTML = '<div class="pad"></div>' + wheelSurahs.map((name, i) =>
        `<div class="item" role="option" id="o${i}"><span>${name}</span></div>`
    ).join("") + '<div class="pad"></div>';
    items = [...wheel.querySelectorAll(".item")];

    function onSelect(i) {
        const surah = surahNumbers[i];
        history.pushState(null, "", "?surah=" + surah);
        goTo(surah);
    }

    wheel.addEventListener("scroll", () => {
        if (!queued) {
            queued = true;
            requestAnimationFrame(paint);
        }
    }, { passive: true });

    items.forEach((el, i) => el.addEventListener("click", () => {
        if (i === current) onSelect(i);
        else go(i);
    }));

    wheel.addEventListener("keydown", e => {
        const to = { ArrowUp: current - 1, ArrowDown: current + 1, Home: 0, End: items.length - 1 }[e.key];
        if (to !== undefined) {
            e.preventDefault();
            go(to);
        }
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect(current);
        }
    });
    addEventListener("resize", paint);
}

function paint(){
    queued=false;
    if(!row()) return;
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

const go = i => wheel.scrollTo({top:Math.max(0,Math.min(items.length-1,i))*row(),behavior:calm?"auto":"smooth"});

function formatMorphology(m = {}) {
    const abbr = {
        // Case
        nominative: "NOM",
        accusative: "ACC",
        genitive: "GEN",

        // Conjugation
        perfect: "PERF",
        imperfect: "IMPF",
        imperative: "IMPV",

        // Voice
        active: "ACT",
        passive: "PASS",

        // Person
        1: "1ST",
        2: "2ND",
        3: "3RD",

        // Number
        singular: "SIN",
        dual: "DUAL",
        plural: "PLU",

        // Gender
        masculine: "MASC",
        feminine: "FEM",

        // Mood
        indicative: "IND",
        subjunctive: "SUBJ",
        jussive: "JUSS"
    };

    return [
        abbr[m.case],
        abbr[m.conjugation],
        abbr[m.voice],
        abbr[m.person],
        abbr[m.number],
        abbr[m.gender],
        abbr[m.mood],
        m.construct === true ? "CST" : null
    ].filter(Boolean).join(" - ");
}

function highlightVerse(verse, word, stem, wordInVerse) {
    const sideWidth = 50; // Maximum pixels on EACH side

    const normalize = str => str
        .replace(/[\u0640\u0670]/g, "")
        .normalize("NFC");

    const parts = verse.split(/(\S+)/u);
    const index = 2 * wordInVerse - 1;
    const original = parts[index];

    if (!original) return "";

    // Measure rendered text width
    const probe = document.createElement("span");
    probe.className = "arabic";
    probe.dir = "rtl";
    probe.style.cssText = `
        position: fixed;
        visibility: hidden;
        white-space: pre;
        width: max-content;
        max-width: none;
        padding: 0;
        border: 0;
    `;

    document.body.appendChild(probe);

    function fits(from, to) {
        probe.textContent = parts.slice(from, to).join("");
        return probe.getBoundingClientRect().width <= sideWidth;
    }

    // Expand context independently on both sides
    let start = index;
    let end = index;

    while (start >= 2 && fits(start - 2, index))
        start -= 2;

    while (end + 2 < parts.length && fits(index + 1, end + 3))
        end += 2;

    probe.remove();

    // Highlight word and stem
    if (normalize(original) === normalize(word)) {
        const letters = original.split(/(?=[^\p{M}\u0640])/u);

        outer:
        for (let i = 0; i < letters.length; i++) {
            let match = "";

            for (let j = i; j < letters.length; j++) {
                match += letters[j];

                if (normalize(match) === normalize(stem)) {
                    const prefix = letters.slice(0, i).join("");
                    const suffix = letters.slice(j + 1).join("");

                    parts[index] = `<span id="focus">${prefix}<span id="ultrafocus">${match}</span>${suffix}</span>`;

                    break outer;
                }
            }
        }
    }

    return parts.slice(start, end + 1).join("");
}

function verbLine(q) {
    const weakTypes = {
        initial_w: "Assimilated (<span class='arabic'>و</span>)",
        initial_y: "Assimilated (<span class='arabic'>ي</span>)",
        hollow_w: "Hollow (<span class='arabic'>و</span>)",
        hollow_y: "Hollow (<span class='arabic'>ي</span>)",
        final_w: "Defective (<span class='arabic'>و</span>)",
        final_y: "Defective (<span class='arabic'>ي</span>)",
        double_adjacent: "Doubly Weak (Adjacent)",
        double_separated: "Doubly Weak (Separated)"
    };

    const capitalize = str =>
        str ? str.charAt(0).toUpperCase() + str.slice(1) : null;

    let form = q.form ? `Form ${q.form}` : null;

    if (q.form === "I" && q.form_i_vowels) {
        form += ` [${q.form_i_vowels.replace(/\s*~\s*/, " ~ ")}]`;
    }

    const type = q.root_class === "weak"
        ? weakTypes[q.weak_type] || "Weak"
        : capitalize(q.root_class);

    return [
        form,
        type,
        capitalize(q.transitivity)
    ].filter(Boolean).join(" - ");
}

function nounLine(q = {}) {
    const derivation = q.derivation
        ?.replace(/_/g, " ")
        .replace(/\b\w/g, c => c.toUpperCase());

    let baseVerb = q.base_verb;

    if (baseVerb && q.base_verb_form) {
        q.base_verb = `<span class="arabic">${q.base_verb}</span>`
        baseVerb += ` (${q.base_verb_form})`
    }

    const declension = q.is_diptote == null
        ? null
        : q.is_diptote ? "Diptote" : "Triptote";

    return [
        derivation,
        baseVerb,
        declension
    ].filter(Boolean).join(" - ");
}

/* ---------- Views ---------- */

function navigate(step) {
    g.index += step;
    loadCard(g.surah, g.words[g.index]);
}

function loadCard(surah, word) {
    if (word.index == 1) prev.style.display = 'none';
    else prev.style.display = 'grid';
    if (word.index == g.words[g.words.length - 1].index) next.style.display = 'none';
    else next.style.display = 'grid';
    const fullVerse = g.verses[word.verse - 1];
    
    document.getElementById("surah").innerHTML = allSurahs[surah - 1];
    document.getElementById("reference").innerHTML = "Ayah " + word.verse;
    document.getElementById("verse").innerHTML = highlightVerse(fullVerse, word.word_here, word.stem_here, word.word_in_verse);
    document.getElementById("meaning-en").innerHTML = word.meaning_here.en;
    document.getElementById("meaning-ur").innerHTML = word.meaning_here.ur;
    document.getElementById("pos").innerHTML = word.pos.replace(/_/g, ' ').replace(/(^|\s)\S/g, letter => letter.toUpperCase());
    document.getElementById("role").innerHTML = word.syntactic_role_en ? word.syntactic_role_en.replace(/[\p{Script_Extensions=Arabic}]+(?:\s+[\p{Script_Extensions=Arabic}]+)*/gu, '<span class="arabic">$&</span>') : "";
    document.getElementById("morph").innerHTML = formatMorphology(word.morphology_here);
    
    document.getElementById("lemma").innerHTML = word.lemma;
    document.getElementById("lemma-count").innerHTML = word.lemma_frequency.count;
    document.getElementById("lemma-boxes").style.setProperty('--grade', word.lemma_frequency.grade);
    document.getElementById("lemma-meaning-en").innerHTML = word.lemma_meaning_en;
    document.getElementById("lemma-meaning-ur").innerHTML = word.lemma_meaning_ur;

    if (word.pos === "verb") {
        document.getElementById("qualities-line").innerHTML = verbLine(word.lemma_qualities);
        if (word.lemma_qualities.imperfect && word.lemma_qualities.verbal_noun) {
            document.getElementById("qualities-table").style.display = "grid";
            document.getElementById("qualities-table").innerHTML = "";
            if (word.lemma_qualities.imperfect) document.getElementById("qualities-table").innerHTML += `<div><span class="dim">Imperfect</span><span class="arabic">${word.lemma_qualities.imperfect}</span></div>`
            if (word.lemma_qualities.verbal_noun) document.getElementById("qualities-table").innerHTML += `<div><span class="dim">Verbal Noun</span><span class="arabic">${word.lemma_qualities.verbal_noun}</span></div>`
        }
        else document.getElementById("qualities-table").style.display = "none";
        
    }
    else {
        document.getElementById("qualities-line").innerHTML = nounLine(word.lemma_qualities);
        if (word.lemma_qualities.pattern && word.lemma_qualities.broken_plurals) {
            document.getElementById("qualities-table").style.display = "grid";
            document.getElementById("qualities-table").innerHTML = "";
            if (word.lemma_qualities.pattern) document.getElementById("qualities-table").innerHTML += `<div><span class="dim">Pattern</span><span class="arabic">${word.lemma_qualities.pattern}</span></div>`
            if (word.lemma_qualities.broken_plurals.length > 0) document.getElementById("qualities-table").innerHTML += `<div><span class="dim">Broken Plural(s)</span><span class="arabic">${word.lemma_qualities.broken_plurals}</span></div>`
        }
        else document.getElementById("qualities-table").style.display = "none";
    }
    
    if (word.root) {
        document.getElementById("right-root-box").style.display = "block";
        document.getElementById("root").innerHTML = word.root;
        document.getElementById("root-count").innerHTML = word.root_frequency.count;
        document.getElementById("root-boxes").style.setProperty('--grade', word.root_frequency.grade);
        document.getElementById("root-meaning-en").innerHTML = word.root_meaning_en;
        document.getElementById("root-meaning-ur").innerHTML = word.root_meaning_ur;    
    }
    else document.getElementById("right-root-box").style.display = "none";
}

async function goTo(surah, ayah = 1){
    const id = ++viewId;
    wheel.style.display = "none";
    const file = String(surah).padStart(3, "0") + ".json";
    const surahResponse = await fetch("/quran/" + file);
    const surahWords = await surahResponse.json();
    const verseResponse = await fetch("/quran/uthmani.txt");
    const verseText = await verseResponse.text();
    if (id !== viewId) return;

    g.surah = surah;
    g.verses = verseText.split(/\r?\n/).filter(line => line.startsWith(`${Number(surah)}|`)).map(line => line.split("|")[2]);
    g.words = surahWords.words;
    const lastVerse = g.words[g.words.length - 1].verse;
    if (ayah > lastVerse) ayah = lastVerse; 
    do {
        g.index = g.words.findIndex(word => word.verse === ayah);
        ayah += 1;
    }
    while (g.index < 0)
    loadCard(g.surah, g.words[g.index]);
    card.style.display = "grid";
}

async function showHome() {
    const id = ++viewId;
    card.style.display = "none";
    wheel.style.display = "";

    if (!items.length) {
        wheel.textContent = "Loading surahs…";
        try {
            listingPromise ??= loadSurahNumbers();
            const surahNumbers = await listingPromise;
            if (id !== viewId) return;

            if (!surahNumbers.length) {
                listingPromise = null;
                wheel.textContent = "No surahs available.";
                return;
            }
            initWheel(surahNumbers);
        } catch (error) {
            listingPromise = null;
            if (id !== viewId) return;
            console.error(error);
            wheel.textContent = "Could not load the surah list. Refresh to retry.";
            return;
        }
    }

    wheel.scrollTop = current * row();
    paint();
    wheel.focus();
}

/* ---------- Routing ---------- */

function route(){
    const p = new URLSearchParams(location.search);
    const s = p.get("surah"), a=p.get("ayah");
    const surah = /^[1-9]\d{0,2}$/.test(s||"")?+s:0;
    if (surah >= 1 && surah <= 114) goTo(surah, /^\d+$/.test(a||"")? + a:undefined);
    else showHome();
}

/* ---------- Events ---------- */

document.addEventListener("keydown",e=>{
    if (card.style.display != "none"){
        if (e.key==="ArrowLeft"){ e.preventDefault(); if (prev.style.display == "grid") navigate(-1)}
        if (e.key==="ArrowRight"){ e.preventDefault(); if (next.style.display == "grid") navigate(1)}   
    }
});
addEventListener("popstate",route);

route();