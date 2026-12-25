"use client";
import { useEffect, useMemo, useState } from "react";
import { topics, vocabulary } from "@/data/content";

type Tab = "home" | "learn" | "practice" | "vocab" | "grammar" | "chat" | "progress";
type Mode = "guided" | "free";
type Msg = { role: "assistant" | "user"; content: string; options?: string[] };
type Question = { prompt: string; options: string[]; answer: string; explanation: string; source: string };
const KEY = "arabiya-v2";
const FALLBACK_OPTIONS = ["نَعَمْ، بِكُلِّ سُرُورٍ", "لَا، لَا أُرِيدُ ذَلِكَ", "لَا أَعْرِفُ هَذَا الْمَوْضُوعَ", "شُكْرًا، إِلَى اللِّقَاءِ"];

function shuffle<T,>(items: T[]): T[] { return [...items].sort(() => Math.random() - 0.5); }
function makeQuestions(): Question[] {
  const vocabQuestions = vocabulary.map((word, index) => {
    const distractors = shuffle(vocabulary.filter((w) => w.id !== word.id && w.idn !== word.idn)).slice(0, 3).map((w) => w.idn);
    const options = shuffle([word.idn, ...distractors]);
    return { prompt: `Apa arti kata ${word.ar}?`, options, answer: word.idn, explanation: `${word.ar} berarti “${word.idn}”. Contoh: ${word.example} — ${word.exampleId}`, source: `Kosakata · ${word.category}` };
  });
  const reverseQuestions = vocabulary.map((word) => {
    const distractors = shuffle(vocabulary.filter((w) => w.id !== word.id && w.ar !== word.ar)).slice(0, 3).map((w) => w.ar);
    const options = shuffle([word.ar, ...distractors]);
    return { prompt: `Pilih bahasa Arab yang tepat untuk: “${word.idn}”.`, options, answer: word.ar, explanation: `Jawaban yang tepat adalah ${word.ar}. Contoh: ${word.example} — ${word.exampleId}`, source: `Terjemahan · ${word.category}` };
  });
  const grammar: Question[] = [
    { prompt: "Pilih frasa yang berarti ‘tiga buku’. ", options: shuffle(["ثَلَاثَةُ كُتُبٍ", "ثَلَاثُ كِتَابٍ", "ثَلَاثَةُ كِتَابَانِ", "ثَلَاثَةَ كِتَابٌ"]), answer: "ثَلَاثَةُ كُتُبٍ", explanation: "Bilangan 3–10 berlawanan gender dengan المعدود. المعدود berbentuk jamak majrur: كُتُبٍ.", source: "Nahwu · Al-'Adad wa Al-Ma'dūd" },
    { prompt: "Pilih bentuk yang tepat untuk ‘dua siswi’. ", options: shuffle(["طَالِبَتَانِ اثْنَتَانِ", "طَالِبَتَانِ وَاحِدَةٌ", "طَالِبَاتٌ اثْنَانِ", "اِثْنَانِ طَالِبَةٌ"]), answer: "طَالِبَتَانِ اثْنَتَانِ", explanation: "Untuk dua benda/orang perempuan, المعدود berbentuk mutsanna dan bilangan mengikuti gender: طَالِبَتَانِ اثْنَتَانِ.", source: "Nahwu · Al-'Adad wa Al-Ma'dūd" },
    { prompt: "Lengkapi: عِنْدِي _____ أَقْلَامٍ (Saya mempunyai lima pena).", options: shuffle(["خَمْسَةُ", "خَمْسُ", "خَمْسَ", "خَامِسُ"]), answer: "خَمْسَةُ", explanation: "قَلَمٌ bersifat mudzakkar, maka bilangan 3–10 menggunakan bentuk muannats: خَمْسَةُ أَقْلَامٍ.", source: "Nahwu · Al-'Adad wa Al-Ma'dūd" },
    { prompt: "Pilih kalimat yang berarti ‘Saya pergi ke pasar’. ", options: shuffle(["أَذْهَبُ إِلَى السُّوقِ", "أَذْهَبُ مِنَ السُّوقِ", "ذَهَبْتَ فِي السُّوقِ", "يَذْهَبُونَ إِلَى الْبَيْتِ"]), answer: "أَذْهَبُ إِلَى السُّوقِ", explanation: "أَذْهَبُ adalah fi'il mudhari' orang pertama. إِلَى menunjukkan arah/tujuan dan membuat kata setelahnya majrur: السُّوقِ.", source: "Tata bahasa · Kata kerja dan huruf jar" },
    { prompt: "Pilih kata ganti untuk ‘mereka (perempuan)’. ", options: shuffle(["هُنَّ", "هُمْ", "هِيَ", "أَنْتُنَّ"]), answer: "هُنَّ", explanation: "هُنَّ adalah dhamir munfashil untuk orang ketiga jamak perempuan.", source: "Sharaf · Kata ganti" },
    { prompt: "Pilih bentuk lampau ‘saya menulis’. ", options: shuffle(["كَتَبْتُ", "يَكْتُبُ", "اُكْتُبْ", "كَتَبُوا"]), answer: "كَتَبْتُ", explanation: "كَتَبْتُ adalah fi'il madhi dengan تاء المتكلم yang berarti ‘saya telah menulis’.", source: "Sharaf · Fi'il madhi" },
    { prompt: "Pilih susunan yang benar: ‘rumah yang besar’. ", options: shuffle(["بَيْتٌ كَبِيرٌ", "كَبِيرٌ بَيْتٌ", "بَيْتًا كَبِيرٌ", "الْكَبِيرُ بَيْتٍ"]), answer: "بَيْتٌ كَبِيرٌ", explanation: "Na'at mengikuti man'ut dalam i'rab, jenis, jumlah, dan ma'rifah-nakirah. Keduanya nakirah dan marfu'.", source: "Nahwu · Na'at dan Man'ut" },
    { prompt: "Apa arti كَمْ سَاعَةً؟", options: shuffle(["Berapa jam?", "Jam berapa?", "Di mana jam?", "Berapa hari?"]), answer: "Berapa jam?", explanation: "كَمْ digunakan untuk menanyakan jumlah. Dalam pertanyaan kuantitas, tamyiz setelah كَمْ الاستفهامية umumnya mufrad manshub: سَاعَةً.", source: "Nahwu · Kata tanya jumlah" }
  ];
  return [...vocabQuestions, ...reverseQuestions, ...grammar];
}

