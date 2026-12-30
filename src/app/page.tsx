"use client";
import { useEffect, useMemo, useState } from "react";
import { vocabulary } from "@/data/content";

type Tab = "home" | "practice" | "vocab" | "progress";
type Question = { id: string; type: string; prompt: string; options: string[]; answer: string; explanation: string; source: string; level: string };
const KEY = "arabiya-v3";
function shuffle<T,>(items: T[]): T[] { return [...items].sort(() => Math.random() - 0.5); }
function makeQuestions(): Question[] {
  const result: Question[] = [];
  const allCategories = [...new Set(vocabulary.map(w => w.category))];
  vocabulary.forEach((word, index) => {
    const sameCategory = vocabulary.filter(w => w.id !== word.id && w.category === word.category);
    const otherWords = vocabulary.filter(w => w.id !== word.id);
    const meanings = shuffle(otherWords).slice(0, 3).map(w => w.idn);
    const arabicWords = shuffle(otherWords).slice(0, 3).map(w => w.ar);
    const examplesId = shuffle(otherWords).slice(0, 3).map(w => w.exampleId);
    const examplesAr = shuffle(otherWords).slice(0, 3).map(w => w.example);
    const categoryOptions = shuffle(allCategories.filter(c => c !== word.category)).slice(0, 3);
    const variants = [
      { type: "Makna kosakata", prompt: `Apa arti ungkapan ${word.ar}?`, options: [word.idn, ...meanings], answer: word.idn, explanation: `${word.ar} berarti “${word.idn}”. Contoh penggunaan: ${word.example} (${word.exampleId}).` },
      { type: "Terjemahan ke Arab", prompt: `Pilih padanan bahasa Arab yang tepat untuk “${word.idn}”.`, options: [word.ar, ...arabicWords], answer: word.ar, explanation: `Padanan yang tepat adalah ${word.ar}, yang berarti “${word.idn}”. Contoh: ${word.example} — ${word.exampleId}.` },
      { type: "Memahami kalimat", prompt: `Apa arti kalimat berikut?\n${word.example}`, options: [word.exampleId, ...examplesId], answer: word.exampleId, explanation: `${word.example} berarti “${word.exampleId}”. Perhatikan penggunaan kosakata ${word.ar} (${word.idn}).` },
      { type: "Menyusun ungkapan", prompt: `Pilih kalimat bahasa Arab yang sesuai dengan arti: “${word.exampleId}”.`, options: [word.example, ...examplesAr], answer: word.example, explanation: `Kalimat yang sesuai adalah: ${word.example}. Artinya: ${word.exampleId}.` },
      { type: "Kelompok kosakata", prompt: `Kata ${word.ar} termasuk kelompok kosakata apa?`, options: [word.category, ...categoryOptions], answer: word.category, explanation: `${word.ar} (${word.idn}) termasuk kelompok “${word.category}”.` },
    ];
    variants.forEach((q, qIndex) => {
      const secondPrompt = q.prompt.replace("Apa arti", "Tentukan makna").replace("Pilih padanan", "Manakah terjemahan").replace("Apa arti kalimat berikut?", "Baca teks berikut, lalu tentukan maknanya:").replace("Pilih kalimat bahasa Arab", "Manakah kalimat bahasa Arab").replace("Kata ", "Perhatikan kata ");
      const promptVersions = [q.prompt, secondPrompt === q.prompt ? `Latihan kategori: ${q.prompt}` : secondPrompt];
      promptVersions.forEach((prompt, variant) => result.push({
        id: `${word.id}-${qIndex}-${variant}`, type: q.type, prompt,
        options: shuffle([...new Set(q.options)]).slice(0, 4), answer: q.answer,
        explanation: q.explanation, source: `${word.category} · ${q.type}`, level: word.level
      }));
    });
    // Tambahan latihan kontekstual hanya jika bentuk kata muncul persis di contoh.
    if (word.example.includes(word.ar) && sameCategory.length >= 3) {
      const distractors = shuffle(sameCategory).slice(0, 3).map(w => w.ar);
      result.push({ id: `${word.id}-context`, type: "Kosakata dalam konteks", prompt: `Perhatikan kalimat: ${word.example}\nKata manakah yang berarti “${word.idn}”?`, options: shuffle([word.ar, ...distractors]), answer: word.ar, explanation: `Kata ${word.ar} dalam kalimat tersebut berarti “${word.idn}”.`, source: `${word.category} · Konteks`, level: word.level });
      result.push({ id: `${word.id}-blank`, type: "Melengkapi kalimat", prompt: `Lengkapi kalimat berikut dengan kosakata yang tepat:\n${word.example.replace(word.ar, "ــــــــــــ")}`, options: shuffle([word.ar, ...distractors]), answer: word.ar, explanation: `Kata yang melengkapi kalimat adalah ${word.ar}, yang berarti “${word.idn}”.`, source: `${word.category} · Melengkapi kalimat`, level: word.level });
    }
  });
  const grammarSeeds: Question[] = [
    { id:"G01", type:"Tata bahasa dalam konteks", prompt:"Pilih bentuk yang tepat untuk melengkapi kalimat: هِيَ _____ فِي الْمَدْرَسَةِ (Dia perempuan seorang guru di sekolah).", options:shuffle(["مُعَلِّمَةٌ","مُعَلِّمٌ","مُعَلِّمَانِ","مُعَلِّمُونَ"]), answer:"مُعَلِّمَةٌ", explanation:"هِيَ adalah kata ganti orang ketiga perempuan, sehingga predikat profesinya menggunakan bentuk feminin مُعَلِّمَةٌ.", source:"Nahwu · Kesesuaian gender", level:"Pemula" },
    { id:"G02", type:"Tata bahasa dalam konteks", prompt:"Pilih kalimat yang berarti ‘Saya pergi ke pasar.’", options:shuffle(["أَذْهَبُ إِلَى السُّوقِ","أَذْهَبُ مِنَ السُّوقِ","يَذْهَبُ إِلَى الْبَيْتِ","ذَهَبْتَ فِي السُّوقِ"]), answer:"أَذْهَبُ إِلَى السُّوقِ", explanation:"أَذْهَبُ berarti saya pergi. إِلَى menyatakan arah tujuan, diikuti kata السُّوقِ.", source:"Nahwu · Fi'il mudhari' dan huruf jar", level:"Pemula" },
    { id:"G03", type:"Tata bahasa dalam konteks", prompt:"Pilih kata ganti untuk ‘mereka (perempuan)’. ", options:shuffle(["هُنَّ","هُمْ","هِيَ","أَنْتُنَّ"]), answer:"هُنَّ", explanation:"هُنَّ merupakan kata ganti orang ketiga jamak perempuan.", source:"Dhamir · Kata ganti", level:"Pemula" },
    { id:"G04", type:"Tata bahasa dalam konteks", prompt:"Pilih bentuk lampau yang berarti ‘saya telah menulis’. ", options:shuffle(["كَتَبْتُ","يَكْتُبُ","اُكْتُبْ","كَتَبُوا"]), answer:"كَتَبْتُ", explanation:"كَتَبْتُ adalah fi'il madhi dengan تاء المتكلم, bermakna saya telah menulis.", source:"Sharaf · Fi'il madhi", level:"Menengah" },
    { id:"G05", type:"Menyusun kalimat", prompt:"Susun frasa yang benar untuk ‘rumah yang besar’. ", options:shuffle(["بَيْتٌ كَبِيرٌ","كَبِيرٌ بَيْتٌ","بَيْتًا كَبِيرٌ","الْكَبِيرُ بَيْتٍ"]), answer:"بَيْتٌ كَبِيرٌ", explanation:"Kata sifat mengikuti kata yang diterangkan dalam jenis, jumlah, i'rab, dan status ma'rifah-nakirah.", source:"Nahwu · Na'at dan man'ut", level:"Menengah" },
    { id:"G06", type:"Tata bahasa dalam konteks", prompt:"Lengkapi: أَنَا _____ اللُّغَةَ الْعَرَبِيَّةَ (Saya belajar bahasa Arab).", options:shuffle(["أَدْرُسُ","يَدْرُسُ","تَدْرُسِينَ","نَدْرُسُ"]), answer:"أَدْرُسُ", explanation:"أَدْرُسُ adalah fi'il mudhari' orang pertama tunggal: saya belajar.", source:"Sharaf · Fi'il mudhari'", level:"Pemula" },
    { id:"G07", type:"Tata bahasa dalam konteks", prompt:"Pilih kata depan yang tepat: أَنَا _____ إِنْدُونِيسِيَا (Saya dari Indonesia).", options:shuffle(["مِنْ","إِلَى","عَلَى","عَنْ"]), answer:"مِنْ", explanation:"مِنْ digunakan untuk menyatakan asal atau titik awal: أَنَا مِنْ إِنْدُونِيسِيَا.", source:"Nahwu · Huruf jar", level:"Pemula" },
    { id:"G08", type:"Tata bahasa dalam konteks", prompt:"Pilih bentuk yang berarti ‘dua siswi’. ", options:shuffle(["طَالِبَتَانِ","طَالِبَانِ","طَالِبَاتٌ","طَالِبَةٌ"]), answer:"طَالِبَتَانِ", explanation:"طَالِبَتَانِ adalah bentuk mutsanna feminin dari طَالِبَةٌ.", source:"Sharaf · Mutsanna", level:"Menengah" }
  ];
  result.push(...grammarSeeds);
  return result;
}

