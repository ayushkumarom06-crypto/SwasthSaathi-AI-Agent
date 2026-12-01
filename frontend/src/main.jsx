import React from "react";
import ReactDOM from "react-dom/client";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home, MessageCircle, FileText, MapPin, Pill, HeartPulse, Brain,
  Database, Settings, Moon, Sun, Mic, Volume2, Upload, Menu, X,
  ChevronRight, Flame, BookOpen, ShieldCheck
} from "lucide-react";
import "./styles.css";
import { CompanionRig, CompanionCustomizer } from "./CompanionRig.jsx";
import confetti from "canvas-confetti";

const nav = [
  ["Home", Home], ["Ask", MessageCircle], ["My Reports", FileText],
  ["Care Navigator", MapPin], ["Medicine Tracker", Pill], ["First Aid", HeartPulse],
  ["Brain Boost", Brain], ["My Data", Database], ["Settings", Settings],
];

const quickActions = [
  ["Explain my report", FileText, "Upload or photograph a lab report"],
  ["Explain my prescription", Pill, "Understand medicines and printed instructions"],
  ["Which doctor should I see?", MapPin, "Find the right type of care"],
  ["Health schemes for me", ShieldCheck, "Check benefits and required documents"],
  ["First aid help", HeartPulse, "Get calm, step-by-step help"],
];