export default function Home() {
  const [tab, setTab] = useState<Tab>("home");
  const [topicId, setTopicId] = useState("intro");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Semua");
  const [saved, setSaved] = useState<string[]>([]);
  const [done, setDone] = useState<string[]>([]);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [mode, setMode] = useState<Mode>("guided");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [evaluation, setEvaluation] = useState("");
  const [showMeaning, setShowMeaning] = useState(true);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const topic = topics.find(t => t.id === topicId) || topics[0];
  const categories = ["Semua", ...Array.from(new Set(vocabulary.map(w => w.category)))];
  const questions = useMemo(() => makeQuestions(), []);
  const currentQuestion = questions[questionIndex % questions.length];
  const filtered = useMemo(() => vocabulary.filter(w => (category === "Semua" || w.category === category) && (w.ar.includes(search) || w.idn.toLowerCase().includes(search.toLowerCase()) || w.category.toLowerCase().includes(search.toLowerCase()))), [search, category]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const d = JSON.parse(raw); setSaved(d.saved || []); setDone(d.done || []); setTheme(d.theme || "light"); setScore(d.score || 0); setAnsweredCount(d.answeredCount || 0); }
    } catch { /* ignore invalid local data */ }
    const handler = (e: Event) => { e.preventDefault(); setInstallPrompt(e); };
    window.addEventListener("beforeinstallprompt", handler);
    setIsInstalled(window.matchMedia("(display-mode: standalone)").matches);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify({ saved, done, theme, score, answeredCount })); } catch { /* storage may be unavailable */ } }, [saved, done, theme, score, answeredCount]);

  function markDone(id: string) { setDone(old => old.includes(id) ? old : [...old, id]); setNotice("Tema berhasil ditandai selesai."); }
  function toggleSave(id: string) { setSaved(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id]); }
  function answerPractice(option: string) {
    if (selectedAnswer) return;
    setSelectedAnswer(option); setAnsweredCount(n => n + 1);
    if (option === currentQuestion.answer) setScore(n => n + 1);
  }
  function nextQuestion() { setQuestionIndex(i => i + 1); setSelectedAnswer(""); }
  function startChat(m: Mode) {
    setMode(m); setEvaluation(""); setNotice("");
    const opening = m === "guided" ? topic.questions[0] : `مَرْحَبًا! أَهْلًا بِكَ. هَلْ تُفَضِّلُ أَنْ نَتَحَدَّثَ عَنْ ${topic.ar}؟`;
    setMessages([{ role: "assistant", content: opening, options: m === "guided" ? ["نَعَمْ، أُرِيدُ ذَلِكَ.", "بِكُلِّ سُرُورٍ.", "عَفْوًا، أُفَضِّلُ مَوْضُوعًا آخَرَ."] : ["نَعَمْ، لِنَتَحَدَّثْ عَنْ ذَلِكَ.", "أُرِيدُ مَوْضُوعًا آخَرَ.", "مُمْتَازٌ، هَيَّا نَبْدَأْ."] }]);
    setTab("chat");
  }
  async function chooseConversationOption(option: string) {
    if (busy) return;
    const next: Msg[] = [...messages, { role: "user", content: option }];
    setMessages(next); setBusy(true); setNotice("");
    try {
      const res = await fetch("/api/tutor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "chat", mode, topic: topic.name, messages: next }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI belum tersedia.");
      const options = Array.isArray(data.options) && data.options.length >= 2 ? data.options.slice(0, 4) : FALLBACK_OPTIONS;
      setMessages([...next, { role: "assistant", content: data.reply || "جَيِّدٌ! هَلْ تُرِيدُ أَنْ تُوَضِّحَ أَكْثَرَ؟", options }]);
    } catch (error: any) {
      const fallback = mode === "guided" ? ["أَسْكُنُ فِي إِنْدُونِيسِيَا.", "أَعْمَلُ فِي شَرِكَةٍ.", "أَدْرُسُ اللُّغَةَ الْعَرَبِيَّةَ.", "أُفَضِّلُ أَنْ أُغَيِّرَ الْمَوْضُوعَ."] : ["أُحِبُّ هَذَا الْمَوْضُوعَ.", "فِي رَأْيِي، هَذَا مُهِمٌّ.", "هَلْ يُمْكِنُكَ أَنْ تَشْرَحَ أَكْثَرَ؟", "لِنَتَحَدَّثْ عَنْ شَيْءٍ آخَرَ."];
      setMessages([...next, { role: "assistant", content: "جَيِّدٌ! اِخْتَرْ إِجَابَةً لِمُوَاصَلَةِ التَّدْرِيبِ. (وَضْعُ التَّدْرِيبِ الْمَحَلِّيِّ)", options: fallback }]);
      setNotice(error.message || "AI belum terhubung. Kamu masih dapat berlatih dengan pilihan lokal.");
    } finally { setBusy(false); }
  }
  async function finishChat() {
    setBusy(true); setEvaluation("");
    try {
      const res = await fetch("/api/tutor", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "evaluate", mode, topic: topic.name, messages }) });
      const data = await res.json(); if (!res.ok) throw new Error(data.error || "Evaluasi gagal."); setEvaluation(data.evaluation || "Evaluasi selesai.");
    } catch {
      const userTurns = messages.filter(m => m.role === "user").length;
      setEvaluation(`Evaluasi latihan lokal\n\nJumlah respons yang kamu pilih: ${userTurns}.\n\nKamu telah menyelesaikan simulasi tema ${topic.name}. Respons pilihan yang tersedia dirancang sebagai latihan Fusha. Untuk koreksi tata bahasa dan susunan kalimat yang lebih mendalam, aktifkan AI Tutor melalui OPENAI_API_KEY di Vercel.\n\nSaran: ulangi dialog pada tema ini, pelajari kosakata yang belum dikuasai, dan coba variasi respons lainnya.`);
    } finally { setBusy(false); }
  }
  async function install() { if (installPrompt) { await installPrompt.prompt(); setInstallPrompt(null); } else setNotice("Buka menu Chrome (⋮), lalu pilih Tambahkan ke layar utama atau Install app."); }

  const nav: [Tab, string, string][] = [["home", "⌂", "Beranda"], ["learn", "▤", "Belajar"], ["practice", "✓", "Latihan"], ["chat", "☷", "Percakapan"], ["vocab", "ع", "Kosakata"], ["progress", "◷", "Progres"]];
  return <main className="app-shell" data-theme={theme}>
    <header className="topbar"><button className="brand" onClick={() => setTab("home")}><img className="brand-mark-img" src="/icons/icon-192.png" alt="Logo ARABIYA"/><span>ARABIYA<span className="gold">.</span><small>الْعَرَبِيَّةُ الْفُصْحَى</small></span></button><div className="top-actions"><span className="desktop-note">Belajar Fusha untuk kehidupan sehari-hari</span><button className="theme-btn" onClick={() => setTheme(t => t === "light" ? "dark" : "light")} aria-label="Ganti tema">{theme === "light" ? "☾ Mode gelap" : "☀ Mode terang"}</button><button className="install-btn" onClick={install}>{isInstalled ? "Terpasang" : "＋ Pasang aplikasi"}</button></div></header>
    <div className="layout"><aside className="sidebar"><div className="side-label">MENU UTAMA</div>{nav.map(([id, icon, label]) => <button key={id} className={`nav-item ${tab === id ? "active" : ""}`} onClick={() => setTab(id)}><span>{icon}</span>{label}</button>)}<div className="side-card"><div className="ornament">۞</div><b>خُطْوَةٌ كُلَّ يَوْمٍ</b><p>Satu langkah setiap hari menuju kefasihan.</p></div></aside>
    <section className="content">
      {tab === "home" && <>
        <div className="hero"><div className="hero-pattern">۞</div><div className="eyebrow">YOUR EVERYDAY ARABIC COMPANION</div><h1>مَرْحَبًا بِكَ</h1><h2>Bahasa Arab untuk kehidupan nyata.</h2><p>Pelajari Fusha melalui situasi sehari-hari, perluas kosakata, dan bangun kepercayaan diri dalam percakapan.</p><button className="btn light" onClick={() => setTab("learn")}>Mulai belajar <span>←</span></button><div className="hero-arch">اَلْعَرَبِيَّةُ</div></div>
        <div className="stats"><div className="stat"><span>Materi selesai</span><b>{done.length}<small> / {topics.length}</small></b></div><div className="stat"><span>Latihan dijawab</span><b>{answeredCount}</b></div><div className="stat"><span>Jawaban benar</span><b>{score}</b></div></div>
        <div className="section-head"><div><div className="eyebrow green">LEARN BY SITUATION</div><h2>Situasi kehidupan sehari-hari</h2><p>Pilih tema untuk mempelajari dialog, kosakata, dan latihan.</p></div><button className="text-btn" onClick={() => setTab("learn")}>Semua tema →</button></div>
        <div className="topic-grid">{topics.map((t, i) => <button className="topic-card" key={t.id} onClick={() => { setTopicId(t.id); setTab("learn"); }}><span className="topic-no">{String(i + 1).padStart(2, "0")}</span><span className="topic-ar" dir="rtl">{t.ar}</span><b>{t.name}</b><p>{t.desc}</p><span className="card-link">{done.includes(t.id) ? "✓ Selesai" : "Pelajari tema →"}</span></button>)}</div>
        <div className="callout"><div><div className="eyebrow">PRAKTIK LANGSUNG</div><h2>مَاذَا تُحِبُّ أَنْ تَتَحَدَّثَ؟</h2><p>Mulai percakapan terarah atau pilih topikmu sendiri.</p></div><button className="btn primary" onClick={() => startChat("free")}>Mulai percakapan</button></div>
      </>}
      {tab === "learn" && <>
        <div className="section-head"><div><div className="eyebrow green">LEARNING PATH</div><h2>Belajar berdasarkan situasi</h2><p>Setiap tema memadukan dialog, kosakata, dan praktik.</p></div></div>
        <div className="topic-grid">{topics.map((t, i) => <button className={`topic-card ${topicId === t.id ? "selected" : ""}`} key={t.id} onClick={() => setTopicId(t.id)}><span className="topic-no">{String(i + 1).padStart(2, "0")}</span><span className="topic-ar" dir="rtl">{t.ar}</span><b>{t.name}</b><p>{t.desc}</p><span className="card-link">{done.includes(t.id) ? "✓ Selesai" : "Buka materi →"}</span></button>)}</div>
        <article className="panel lesson"><div className="eyebrow green">DIALOGUE · {topic.name.toUpperCase()}</div><h2 dir="rtl" className="arabic-title">{topic.ar}</h2><div className="switch-row"><span>Terjemahan dialog</span><button className={`toggle ${showMeaning ? "on" : ""}`} onClick={() => setShowMeaning(!showMeaning)}>{showMeaning ? "Ditampilkan" : "Disembunyikan"}</button></div>{topic.dialog.map((line, i) => <div className="dialog-line" key={i}><span className="speaker">{line[0]}</span><div className="dialog-ar" dir="rtl">{line[1]}</div>{showMeaning && <p>{line[2]}</p>}</div>)}<div className="lesson-actions"><button className="btn outline" onClick={() => startChat("guided")}>Latihan percakapan terarah</button><button className="btn primary" onClick={() => setTab("practice")}>Kerjakan latihan tema</button><button className="btn outline" onClick={() => markDone(topic.id)}>Tandai tema selesai</button></div></article>
        <article className="panel"><div className="eyebrow green">GRAMMAR IN CONTEXT</div><h2>القَوَاعِدُ فِي السِّيَاقِ</h2><p>Pelajari tata bahasa melalui contoh yang dapat digunakan dalam percakapan.</p><div className="grammar-row"><div><b>الْعَدَدُ وَالْمَعْدُودُ</b><p>Angka dan benda yang dihitung</p></div><button className="text-btn" onClick={() => setTab("grammar")}>Pelajari →</button></div><div className="grammar-row"><div><b>الضَّمَائِرُ وَالْأَفْعَالُ</b><p>Kata ganti dan kata kerja</p></div><button className="text-btn" onClick={() => setTab("grammar")}>Pelajari →</button></div></article>
      </>}
      {tab === "practice" && <>
        <div className="section-head"><div><div className="eyebrow green">PRACTICE EVERY DAY</div><h2>Latihan praktik Fusha</h2><p>{questions.length} variasi soal dari kosakata dan tata bahasa. Semua jawaban menggunakan pilihan.</p></div></div>
        <div className="practice-summary"><div><span>Jawaban benar</span><b>{score}</b></div><div><span>Sudah dijawab</span><b>{answeredCount}</b></div><div><span>Akurasi</span><b>{answeredCount ? Math.round(score / answeredCount * 100) : 0}%</b></div></div>
        <article className="panel practice-card"><div className="practice-meta"><span>{currentQuestion.source}</span><span>Soal {(questionIndex % questions.length) + 1} / {questions.length}</span></div><h2>{currentQuestion.prompt}</h2><div className="practice-options">{currentQuestion.options.map(option => <button key={option} disabled={!!selectedAnswer} className={`option ${selectedAnswer === option ? "chosen" : ""} ${selectedAnswer && option === currentQuestion.answer ? "correct-option" : ""}`} onClick={() => answerPractice(option)}><span dir="auto">{option}</span><span>{selectedAnswer && option === currentQuestion.answer ? "✓" : selectedAnswer === option ? "×" : ""}</span></button>)}</div>
          {selectedAnswer && <div className={`feedback ${selectedAnswer === currentQuestion.answer ? "good" : "bad"}`}><b>{selectedAnswer === currentQuestion.answer ? "إِجَابَةٌ صَحِيحَةٌ — Jawaban benar!" : "إِجَابَةٌ غَيْرُ صَحِيحَةٍ — Belum tepat."}</b><p>Jawaban kamu: <span dir="auto">{selectedAnswer}</span></p><p>Jawaban benar: <span dir="auto">{currentQuestion.answer}</span></p><p>{currentQuestion.explanation}</p></div>}
          <div className="lesson-actions">{selectedAnswer ? <button className="btn primary" onClick={nextQuestion}>Soal berikutnya →</button> : <span className="practice-hint">Pilih satu jawaban untuk melihat koreksi dan penjelasan.</span>}<button className="btn outline" onClick={() => { setQuestionIndex(i => i + 5); setSelectedAnswer(""); }}>Lewati soal</button></div>
        </article>
      </>}
      {tab === "vocab" && <>
        <div className="section-head"><div><div className="eyebrow green">VOCABULARY LIBRARY</div><h2>Perpustakaan kosakata</h2><p>{vocabulary.length} kosakata saat ini, dengan harakat, arti, dan contoh penggunaan.</p></div></div>
        <input className="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari kata Arab, arti, atau kategori..."/><div className="chips">{categories.map(c => <button key={c} className={category === c ? "chip active" : "chip"} onClick={() => setCategory(c)}>{c}</button>)}</div><div className="word-grid">{filtered.map(w => <article className="word-card" key={w.id}><div className="word-top"><span className="word-cat">{w.category}</span><button className="save" onClick={() => toggleSave(w.id)}>{saved.includes(w.id) ? "★" : "☆"}</button></div><h3 dir="rtl">{w.ar}</h3><b>{w.idn}</b><p dir="rtl">{w.example}</p><small>{w.exampleId}</small></article>)}</div>
      </>}
      {tab === "grammar" && <>
        <div className="section-head"><div><div className="eyebrow green">GRAMMAR IN CONTEXT</div><h2>Tata bahasa praktis</h2><p>Pelajari aturan melalui contoh dan uji pemahaman dengan pilihan jawaban.</p></div></div>
        <article className="panel"><div className="eyebrow green">الْعَدَدُ وَالْمَعْدُودُ</div><h2>Al-'Adad wa Al-Ma'dūd</h2><p>Al-'Adad adalah bilangan, sedangkan Al-Ma'dūd adalah benda atau hal yang dihitung.</p><div className="grammar-example"><span dir="rtl">كِتَابٌ وَاحِدٌ</span><small>Satu buku</small></div><div className="grammar-example"><span dir="rtl">ثَلَاثَةُ كُتُبٍ</span><small>Tiga buku — bilangan 3–10 umumnya berlawanan gender dengan المعدود; المعدود berbentuk jamak majrur.</small></div><div className="grammar-example"><span dir="rtl">عِشْرُونَ كِتَابًا</span><small>Dua puluh buku — المعدود berbentuk mufrad manshub sebagai tamyiz.</small></div><div className="note">Kaidah angka memiliki rincian berdasarkan jenis bilangan, gender, i'rab, dan bentuk المعدود. Contoh di atas adalah pengantar.</div><button className="btn primary" onClick={() => { setQuestionIndex(questions.findIndex(q => q.source.includes("Al-'Adad"))); setSelectedAnswer(""); setTab("practice"); }}>Latihan angka dan jumlah →</button></article>
      </>}
      {tab === "chat" && <>
        <div className="section-head"><div><div className="eyebrow green">ARABIYA CONVERSATION</div><h2>مَسَاحَةُ الْمُحَادَثَةِ</h2><p>Pilih respons yang paling sesuai. Koreksi diberikan setelah sesi selesai.</p></div></div>
        <div className="chat-modes"><button className={mode === "guided" ? "mode active" : "mode"} onClick={() => startChat("guided")}>Guided Conversation <small>AI menentukan alur dan situasi</small></button><button className={mode === "free" ? "mode active" : "mode"} onClick={() => startChat("free")}>Free Conversation <small>Pilih topik yang ingin dibahas</small></button></div>
        <div className="chips">{topics.map(t => <button key={t.id} className={topicId === t.id ? "chip active" : "chip"} onClick={() => setTopicId(t.id)}>{t.name}</button>)}</div>
        <div className="chatbox"><div className="chat-head"><span className="status-dot"/> ARABIYA Tutor <small>Fusha · Pilih jawaban</small></div><div className="chat-messages">{messages.length === 0 ? <div className="empty-chat"><div className="big-star">۞</div><b>مَرْحَبًا بِكَ</b><p>Pilih topik, mode percakapan, lalu mulai berlatih.</p><button className="btn primary" onClick={() => startChat("guided")}>Mulai Guided Conversation</button></div> : messages.map((m, i) => <div key={i} className={`bubble ${m.role}`}><small>{m.role === "assistant" ? "ARABIYA" : "Jawabanmu"}</small><p dir="auto">{m.content}</p>{m.role === "assistant" && m.options && i === messages.length - 1 && <div className="conversation-options">{m.options.map((option, oi) => <button key={`${oi}-${option}`} disabled={busy} onClick={() => chooseConversationOption(option)}><span>{String.fromCharCode(65 + oi)}.</span><span dir="auto">{option}</span></button>)}</div>}</div>)}</div><div className="chat-footer"><span>{busy ? "ARABIYA sedang menyiapkan respons..." : "Pilih salah satu respons untuk melanjutkan."}</span><button className="text-btn" disabled={messages.filter(m => m.role === "user").length === 0 || busy} onClick={finishChat}>Akhiri & evaluasi</button></div></div>
        {notice && <div className="notice">{notice}</div>}{evaluation && <article className="panel evaluation"><div className="eyebrow green">POST-CONVERSATION FEEDBACK</div><h2>تَقْيِيمُ الْمُحَادَثَةِ</h2><div className="evaluation-text">{evaluation}</div></article>}
      </>}
      {tab === "progress" && <><div className="section-head"><div><div className="eyebrow green">YOUR LEARNING JOURNEY</div><h2>Progres pembelajaran</h2><p>Perkembangan tersimpan di browser/perangkat ini.</p></div></div><div className="panel"><div className="progress-number">{Math.round(done.length / topics.length * 100)}<small>%</small></div><div className="progress-track"><div style={{ width: `${done.length / topics.length * 100}%` }}/></div><p>{done.length} dari {topics.length} tema ditandai selesai.</p><div className="progress-row"><span>Latihan dijawab</span><b>{answeredCount}</b></div><div className="progress-row"><span>Jawaban benar</span><b>{score}</b></div><div className="progress-row"><span>Akurasi latihan</span><b>{answeredCount ? Math.round(score / answeredCount * 100) : 0}%</b></div></div><div className="panel"><h2>Daftar tema</h2>{topics.map(t => <div className="progress-row" key={t.id}><span>{t.name}</span><b className={done.includes(t.id) ? "done" : "pending"}>{done.includes(t.id) ? "Selesai ✓" : "Belum dipelajari"}</b></div>)}</div><div className="panel"><h2>Kosakata tersimpan</h2><p>{saved.length} kata disimpan untuk dipelajari kembali.</p><button className="btn outline" onClick={() => setTab("vocab")}>Buka kosakata</button></div></>}
      <footer className="footer"><span className="brand-footer">ARABIYA.</span><span>الْعَرَبِيَّةُ الْفُصْحَى · Learn with confidence</span></footer>
    </section></div>
    <nav className="mobile-nav">{nav.map(([id, icon, label]) => <button key={id} className={tab === id ? "current" : ""} onClick={() => setTab(id)}><span>{icon}</span><small>{label}</small></button>)}</nav>
  </main>;
}