export default function Home() {
  const [tab, setTab] = useState<Tab>("home");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Semua");
  const [saved, setSaved] = useState<string[]>([]);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [practiceType, setPracticeType] = useState("Semua jenis");
  const [practiceLevel, setPracticeLevel] = useState("Semua level");
  const [notice, setNotice] = useState("");
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const questions = useMemo(() => makeQuestions(), []);
  const practiceTypes = ["Semua jenis", ...Array.from(new Set(questions.map(q => q.type)))];
  const filteredQuestions = useMemo(() => questions.filter(q => (practiceType === "Semua jenis" || q.type === practiceType) && (practiceLevel === "Semua level" || q.level === practiceLevel)), [questions, practiceType, practiceLevel]);
  const currentQuestion = filteredQuestions[questionIndex % Math.max(filteredQuestions.length, 1)] || questions[0];
  const categories = ["Semua", ...Array.from(new Set(vocabulary.map(w => w.category)))];
  const filteredWords = useMemo(() => vocabulary.filter(w => (category === "Semua" || w.category === category) && (w.ar.includes(search) || w.idn.toLowerCase().includes(search.toLowerCase()) || w.category.toLowerCase().includes(search.toLowerCase()))), [search, category]);
  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) { const d = JSON.parse(raw); setSaved(d.saved || []); setTheme(d.theme || "light"); setScore(d.score || 0); setAnsweredCount(d.answeredCount || 0); } } catch {}
    const handler = (e: Event) => { e.preventDefault(); setInstallPrompt(e); };
    window.addEventListener("beforeinstallprompt", handler); setIsInstalled(window.matchMedia("(display-mode: standalone)").matches);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify({ saved, theme, score, answeredCount })); } catch {} }, [saved, theme, score, answeredCount]);
  function toggleSave(id: string) { setSaved(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id]); }
  function answerPractice(option: string) { if (selectedAnswer) return; setSelectedAnswer(option); setAnsweredCount(n => n + 1); if (option === currentQuestion.answer) setScore(n => n + 1); }
  function nextQuestion() { setQuestionIndex(i => i + 1); setSelectedAnswer(""); }
  function changePracticeType(value: string) { setPracticeType(value); setQuestionIndex(0); setSelectedAnswer(""); }
  async function install() { if (installPrompt) { await installPrompt.prompt(); setInstallPrompt(null); } else setNotice("Buka menu Chrome (⋮), lalu pilih Tambahkan ke layar utama atau Install app."); }
  const nav: [Tab, string, string][] = [["home", "⌂", "Beranda"], ["practice", "✓", "Latihan"], ["vocab", "ع", "Kosakata"], ["progress", "◷", "Progres"]];
  return <main className="app-shell" data-theme={theme}>
    <header className="topbar"><button className="brand" onClick={() => setTab("home")}><img className="brand-mark-img" src="/icons/icon-192.png" alt="Logo ARABIYA"/><span>ARABIYA<span className="gold">.</span><small>الْعَرَبِيَّةُ الْفُصْحَى</small></span></button><div className="top-actions"><span className="desktop-note">Latihan dan kosakata bahasa Arab</span><button className="theme-btn" onClick={() => setTheme(t => t === "light" ? "dark" : "light")}>{theme === "light" ? "☾ Mode gelap" : "☀ Mode terang"}</button><button className="install-btn" onClick={install}>{isInstalled ? "Terpasang" : "＋ Pasang aplikasi"}</button></div></header>
    <div className="layout"><aside className="sidebar"><div className="side-label">MENU UTAMA</div>{nav.map(([id, icon, label]) => <button key={id} className={`nav-item ${tab === id ? "active" : ""}`} onClick={() => setTab(id)}><span>{icon}</span>{label}</button>)}<div className="side-card"><div className="ornament">۞</div><b>خُطْوَةٌ كُلَّ يَوْمٍ</b><p>Latihan setiap hari untuk meningkatkan kemahiran bahasa Arab.</p></div></aside>
    <section className="content">
      {tab === "home" && <>
        <div className="hero"><div className="hero-pattern">۞</div><div className="eyebrow">YOUR EVERYDAY ARABIC PRACTICE</div><h1>مَرْحَبًا بِكَ</h1><h2>Latih bahasa Arab. Perkaya kosakata.</h2><p>ARABIYA berfokus pada latihan aktif dan penguasaan kosakata. Kerjakan beragam soal untuk melatih pemahaman, penerjemahan, membaca, dan penggunaan bahasa Arab dalam konteks.</p><button className="btn light" onClick={() => setTab("practice")}>Mulai latihan <span>←</span></button><div className="hero-arch">اَلْعَرَبِيَّةُ</div></div>
        <div className="stats"><div className="stat"><span>Bank soal tersedia</span><b>{questions.length.toLocaleString("id-ID")}<small>+ variasi</small></b></div><div className="stat"><span>Latihan dijawab</span><b>{answeredCount}</b></div><div className="stat"><span>Jawaban benar</span><b>{score}</b></div></div>
        <div className="section-head"><div><div className="eyebrow green">PILIH FOKUS</div><h2>Dua fokus utama pembelajaran</h2><p>Langsung berlatih atau buka perpustakaan kosakata.</p></div></div>
        <div className="focus-grid"><button className="focus-card" onClick={() => setTab("practice")}><span className="focus-icon">✓</span><b>Latihan bahasa Arab</b><p>Ribuan variasi soal untuk mengasah kemampuan secara bertahap.</p><span className="card-link">Mulai latihan →</span></button><button className="focus-card" onClick={() => setTab("vocab")}><span className="focus-icon arabic-focus">ع</span><b>Perpustakaan kosakata</b><p>Pelajari arti, harakat, kategori, dan contoh penggunaan kata.</p><span className="card-link">Buka kosakata →</span></button></div>
      </>}
      {tab === "practice" && <>
        <div className="section-head"><div><div className="eyebrow green">PRACTICE EVERY DAY</div><h2>Latihan bahasa Arab</h2><p>{questions.length.toLocaleString("id-ID")} variasi soal yang dibentuk dari bank kosakata, contoh kalimat, dan beberapa tipe keterampilan.</p></div></div>
        <div className="practice-filters"><label>Jenis latihan<select value={practiceType} onChange={e => changePracticeType(e.target.value)}>{practiceTypes.map(t => <option key={t}>{t}</option>)}</select></label><label>Tingkat<select value={practiceLevel} onChange={e => { setPracticeLevel(e.target.value); setQuestionIndex(0); setSelectedAnswer(""); }}><option>Semua level</option><option>Pemula</option><option>Menengah</option></select></label><button className="btn outline" onClick={() => { setQuestionIndex(Math.floor(Math.random() * Math.max(filteredQuestions.length, 1))); setSelectedAnswer(""); }}>Acak soal</button></div>
        <div className="practice-summary"><div><span>Jawaban benar</span><b>{score}</b></div><div><span>Sudah dijawab</span><b>{answeredCount}</b></div><div><span>Akurasi</span><b>{answeredCount ? Math.round(score / answeredCount * 100) : 0}%</b></div></div>
        <article className="panel practice-card"><div className="practice-meta"><span>{currentQuestion.source}</span><span>Soal {questionIndex + 1} · {filteredQuestions.length.toLocaleString("id-ID")} dalam filter ini</span></div><h2 className="practice-prompt" dir="auto">{currentQuestion.prompt}</h2><div className="practice-options">{currentQuestion.options.map(option => <button key={option} disabled={!!selectedAnswer} className={`option ${selectedAnswer === option ? "chosen" : ""} ${selectedAnswer && option === currentQuestion.answer ? "correct-option" : ""}`} onClick={() => answerPractice(option)}><span dir="auto">{option}</span><span>{selectedAnswer && option === currentQuestion.answer ? "✓" : selectedAnswer === option ? "×" : ""}</span></button>)}</div>
          {selectedAnswer && <div className={`feedback ${selectedAnswer === currentQuestion.answer ? "good" : "bad"}`}><b>{selectedAnswer === currentQuestion.answer ? "إِجَابَةٌ صَحِيحَةٌ — Jawaban benar!" : "إِجَابَةٌ غَيْرُ صَحِيحَةٍ — Belum tepat."}</b><p>Jawaban kamu: <span className="practice-arabic" dir="auto">{selectedAnswer}</span></p><p>Jawaban benar: <span className="practice-arabic" dir="auto">{currentQuestion.answer}</span></p><p className="practice-explanation">{currentQuestion.explanation}</p></div>}
          <div className="lesson-actions">{selectedAnswer ? <button className="btn primary" onClick={nextQuestion}>Soal berikutnya →</button> : <span className="practice-hint">Pilih satu jawaban untuk melihat koreksi dan penjelasan.</span>}<button className="btn outline" onClick={nextQuestion}>Lewati soal</button></div>
        </article>
        <div className="panel practice-types"><h2>Jenis kemahiran yang dilatih</h2><div className="skill-pills">{["Memahami kosakata", "Menerjemahkan ke bahasa Arab", "Membaca kalimat", "Memahami makna teks", "Memilih ungkapan", "Mengenali konteks kata", "Tata bahasa dalam penggunaan", "Menyusun kalimat"].map(x => <span key={x}>{x}</span>)}</div><p>Bank soal dikembangkan dari kosakata dan contoh kalimat yang tersedia. Variasi pertanyaan dan susunan pilihan diacak saat aplikasi digunakan.</p></div>
      </>}
      {tab === "vocab" && <>
        <div className="section-head"><div><div className="eyebrow green">VOCABULARY LIBRARY</div><h2>Perpustakaan kosakata</h2><p>{vocabulary.length} kosakata dengan harakat, arti, kategori, dan contoh penggunaan.</p></div></div>
        <input className="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari kata Arab, arti, atau kategori..."/><div className="chips">{categories.map(c => <button key={c} className={category === c ? "chip active" : "chip"} onClick={() => setCategory(c)}>{c}</button>)}</div><div className="word-grid">{filteredWords.map(w => <article className="word-card" key={w.id}><div className="word-top"><span className="word-cat">{w.category}</span><button className="save" onClick={() => toggleSave(w.id)}>{saved.includes(w.id) ? "★" : "☆"}</button></div><h3 dir="rtl">{w.ar}</h3><b>{w.idn}</b><p dir="rtl">{w.example}</p><small>{w.exampleId}</small></article>)}</div>
      </>}
      {tab === "progress" && <><div className="section-head"><div><div className="eyebrow green">YOUR LEARNING JOURNEY</div><h2>Progres latihan</h2><p>Perkembangan tersimpan di browser/perangkat ini.</p></div></div><div className="panel"><div className="progress-number">{answeredCount ? Math.round(score / answeredCount * 100) : 0}<small>%</small></div><div className="progress-track"><div style={{ width: `${answeredCount ? score / answeredCount * 100 : 0}%` }}/></div><p>Akurasi jawaban dari seluruh latihan yang sudah dikerjakan.</p><div className="progress-row"><span>Latihan dijawab</span><b>{answeredCount}</b></div><div className="progress-row"><span>Jawaban benar</span><b>{score}</b></div><div className="progress-row"><span>Kosakata disimpan</span><b>{saved.length}</b></div><button className="btn primary" onClick={() => setTab("practice")}>Lanjutkan latihan</button></div><div className="panel"><h2>Kosakata tersimpan</h2><p>{saved.length} kata disimpan untuk dipelajari kembali.</p><button className="btn outline" onClick={() => setTab("vocab")}>Buka kosakata</button></div></>}
      {notice && <div className="notice">{notice}</div>}
      <footer className="footer"><span className="brand-footer">ARABIYA.</span><span>الْعَرَبِيَّةُ الْفُصْحَى · Practice with confidence</span></footer>
    </section></div>
    <nav className="mobile-nav">{nav.map(([id, icon, label]) => <button key={id} className={tab === id ? "current" : ""} onClick={() => setTab(id)}><span>{icon}</span><small>{label}</small></button>)}</nav>
  </main>;
}