function App() {
  const [page, setPage] = React.useState("Home");
  const [sidebar, setSidebar] = React.useState(false);
  const [dark, setDark] = React.useState(false);
  const [text, setText] = React.useState("");
  const [response, setResponse] = React.useState(null);
  const [loading, setLoading] = React.useState(false);
  const [language, setLanguage] = React.useState("auto");
  const [imageBase64, setImageBase64] = React.useState("");
  const [listening, setListening] = React.useState(false);
  const [companionState,setCompanionState]=React.useState("idle");
  const [serious,setSerious]=React.useState(false);
  const [companionSettings,setCompanionSettings]=React.useState(()=>JSON.parse(localStorage.getItem("ss-companion")||"{}"));
  React.useEffect(()=>setCompanionSettings(JSON.parse(localStorage.getItem("ss-companion")||"{}")),[page]);

  React.useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);

  function startVoice() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition is not available in this browser. Typed text is available.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = language === "auto" ? "hi-IN" : `${language}-IN`;
    recognition.interimResults = false;
    recognition.onstart = () => { setListening(true); setCompanionState("listening"); };
    recognition.onend = () => { setListening(false); setCompanionState("idle"); };
    recognition.onresult = (event) => setText(event.results[0][0].transcript);
    recognition.start();
  }

  function speak(textToSpeak) {
    if (!textToSpeak || !window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  function updateUnderstood(group, index, field, value) {
    setResponse((current) => {
      if (!current?.understood) return current;
      const understood = structuredClone(current.understood);
      if (group === "documentType") understood.documentType = value;
      if (group === "testNames") understood.testNames[index][field] = value;
      if (group === "medicines") understood.medicines[index][field] = value;
      return { ...current, understood };
    });
  }

  function readImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg","image/png","image/webp","application/pdf"].includes(file.type)) {
      alert("Please upload a JPG, PNG, WEBP, or PDF file.");
      return;
    }
    if (file.size > 5_000_000) {
      alert("Please use a file smaller than 5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImageBase64(String(reader.result).split(",")[1] || "");
    reader.readAsDataURL(file);
  }

  async function ask(message = text) {
    if (!message.trim() && !imageBase64) return;
    setLoading(true);
    setCompanionState("thinking");
    setResponse(null);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: message, language, imageBase64 }),
      });
      setResponse(await res.json());
    } catch {
      setResponse({ answer: "We could not reach the service. Please try again. If this is urgent, seek local emergency care.", classification: "casual" });
    } finally {
      setLoading(false);
      setCompanionState(response?.classification==="emergency"?"concerned":"idle");
    }
  }

  const goAsk = (prompt) => {
    setText(prompt);
    setPage("Ask");
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebar ? "open" : ""}`}>
        <div className="side-brand"><div className="mini-brand">S</div><strong>SwasthSaathi</strong><button className="icon-button close-side" onClick={() => setSidebar(false)} aria-label="Close menu"><X size={20}/></button></div>
        <nav aria-label="Main navigation">
          {nav.map(([label, Icon]) => (
            <button key={label} className={page === label ? "nav-item active" : "nav-item"} onClick={() => { setPage(label); setSidebar(false); }}>
              <Icon size={20}/><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="side-health"><ShieldCheck size={19}/><span>General guidance only</span></div>
      </aside>

      {sidebar && <button className="backdrop" aria-label="Close navigation" onClick={() => setSidebar(false)} />}

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button menu-button" onClick={() => setSidebar(true)} aria-label="Open menu"><Menu size={22}/></button>
          <label className="language-select"><span>Language</span><select value={language} onChange={(e) => setLanguage(e.target.value)}><option value="auto">Auto</option><option value="en">English</option><option value="hi">हिन्दी</option><option value="bn">বাংলা</option><option value="mr">मराठी</option><option value="ta">தமிழ்</option><option value="te">తెలుగు</option></select></label>
          <button className="icon-button" onClick={() => setDark((v) => !v)} aria-label="Toggle dark mode">{dark ? <Sun size={20}/> : <Moon size={20}/>}</button>
        </header>

        <AnimatePresence mode="wait">
          <motion.div key={page} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }} className="page">
            {page === "Home" && <HomePage goAsk={goAsk} companionSettings={companionSettings} companionState={companionState} />}
            {page === "Ask" && (
              <AskPage text={text} setText={setText} response={response} loading={loading} listening={listening}
                startVoice={startVoice} readImage={readImage} ask={ask} speak={speak}
                updateUnderstood={updateUnderstood} imageBase64={imageBase64} />
            )}
            {page === "Care Navigator" && <CareNavigator/>}
            {page === "Medicine Tracker" && <MedicineTracker/>}
            {page === "First Aid" && <FirstAid/>}
            {page === "My Data" && <MyData/>}
            {page === "My Reports" && <ReportsPage/>}
            {page === "Settings" && <CompanionCustomizer state={companionState} serious={serious} setSerious={setSerious}/>}
            {page === "Brain Boost" && <BrainBoost/>}
            {page !== "Home" && page !== "Ask" && page !== "Care Navigator" && page !== "Medicine Tracker" && page !== "First Aid" && page !== "My Data" && page !== "My Reports" && page !== "Settings" && page !== "Brain Boost" && <PlaceholderPage title={page} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <div className="mobile-tabs">
        {[["Home","Home"],["Ask","Ask"],["Reports","My Reports"],["Medicines","Medicine Tracker"],["More","Settings"]].map(([label, destination]) => {
          const item = nav.find(([name]) => name === destination);
          const Icon = item?.[1] || Settings;
          return <button key={label} className={page === destination ? "active" : ""} onClick={() => setPage(destination)}><Icon size={21}/><span>{label}</span></button>;
        })}
      </div>
      <footer className="disclaimer-bar">SwasthSaathi gives general information, not medical advice. Always consult a qualified doctor.</footer>
    </div>
  );
}

function HomePage({ goAsk, companionSettings, companionState }) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return (
    <>
      <section className="hero">
        <div><p className="eyebrow">Your health companion</p><h1>{greeting}</h1><p>What would you like help with today?</p></div>
        <div className="companion"><span>{companionSettings.name||"Saathi"}</span><CompanionRig companionId={companionSettings.companionId||"owl"} name={companionSettings.name||"Saathi"} color={companionSettings.color} state={companionState} size={78} accessory={companionSettings.accessory}/></div>
      </section>
      <section className="quick-grid" aria-label="Quick health actions">
        {quickActions.map(([title, Icon, detail]) => (
          <motion.button whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }} className="quick-card" key={title} onClick={() => goAsk(title)}>
            <span className="quick-icon"><Icon size={23}/></span><strong>{title}</strong><small>{detail}</small><ChevronRight size={18}/>
          </motion.button>
        ))}
      </section>
      <section className="dashboard-grid">
        <article className="dashboard-card streak-card"><div className="card-heading"><span><Flame size={20}/> Daily streak</span><b>3 days</b></div><div className="progress-ring"><strong>3</strong></div></article>
        <article className="dashboard-card"><div className="card-heading"><span><BookOpen size={20}/> Fact of the Day</span></div><p>Regular handwashing with soap can reduce many respiratory and stomach infections.</p></article>
        <article className="dashboard-card"><div className="card-heading"><span><Pill size={20}/> Today’s medicines</span></div><div className="empty-line"><span className="empty-dot"/><p>No medicines added yet</p></div><button className="text-button" onClick={() => goAsk("Help me set up my medicine schedule")}>Add medicine</button></article>
      </section>
    </>
  );
}

function AskPage({ text, setText, response, loading, listening, startVoice, readImage, ask, speak, updateUnderstood, imageBase64 }) {
  return (
    <section className="ask-layout">
      <div className="ask-heading"><p className="eyebrow">Health question</p><h1>How can I help?</h1></div>
      <div className="composer">
        <textarea aria-label="Health question" value={text} onChange={(e) => setText(e.target.value)} placeholder="Describe what happened, or what you need help understanding..." />
        <div className="composer-actions">
          <label className="icon-button upload-button" title="Upload report or image"><Upload size={20}/><input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={readImage}/></label>
          <button className={listening ? "voice-button listening" : "voice-button"} onClick={startVoice} aria-label="Start voice input"><Mic size={20}/><span>{listening ? "Listening..." : "Speak"}</span></button>
          <button className="primary-button" onClick={() => ask()} disabled={loading || (!text.trim() && !imageBase64)}>{loading ? "Thinking..." : "Ask Saathi"}</button>
        </div>
      </div>
      {loading && <div className="loading-card"><span/><span/><span/></div>}
      {response && (
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="answer-card">
          <div className="answer-heading"><span className="classification">{response.classification}</span><button className="icon-button" onClick={() => speak(response.answer || response.summary)} aria-label="Read answer aloud"><Volume2 size={20}/></button></div>
          {response.understood && <UnderstoodCard understood={response.understood} update={updateUnderstood}/>}
          {response.values?.length > 0 && <div className="value-grid">{response.values.map((value, i) => <article className={`value-card ${value.status}`} key={i}><strong>{value.name}</strong><b>{value.value} {value.unit || ""}</b><span>{value.status.replaceAll("_"," ")}</span><p>{value.meaning}</p></article>)}</div>}
          <p className="answer">{response.answer || response.summary}</p>
          {response.questionsForDoctor?.length > 0 && <div className="question-list"><strong>Questions to ask your doctor</strong>{response.questionsForDoctor.map((q,i)=><p key={i}>{q}</p>)}</div>}
          {response.trace && <details className="trace"><summary>Agent trace ({response.turnCount}/{response.turnLimit} turns)</summary>{response.trace.map((run,i)=><div className="trace-row" key={i}><b>{run.agent}</b><span>{run.durationMs} ms</span><code>{run.status}</code></div>)}</details>}
        </motion.section>
      )}
    </section>
  );
}

function UnderstoodCard({ understood, update }) {
  return (
    <details open className="understood">
      <summary>Here is what I understood — you can correct it</summary>
      <div className="understood-grid">
        <label>Document type<select value={understood.documentType} onChange={(e) => update("documentType",0,"",e.target.value)}><option value="lab_report">Lab report</option><option value="prescription">Prescription</option><option value="medicine_strip">Medicine strip</option><option value="unknown">Unknown</option></select></label>
        {understood.testNames.map((test,i)=><React.Fragment key={i}><label>Test name<input value={test.name} onChange={(e)=>update("testNames",i,"name",e.target.value)}/></label><label>Test value<input value={test.value||""} onChange={(e)=>update("testNames",i,"value",e.target.value)}/></label></React.Fragment>)}
        {understood.medicines.map((med,i)=><React.Fragment key={i}><label>Medicine name<input value={med.name} onChange={(e)=>update("medicines",i,"name",e.target.value)}/></label><label>Dosage<input value={med.dosage||""} onChange={(e)=>update("medicines",i,"dosage",e.target.value)}/></label></React.Fragment>)}
      </div>
    </details>
  );
}

function CareNavigator() {
  const [schemes,setSchemes] = React.useState([]);
  const [loading,setLoading] = React.useState(false);
  async function findSchemes() {
    setLoading(true);
    try {
      const res = await fetch("/api/tools/schemes",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({profile:{}})});
      const data = await res.json();
      setSchemes(data.result || []);
    } finally { setLoading(false); }
  }
  return (
    <section>
      <p className="eyebrow">Care Navigator</p><h1>Find the right next step</h1>
      <div className="care-grid">
        <article className="feature-card"><strong>Choose a facility</strong><p>Start at a primary health centre or clinic for non-emergency concerns. Ask for a referral if specialist review is needed.</p></article>
        <article className="feature-card"><strong>Nearby-care checklist</strong><ul><li>Identity and address proof</li><li>Old reports and prescription list</li><li>Medicine list and allergies</li><li>Emergency contact</li></ul></article>
      </div>
      <button className="primary-button" onClick={findSchemes} disabled={loading}>{loading?"Checking...":"Show public health schemes"}</button>
      {schemes.length>0 && <div className="scheme-grid">{schemes.map((scheme)=><article className="scheme-card" key={scheme.name}><strong>{scheme.name}</strong><p>{scheme.eligibility}</p><b>Documents</b><ul>{scheme.documents.map((doc)=><li key={doc}>{doc}</li>)}</ul><p>{scheme.verification}</p><a href={scheme.link} target="_blank" rel="noreferrer">Verify official website</a></article>)}</div>}
    </section>
  );
}

function MedicineTracker() {
  const [medicines,setMedicines] = React.useState(()=>JSON.parse(localStorage.getItem("ss-medicines")||"[]"));
  const [name,setName] = React.useState("");
  const [dose,setDose] = React.useState("");
  const [time,setTime] = React.useState("08:00");
  function add() {
    if(!name.trim()) return;
    const next=[...medicines,{id:crypto.randomUUID(),name:name.trim(),dose:dose.trim(),time,taken:false}];
    setMedicines(next); localStorage.setItem("ss-medicines",JSON.stringify(next)); setName("");setDose("");
  }
  function toggle(id) {
    const next=medicines.map((med)=>med.id===id?{...med,taken:!med.taken}:med);
    setMedicines(next);localStorage.setItem("ss-medicines",JSON.stringify(next));
  }
  function remove(id) {
    const next=medicines.filter((med)=>med.id!==id);
    setMedicines(next);localStorage.setItem("ss-medicines",JSON.stringify(next));
  }
  const progress=medicines.length ? Math.round(medicines.filter((m)=>m.taken).length/medicines.length*100):0;
  return (
    <section><p className="eyebrow">Medicine Tracker</p><h1>Your daily medicines</h1>
      <div className="tracker-progress"><strong>{progress}%</strong><span>Today’s adherence</span><div><i style={{width:`${progress}%`}}/></div></div>
      <div className="medicine-form"><input aria-label="Medicine name" value={name} onChange={(e)=>setName(e.target.value)} placeholder="Medicine name"/><input aria-label="Dosage" value={dose} onChange={(e)=>setDose(e.target.value)} placeholder="Printed dose"/><input aria-label="Reminder time" type="time" value={time} onChange={(e)=>setTime(e.target.value)}/><button className="primary-button" onClick={add}>Add medicine</button></div>
      <div className="medicine-list">{medicines.length===0?<p className="empty-state">No medicines added. Add exactly the name and printed instructions, but confirm changes with a pharmacist.</p>:medicines.map((med)=><article className={med.taken?"medicine-row taken":"medicine-row"} key={med.id}><button className="check-button" onClick={()=>toggle(med.id)} aria-label={`Mark ${med.name} taken`}>{med.taken?"✓":""}</button><div><strong>{med.name}</strong><small>{med.dose||"Dose on prescription"} · {med.time}</small></div><button className="text-button" onClick={()=>remove(med.id)}>Remove</button></article>)}</div>
    </section>
  );
}

function FirstAid() {
  const topics=["cuts","burns","choking","fainting","fever","heatstroke","snakebite","nosebleed","fracture","poisoning"];
  const [topic,setTopic]=React.useState("cuts");
  const [guide,setGuide]=React.useState(null);
  const [loading,setLoading]=React.useState(false);
  async function getGuide(selected=topic) {
    setLoading(true);
    try {
      const res=await fetch("/api/tools/first-aid",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({topic:selected})});
      setGuide((await res.json()).result);
    } finally {setLoading(false);}
  }
  React.useEffect(()=>{getGuide("cuts")},[]);
  function selectTopic(selected){setTopic(selected);getGuide(selected);}
  return (
    <section><p className="eyebrow">First Aid</p><h1>Calm, step-by-step help</h1>
      <div className="topic-pills">{topics.map((item)=><button className={topic===item?"active":""} key={item} onClick={()=>selectTopic(item)}>{item}</button>)}</div>
      {loading?<p>Loading guidance...</p>:guide&&<article className="first-aid-card"><strong>{topic} — first steps</strong><ol>{guide.steps.map((step)=><li key={step}>{step}</li>)}</ol><div className="emergency-box"><b>Call emergency services if:</b><ul>{guide.emergencyTriggers.map((trigger)=><li key={trigger}>{trigger}</li>)}</ul></div></article>}
    </section>
  );
}

function BrainBoost() {
  const [tab,setTab]=React.useState("Daily");
  const [questions,setQuestions]=React.useState([]);
  const [index,setIndex]=React.useState(0);
  const [selected,setSelected]=React.useState(null);
  const [xp,setXp]=React.useState(()=>Number(localStorage.getItem("ss-xp")||0));
  const [streak,setStreak]=React.useState(()=>Number(localStorage.getItem("ss-streak")||0));
  const [leaderboard,setLeaderboard]=React.useState(false);
  const [nickname,setNickname]=React.useState(()=>localStorage.getItem("ss-nickname")||"");
  const [completed,setCompleted]=React.useState(false);

  async function load() {
    const res=await fetch("/api/quiz/questions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({count:5,category:"All"})});
    setQuestions((await res.json()).questions||[]);
    setIndex(0);setSelected(null);setCompleted(false);
  }
  React.useEffect(()=>{load()},[]);

  async function answer(correctIndex,optionIndex) {
    if(selected!==null)return;
    setSelected(optionIndex);
    const res=await fetch("/api/quiz/submit",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({questionId:questions[index].id,selectedIndex:optionIndex,correct:optionIndex===correctIndex})});
    const result=await res.json();
    if(result.xpEarned){const next=xp+result.xpEarned;setXp(next);localStorage.setItem("ss-xp",String(next));}
  }
  function next() {
    if(index>=questions.length-1){
      setCompleted(true);
      const next=streak+1;setStreak(next);localStorage.setItem("ss-streak",String(next));
      confetti({particleCount:60,spread:70,origin:{y:.7}});
      return;
    }
    setIndex((v)=>v+1);setSelected(null);
  }
  const question=questions[index];
  return (
    <section>
      <p className="eyebrow">Brain Boost</p><h1>Daily Challenge</h1>
      <div className="quiz-tabs"><button className={tab==="Daily"?"active":""} onClick={()=>setTab("Daily")}>Daily Challenge</button><button className={tab==="Leaderboard"?"active":""} onClick={()=>setTab("Leaderboard")}>Leaderboard</button></div>
      {tab==="Daily" ? (
        completed ? <article className="quiz-card"><strong>Challenge complete!</strong><p>You earned XP and kept your daily streak moving.</p><button className="primary-button" onClick={load}>Start again</button></article> :
        question ? <article className="quiz-card"><div className="quiz-meta"><span>{question.category}</span><b>{index+1}/5</b></div><h2>{question.question}</h2><div className="quiz-options">{question.options.map((option,i)=><button key={option} className={selected===i?(i===question.correctIndex?"correct":"wrong"):selected!==null&&i===question.correctIndex?"correct":""} onClick={()=>answer(question.correctIndex,i)}>{option}</button>)}</div>{selected!==null&&<div className="quiz-explanation"><strong>{selected===question.correctIndex?"Correct!":"Good try!"}</strong><p>{question.explanation}</p><button className="primary-button" onClick={next}>{index===questions.length-1?"Finish":"Next"}</button></div>}</article> : <p>Loading challenge...</p>
      ) : (
        <div className="leaderboard-card"><div className="leaderboard-toggle"><label><input type="checkbox" checked={leaderboard} onChange={(e)=>setLeaderboard(e.target.checked)} /> Opt in to nickname-only leaderboard</label></div><label>Nickname<input value={nickname} onChange={(e)=>setNickname(e.target.value.slice(0,20).replace(/[^\p{L}\p{N}_ -]/gu,""))}/></label><button className="primary-button" onClick={()=>{localStorage.setItem("ss-nickname",nickname);}}>Save nickname</button><div className="rank-list"><div><b>{nickname||"You"}</b><span>{xp} XP</span><em>{xp>=3000?"Gold":xp>=1500?"Silver":"Bronze"}</em></div><div><b>CuriousMango</b><span>1,820 XP</span><em>Silver</em></div><div><b>HealthyPeacock</b><span>980 XP</span><em>Bronze</em></div></div><p className="privacy-note">Only a nickname, companion and XP are shown. Health data is never included.</p></div>
      )}
      <div className="xp-bar"><div><Flame size={18}/><strong>{streak} day streak</strong></div><div><Brain size={18}/><strong>{xp} XP · Level {Math.floor(xp/500)+1}</strong></div></div>
    </section>
  );
}

function MyData() {
  const [saved,setSaved]=React.useState(()=>JSON.parse(localStorage.getItem("ss-health-notes")||"[]"));
  function addNote() {
    const content=window.prompt("Add a health note only if you want it saved:");
    if(!content?.trim()) return;
    const next=[...saved,{id:crypto.randomUUID(),content:content.trim(),createdAt:new Date().toISOString()}];
    setSaved(next);localStorage.setItem("ss-health-notes",JSON.stringify(next));
  }
  function deleteAll() {
    if(!window.confirm("Delete all local SwasthSaathi app data? This cannot be undone.")) return;
    ["ss-medicines","ss-health-notes","ss-profile"].forEach((key)=>localStorage.removeItem(key));
    setSaved([]);window.alert("Local app data has been deleted.");
  }
  return (
    <section><p className="eyebrow">My Data</p><h1>Privacy and saved information</h1>
      <div className="feature-card"><strong>Explicit consent</strong><p>Health notes are saved only when you choose to add them.</p><button className="primary-button" onClick={addNote}>Add health note</button></div>
      <div className="data-list">{saved.map((note)=><article key={note.id}><p>{note.content}</p><small>{new Date(note.createdAt).toLocaleString()}</small></article>)}</div>
      <button className="danger-button" onClick={deleteAll}>Delete all my data</button>
    </section>
  );
}

function ReportsPage() {
  return <section><p className="eyebrow">My Reports</p><h1>Reports and prescriptions</h1><div className="empty-state"><FileText size={32}/><p>Use Ask to upload a report or prescription. It will appear here after cloud storage is connected.</p></div></section>;
}

function PlaceholderPage({ title }) {
  return (
    <section className="placeholder-page"><div className="illustration">S</div><p className="eyebrow">SwasthSaathi</p><h1>{title}</h1><p>This section is ready for the next health workflow.</p></section>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<React.StrictMode><App/></React.StrictMode>);
