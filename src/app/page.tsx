"use client";
import { useEffect, useMemo, useState } from "react";
import { topics, vocabulary } from "@/data/content";

type Tab = "home" | "learn" | "vocab" | "grammar" | "chat" | "progress";
type Msg = { role: "assistant" | "user"; content: string };
const KEY = "arabiya-v1";

export default function Home() {
  const [tab,setTab] = useState<Tab>("home");
  const [topicId,setTopicId] = useState("intro");
  const [search,setSearch] = useState("");
  const [category,setCategory] = useState("Semua");
  const [saved,setSaved] = useState<string[]>([]);
  const [done,setDone] = useState<string[]>([]);
  const [queryIndex,setQueryIndex] = useState(0);
  const [choice,setChoice] = useState("");
  const [mode,setMode] = useState<"guided"|"free">("guided");
  const [messages,setMessages] = useState<Msg[]>([]);
  const [draft,setDraft] = useState("");
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState("");
  const [evaluation,setEvaluation] = useState("");
  const [showMeaning,setShowMeaning] = useState(true);
  const [installPrompt,setInstallPrompt] = useState<any>(null);
  const [isInstalled,setIsInstalled] = useState(false);
  const topic = topics.find(t=>t.id===topicId) || topics[0];
  const categories = ["Semua",...Array.from(new Set(vocabulary.map(w=>w.category)))];

  useEffect(()=>{
    try { const raw=localStorage.getItem(KEY); if(raw){const d=JSON.parse(raw);setSaved(d.saved||[]);setDone(d.done||[]);} } catch {}
    const handler=(e:Event)=>{e.preventDefault();setInstallPrompt(e);};
    window.addEventListener("beforeinstallprompt",handler);
    setIsInstalled(window.matchMedia("(display-mode: standalone)").matches);
    return ()=>window.removeEventListener("beforeinstallprompt",handler);
  },[]);
  useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify({saved,done}));}catch{}},[saved,done]);

  const filtered = useMemo(()=>vocabulary.filter(w=>(category==="Semua"||w.category===category) && (w.ar.includes(search)||w.idn.toLowerCase().includes(search.toLowerCase())||w.category.toLowerCase().includes(search.toLowerCase()))),[search,category]);
  const quiz = [
    {q:"Apa arti كَمْ?",opts:["Di mana","Berapa","Kapan"],a:"Berapa",why:"كَمْ digunakan untuk menanyakan jumlah atau bilangan."},
    {q:"Pilih frasa yang berarti ‘tiga buku’.",opts:["ثَلَاثَةُ كُتُبٍ","ثَلَاثُ كِتَابٍ","ثَلَاثَةُ كِتَابَانِ"],a:"ثَلَاثَةُ كُتُبٍ",why:"Bilangan 3–10 umumnya berlawanan gender dengan المعدود dan المعدود berbentuk jamak majrur."},
    {q:"Apa arti أَيْنَ؟",opts:["Mengapa","Bagaimana","Di mana"],a:"Di mana",why:"أَيْنَ adalah kata tanya tempat."}
  ];
  const q = quiz[queryIndex % quiz.length];
  function markDone(id:string){setDone(old=>old.includes(id)?old:[...old,id]);setNotice("Tema berhasil ditandai selesai.");}
  function toggleSave(id:string){setSaved(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);}
  function startChat(m:"guided"|"free"){
    setMode(m);setEvaluation("");setNotice("");
    setMessages([{role:"assistant",content:m==="guided"?topic.questions[0]:"مَرْحَبًا! أَهْلًا بِكَ. عَنْ أَيِّ مَوْضُوعٍ تُحِبُّ أَنْ نَتَحَدَّثَ الْيَوْمَ؟"}]);
    setTab("chat");
  }
  async function send(){
    if(!draft.trim()||busy)return;
    const next=[...messages,{role:"user" as const,content:draft.trim()}];
    setMessages(next);setDraft("");setBusy(true);setNotice("");
    try{
      const res=await fetch("/api/tutor",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"chat",mode,topic:topic.name,messages:next})});
      const data=await res.json();
      if(!res.ok) throw new Error(data.error||"AI belum tersedia.");
      setMessages([...next,{role:"assistant",content:data.reply}]);
    }catch(e:any){setNotice(e.message||"Koneksi gagal. Coba lagi.");}
    finally{setBusy(false);}
  }
  async function finishChat(){
    setBusy(true);setEvaluation("");
    try{
      const res=await fetch("/api/tutor",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"evaluate",mode,topic:topic.name,messages})});
      const data=await res.json();if(!res.ok)throw new Error(data.error||"Evaluasi gagal.");setEvaluation(data.evaluation||data.reply||"Evaluasi selesai.");
    }catch(e:any){setEvaluation(e.message||"Evaluasi AI belum tersedia.");}
    finally{setBusy(false);}
  }
  async function install(){if(installPrompt){await installPrompt.prompt();setInstallPrompt(null);}else setNotice("Buka menu Chrome (⋮), lalu pilih Tambahkan ke layar utama atau Install app.");}

  const nav:[Tab,string,string][]=[["home","⌂","Beranda"],["learn","▤","Belajar"],["chat","☷","Percakapan"],["vocab","ع","Kosakata"],["progress","◷","Progres"]];
  return <main className="app-shell">
    <header className="topbar"><button className="brand" onClick={()=>setTab("home")}><img className="brand-mark-img" src="/icons/icon-192.png" alt="Logo ARABIYA"/><span>ARABIYA<span className="gold">.</span><small>الْعَرَبِيَّةُ الْفُصْحَى</small></span></button><div className="top-actions"><span className="desktop-note">Belajar Fusha untuk kehidupan sehari-hari</span><button className="install-btn" onClick={install}>{isInstalled?"Terpasang":"＋ Pasang aplikasi"}</button></div></header>
    <div className="layout"><aside className="sidebar"><div className="side-label">MENU UTAMA</div>{nav.map(([id,icon,label])=><button key={id} className={`nav-item ${tab===id?"active":""}`} onClick={()=>setTab(id)}><span>{icon}</span>{label}</button>)}<div className="side-card"><div className="ornament">۞</div><b>خُطْوَةٌ كُلَّ يَوْمٍ</b><p>Satu langkah setiap hari menuju kefasihan.</p></div></aside>
    <section className="content">
      {tab==="home"&&<>
        <div className="hero"><div className="hero-pattern">۞</div><div className="eyebrow">YOUR EVERYDAY ARABIC COMPANION</div><h1>مَرْحَبًا بِكَ</h1><h2>Bahasa Arab untuk kehidupan nyata.</h2><p>Pelajari Fusha melalui situasi sehari-hari, perluas kosakata, dan bangun kepercayaan diri dalam percakapan.</p><button className="btn light" onClick={()=>setTab("learn")}>Mulai belajar <span>←</span></button><div className="hero-arch">اَلْعَرَبِيَّةُ</div></div>
        <div className="stats"><div className="stat"><span>Materi selesai</span><b>{done.length}<small> / {topics.length}</small></b></div><div className="stat"><span>Kosakata tersedia</span><b>{vocabulary.length}<small> kata awal</small></b></div><div className="stat"><span>Kosakata tersimpan</span><b>{saved.length}</b></div></div>
        <div className="section-head"><div><div className="eyebrow green">LEARN BY SITUATION</div><h2>Situasi kehidupan sehari-hari</h2><p>Pilih tema untuk mempelajari dialog, kosakata, dan latihan.</p></div><button className="text-btn" onClick={()=>setTab("learn")}>Semua tema →</button></div>
        <div className="topic-grid">{topics.slice(0,6).map((t,i)=><button className="topic-card" key={t.id} onClick={()=>{setTopicId(t.id);setTab("learn");}}><span className="topic-no">{String(i+1).padStart(2,"0")}</span><span className="topic-ar" dir="rtl">{t.ar}</span><b>{t.name}</b><p>{t.desc}</p><span className="card-link">{done.includes(t.id)?"✓ Selesai":"Pelajari tema →"}</span></button>)}</div>
        <div className="callout"><div><div className="eyebrow">PRAKTIK LANGSUNG</div><h2>مَاذَا تُحِبُّ أَنْ تَتَحَدَّثَ؟</h2><p>Mulai percakapan terarah atau pilih topikmu sendiri.</p></div><button className="btn primary" onClick={()=>startChat("free")}>Mulai percakapan</button></div>
      </>}
      {tab==="learn"&&<>
        <div className="section-head"><div><div className="eyebrow green">LEARNING PATH</div><h2>Belajar berdasarkan situasi</h2><p>Setiap tema memadukan dialog, kosakata, dan praktik.</p></div></div>
        <div className="topic-grid">{topics.map((t,i)=><button className={`topic-card ${topicId===t.id?"selected":""}`} key={t.id} onClick={()=>setTopicId(t.id)}><span className="topic-no">{String(i+1).padStart(2,"0")}</span><span className="topic-ar" dir="rtl">{t.ar}</span><b>{t.name}</b><p>{t.desc}</p><span className="card-link">{done.includes(t.id)?"✓ Selesai":"Buka materi →"}</span></button>)}</div>
        <article className="panel lesson"><div className="eyebrow green">DIALOGUE · {topic.name.toUpperCase()}</div><h2 dir="rtl" className="arabic-title">{topic.ar}</h2><div className="switch-row"><span>Terjemahan dialog</span><button className={`toggle ${showMeaning?"on":""}`} onClick={()=>setShowMeaning(!showMeaning)}>{showMeaning?"Ditampilkan":"Disembunyikan"}</button></div>{topic.dialog.map((line,i)=><div className="dialog-line" key={i}><span className="speaker">{line[0]}</span><div className="dialog-ar" dir="rtl">{line[1]}</div>{showMeaning&&<p>{line[2]}</p>}</div>)}<div className="lesson-actions"><button className="btn outline" onClick={()=>startChat("guided")}>Latihan percakapan terarah</button><button className="btn primary" onClick={()=>markDone(topic.id)}>Tandai tema selesai</button></div></article>
        <article className="panel"><div className="eyebrow green">GRAMMAR IN CONTEXT</div><h2>القَوَاعِدُ فِي السِّيَاقِ</h2><p>Pelajari tata bahasa melalui contoh yang dapat digunakan dalam percakapan.</p><div className="grammar-row"><div><b>الْعَدَدُ وَالْمَعْدُودُ</b><p>Angka dan benda yang dihitung</p></div><button className="text-btn" onClick={()=>setTab("grammar")}>Pelajari →</button></div><div className="grammar-row"><div><b>الضَّمَائِرُ وَالْأَفْعَالُ</b><p>Kata ganti dan kata kerja</p></div><button className="text-btn" onClick={()=>setTab("grammar")}>Pelajari →</button></div></article>
      </>}
      {tab==="vocab"&&<>
        <div className="section-head"><div><div className="eyebrow green">VOCABULARY LIBRARY</div><h2>Perpustakaan kosakata</h2><p>{vocabulary.length} kosakata awal dengan harakat, arti, dan contoh penggunaan. Perpustakaan dirancang untuk terus ditambah.</p></div></div>
        <input className="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Cari kata Arab, arti, atau kategori..."/><div className="chips">{categories.map(c=><button key={c} className={category===c?"chip active":"chip"} onClick={()=>setCategory(c)}>{c}</button>)}</div>
        <div className="word-grid">{filtered.map(w=><article className="word-card" key={w.id}><div className="word-top"><span className="word-cat">{w.category}</span><button className="save" onClick={()=>toggleSave(w.id)}>{saved.includes(w.id)?"★":"☆"}</button></div><h3 dir="rtl">{w.ar}</h3><b>{w.idn}</b><p dir="rtl">{w.example}</p><small>{w.exampleId}</small></article>)}</div>{filtered.length===0&&<div className="panel">Kosakata tidak ditemukan. Coba kata atau kategori lain.</div>}
      </>}
      {tab==="grammar"&&<>
        <div className="section-head"><div><div className="eyebrow green">PRACTICAL GRAMMAR</div><h2>Tata bahasa dalam konteks</h2><p>Nahwu dan Sharaf dipelajari untuk mendukung komunikasi yang benar.</p></div></div>
        <article className="panel"><div className="eyebrow green">الْعَدَدُ وَالْمَعْدُودُ</div><h2>Al-'Adad wa Al-Ma'dūd</h2><p>Al-'Adad adalah bilangan, sedangkan Al-Ma'dūd adalah benda atau hal yang dihitung.</p><div className="grammar-example"><span dir="rtl">كِتَابٌ وَاحِدٌ</span><small>Satu buku</small></div><div className="grammar-example"><span dir="rtl">ثَلَاثَةُ كُتُبٍ</span><small>Tiga buku — bilangan 3–10: المعدود umumnya jamak majrur dan gender bilangan berlawanan dengan المعدود.</small></div><div className="grammar-example"><span dir="rtl">عِشْرُونَ كِتَابًا</span><small>Dua puluh buku — المعدود mufrad manshub (tamyiz).</small></div><div className="note">Catatan: kaidah angka dalam bahasa Arab memiliki rincian menurut jenis bilangan, gender, i'rab, dan bentuk المعدود. Contoh di atas merupakan pengantar, bukan keseluruhan kaidah.</div></article>
        <article className="panel"><h2>Latihan cepat</h2><p>{q.q}</p>{q.opts.map(o=><button key={o} className={`option ${choice===o?"chosen":""}`} onClick={()=>setChoice(o)}>{o}</button>)}{choice&&<div className={choice===q.a?"feedback good":"feedback bad"}>{choice===q.a?"Benar!":"Belum tepat."} {q.why}</div>}<button className="btn outline" onClick={()=>{setQueryIndex(x=>x+1);setChoice("");}}>Soal berikutnya</button></article>
      </>}
      {tab==="chat"&&<>
        <div className="section-head"><div><div className="eyebrow green">ARABIYA CONVERSATION</div><h2>مَسَاحَةُ الْمُحَادَثَةِ</h2><p>Berlatih menggunakan Fusha. Evaluasi diberikan setelah sesi selesai.</p></div></div>
        <div className="chat-modes"><button className={mode==="guided"?"mode active":"mode"} onClick={()=>startChat("guided")}>Guided Conversation <small>AI menentukan situasi</small></button><button className={mode==="free"?"mode active":"mode"} onClick={()=>startChat("free")}>Free Conversation <small>Pilih topik sendiri</small></button></div>
        <div className="chips">{topics.map(t=><button key={t.id} className={topicId===t.id?"chip active":"chip"} onClick={()=>setTopicId(t.id)}>{t.name}</button>)}</div>
        <div className="chatbox"><div className="chat-head"><span className="status-dot"/> ARABIYA Tutor <small>Fusha · Text conversation</small></div><div className="chat-messages">{messages.length===0?<div className="empty-chat"><div className="big-star">۞</div><b>مَرْحَبًا بِكَ</b><p>Pilih mode dan mulai percakapan bahasa Arab.</p><button className="btn primary" onClick={()=>startChat("guided")}>Mulai Guided Conversation</button></div>:messages.map((m,i)=><div key={i} className={`bubble ${m.role}`}><small>{m.role==="assistant"?"ARABIYA":"Kamu"}</small><p dir="auto">{m.content}</p></div>)}</div><div className="chat-compose"><textarea value={draft} onChange={e=>setDraft(e.target.value)} placeholder="اكتب رسالتك باللغة العربية... / Tulis jawabanmu dalam bahasa Arab" rows={2}/><button className="btn primary" disabled={busy||!draft.trim()} onClick={send}>{busy?"Memproses...":"Kirim"}</button></div><div className="chat-footer"><span>Gunakan keyboard Arab jika tersedia.</span><button className="text-btn" disabled={messages.filter(m=>m.role==="user").length===0||busy} onClick={finishChat}>Akhiri & evaluasi</button></div></div>
        {notice&&<div className="notice">{notice}</div>}{evaluation&&<article className="panel evaluation"><div className="eyebrow green">POST-CONVERSATION FEEDBACK</div><h2>تَقْيِيمُ الْمُحَادَثَةِ</h2><div className="evaluation-text">{evaluation}</div></article>}
      </>}
      {tab==="progress"&&<><div className="section-head"><div><div className="eyebrow green">YOUR LEARNING JOURNEY</div><h2>Progres pembelajaran</h2><p>Perkembangan tersimpan di browser/perangkat ini.</p></div></div><div className="panel"><div className="progress-number">{Math.round(done.length/topics.length*100)}<small>%</small></div><div className="progress-track"><div style={{width:`${done.length/topics.length*100}%`}}/></div><p>{done.length} dari {topics.length} tema ditandai selesai.</p></div><div className="panel"><h2>Daftar tema</h2>{topics.map(t=><div className="progress-row" key={t.id}><span>{t.name}</span><b className={done.includes(t.id)?"done":"pending"}>{done.includes(t.id)?"Selesai ✓":"Belum dipelajari"}</b></div>)}</div><div className="panel"><h2>Kosakata tersimpan</h2><p>{saved.length} kata disimpan untuk dipelajari kembali.</p><button className="btn outline" onClick={()=>setTab("vocab")}>Buka kosakata</button></div></>}
      <footer className="footer"><span className="brand-footer">ARABIYA.</span><span>الْعَرَبِيَّةُ الْفُصْحَى · Learn with confidence</span></footer>
    </section></div>
    <nav className="mobile-nav">{nav.map(([id,icon,label])=><button key={id} className={tab===id?"current":""} onClick={()=>setTab(id)}><span>{icon}</span><small>{label}</small></button>)}</nav>
  </main>;
}
