const API_BASE = "https://api.alquran.cloud/v1";

const searchInput = document.getElementById("searchInput");
const headerSearchInput = document.getElementById("headerSearchInput");
const surahSelect = document.getElementById("surahSelect");
const juzSelect = document.getElementById("juzSelect");
const hizbSelect = document.getElementById("hizbSelect");

const loadSurahBtn = document.getElementById("loadSurahBtn");
const loadJuzBtn = document.getElementById("loadJuzBtn");
const loadHizbBtn = document.getElementById("loadHizbBtn");

const surahList = document.getElementById("surahList");
const readerTitle = document.getElementById("readerTitle");
const readerMeta = document.getElementById("readerMeta");
const readerKicker = document.getElementById("readerKicker");
const contentArea = document.getElementById("contentArea");
const bismillah = document.getElementById("bismillah");
const loadingBox = document.getElementById("loadingBox");

const themeBtn = document.getElementById("themeBtn");
const fontPlusBtn = document.getElementById("fontPlusBtn");
const fontMinusBtn = document.getElementById("fontMinusBtn");

let surahs = [];
let currentFontSize = parseFloat(localStorage.getItem("quranFontSize")) || 2.5;

function applyFontSize() {
  contentArea.style.fontSize = `${currentFontSize}rem`;
  localStorage.setItem("quranFontSize", currentFontSize.toString());
}

function showLoading(show) {
  loadingBox.classList.toggle("d-none", !show);
}

function normalizeArabic(text = "") {
  return text
    .toLowerCase()
    .trim()
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ـ/g, "")
    .replace(/\s+/g, " ");
}

function cleanSearchQuery(query = "") {
  let q = normalizeArabic(query);

  const removeWords = [
    "سوره",
    "سورة",
    "السوره",
    "السورة",
    "surah",
    "sura",
    "sorat",
    "soorat",
    "sourat",
    "sourah",
    "asoorat",
    "assorat",
    "chapter"
  ];

  removeWords.forEach(word => {
    q = q.replaceAll(normalizeArabic(word), "");
  });

  return q.trim();
}

function setReaderHeader(kicker, title, meta) {
  readerKicker.textContent = kicker;
  readerTitle.textContent = title;
  readerMeta.textContent = meta;
}

function setBismillahVisible(show) {
  bismillah.style.display = show ? "block" : "none";
}

function saveTheme() {
  const mode = document.body.classList.contains("light-mode") ? "light" : "dark";
  localStorage.setItem("quranTheme", mode);
}

function loadTheme() {
  const saved = localStorage.getItem("quranTheme");
  if (saved === "light") {
    document.body.classList.add("light-mode");
  }
}

function renderAyahsInline(ayahs) {
  contentArea.innerHTML = ayahs
    .map((ayah, index) => {
      const n = ayah.numberInSurah || index + 1;
      return `<span class="ayah">${ayah.text}</span><span class="ayah-number">${n}</span>`;
    })
    .join(" ");
}

function renderSurahSelect(list) {
  surahSelect.innerHTML = list
    .map(surah => `<option value="${surah.number}">${surah.number} - ${surah.name}</option>`)
    .join("");
}

function setActiveSurah(number) {
  document.querySelectorAll(".surah-item").forEach(item => {
    item.classList.toggle("active", item.dataset.number === String(number));
  });
}

function renderSurahList(list) {
  surahList.innerHTML = list
    .map(surah => `
      <div class="surah-item" data-number="${surah.number}">
        <div class="surah-name">${surah.englishName} | ${surah.name}</div>
        <div class="surah-meta">${surah.number} • ${surah.numberOfAyahs} آيات</div>
      </div>
    `)
    .join("");

  document.querySelectorAll(".surah-item").forEach(item => {
    item.addEventListener("click", () => {
      const number = item.dataset.number;
      surahSelect.value = number;
      loadSurah(number);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

function initJuz() {
  let html = "";
  for (let i = 1; i <= 30; i++) {
    html += `<option value="${i}">الجزء ${i}</option>`;
  }
  juzSelect.innerHTML = html;
}

function initHizb() {
  let html = "";
  for (let i = 1; i <= 60; i++) {
    html += `<option value="${i}">الحزب ${i}</option>`;
  }
  hizbSelect.innerHTML = html;
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Fetch failed");
  return res.json();
}

async function loadSurahList() {
  try {
    showLoading(true);
    const data = await fetchJson(`${API_BASE}/surah`);
    surahs = data.data || [];
    renderSurahSelect(surahs);
    renderSurahList(surahs);
    surahSelect.value = "1";
  } catch (error) {
    setReaderHeader("تنبيه", "تعذر تحميل السور", "تحقق من اتصال الإنترنت");
    contentArea.innerHTML = "حدث خطأ أثناء تحميل قائمة السور.";
  } finally {
    showLoading(false);
  }
}

async function loadSurah(number = 1) {
  try {
    showLoading(true);
    const data = await fetchJson(`${API_BASE}/surah/${number}/quran-uthmani`);
    const surah = data.data;

    setReaderHeader(
      "السورة الحالية",
      surah.name,
      `${surah.englishName} • ${surah.numberOfAyahs} آيات`
    );

    setBismillahVisible(Number(number) !== 9);
    renderAyahsInline(surah.ayahs);
    applyFontSize();
    setActiveSurah(number);
  } catch (error) {
    setReaderHeader("تنبيه", "تعذر تحميل السورة", "حاول من جديد");
    setBismillahVisible(false);
    contentArea.innerHTML = "حدث خطأ أثناء تحميل السورة.";
  } finally {
    showLoading(false);
  }
}

async function loadJuz(number = 1) {
  try {
    showLoading(true);
    const data = await fetchJson(`${API_BASE}/juz/${number}/quran-uthmani`);
    const juz = data.data;

    setReaderHeader(
      "عرض حسب الجزء",
      `الجزء ${juz.number}`,
      `${juz.ayahs.length} آية`
    );

    setBismillahVisible(false);
    renderAyahsInline(juz.ayahs);
    applyFontSize();
    setActiveSurah("");
  } catch (error) {
    setReaderHeader("تنبيه", "تعذر تحميل الجزء", "حاول من جديد");
    setBismillahVisible(false);
    contentArea.innerHTML = "حدث خطأ أثناء تحميل الجزء.";
  } finally {
    showLoading(false);
  }
}

async function loadHizb(number = 1) {
  try {
    showLoading(true);
    const hizbQuarter = ((Number(number) - 1) * 4) + 1;
    const data = await fetchJson(`${API_BASE}/hizbQuarter/${hizbQuarter}/quran-uthmani`);
    const hizb = data.data;

    setReaderHeader(
      "عرض حسب الحزب",
      `الحزب ${number}`,
      `${hizb.ayahs.length} آية من بداية الحزب`
    );

    setBismillahVisible(false);
    renderAyahsInline(hizb.ayahs);
    applyFontSize();
    setActiveSurah("");
  } catch (error) {
    setReaderHeader("تنبيه", "تعذر تحميل الحزب", "حاول من جديد");
    setBismillahVisible(false);
    contentArea.innerHTML = "حدث خطأ أثناء تحميل الحزب.";
  } finally {
    showLoading(false);
  }
}

function handleSearch(value) {
  const cleaned = cleanSearchQuery(value);

  if (!cleaned) {
    renderSurahList(surahs);
    return;
  }

  const filtered = surahs.filter(surah => {
    const ar = normalizeArabic(surah.name);
    const en = normalizeArabic(surah.englishName || "");
    const tr = normalizeArabic(surah.englishNameTranslation || "");
    return (
      ar.includes(cleaned) ||
      en.includes(cleaned) ||
      tr.includes(cleaned) ||
      String(surah.number) === cleaned
    );
  });

  renderSurahList(filtered);

  if (filtered.length > 0) {
    surahSelect.value = filtered[0].number;
  }
}

searchInput.addEventListener("input", e => {
  handleSearch(e.target.value);
  headerSearchInput.value = e.target.value;
});

headerSearchInput.addEventListener("input", e => {
  handleSearch(e.target.value);
  searchInput.value = e.target.value;
});

themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("light-mode");
  saveTheme();
});

fontPlusBtn.addEventListener("click", () => {
  currentFontSize = Math.min(currentFontSize + 0.15, 4.2);
  applyFontSize();
});

fontMinusBtn.addEventListener("click", () => {
  currentFontSize = Math.max(currentFontSize - 0.15, 1.5);
  applyFontSize();
});

loadSurahBtn.addEventListener("click", () => loadSurah(surahSelect.value || 1));
loadJuzBtn.addEventListener("click", () => loadJuz(juzSelect.value || 1));
loadHizbBtn.addEventListener("click", () => loadHizb(hizbSelect.value || 1));
surahSelect.addEventListener("change", () => loadSurah(surahSelect.value));

window.addEventListener("DOMContentLoaded", async () => {
  loadTheme();
  initJuz();
  initHizb();
  applyFontSize();
  await loadSurahList();
  await loadSurah(1);
});