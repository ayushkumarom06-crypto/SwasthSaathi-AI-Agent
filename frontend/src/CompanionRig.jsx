import React from "react";
import { motion } from "framer-motion";

export const companions = [
  { id:"owl", name:"Saathi", kind:"owl", color:"#7C5CFC", accent:"#FFC83D" },
  { id:"robot", name:"Bolt", kind:"robot", color:"#64748B", accent:"#14B8A6" },
  { id:"cat", name:"Mitti", kind:"cat", color:"#F97316", accent:"#FFC83D" },
  { id:"panda", name:"Bamboo", kind:"panda", color:"#334155", accent:"#F8FAFC" },
  { id:"plant", name:"Sprout", kind:"plant", color:"#22C55E", accent:"#14B8A6" },
  { id:"fox", name:"Ember", kind:"fox", color:"#EA580C", accent:"#FF6B8B" },
  { id:"penguin", name:"Pebble", kind:"penguin", color:"#334155", accent:"#E0F2FE" },
  { id:"cloud", name:"Nimbus", kind:"cloud", color:"#60A5FA", accent:"#FFFFFF" },
  { id:"dragon", name:"Zippy", kind:"dragon", color:"#14B8A6", accent:"#FFC83D" },
  { id:"bunny", name:"Cotton", kind:"bunny", color:"#F3E8FF", accent:"#FF6B8B" }
];

export function CompanionRig({ companionId="owl", name, color, state="idle", serious=false, size=92, accessory="", reducedMotion=false }) {
  const companion = companions.find((item)=>item.id===companionId) || companions[0];
  const body = color || companion.color;
  const animated = reducedMotion ? {} : state === "listening"
    ? { rotate:[-3,3,-3], transition:{repeat:Infinity,duration:1.2}}
    : state === "thinking"
      ? { y:[0,-6,0], transition:{repeat:Infinity,duration:.8}}
      : state === "celebrating"
        ? { y:[0,-18,0], rotate:[0,8,-8,0], transition:{duration:.6}}
        : state === "concerned"
          ? { y:[0,3,0], transition:{repeat:Infinity,duration:1.5}}
          : { y:[0,-4,0], transition:{repeat:Infinity,duration:2.2}};

  return (
    <motion.div className={`companion-rig kind-${companion.kind}`} style={{width:size,height:size,"--body":body,"--accent":companion.accent}} animate={animated} aria-label={`${name || companion.name} companion, ${state}`}>
      <svg viewBox="0 0 100 100" role="img">
        {companion.kind==="owl" && <><path d="M18 38L28 14l14 16M82 38L72 14l-14 16" fill="var(--body)"/><ellipse cx="50" cy="54" rx="38" ry="40" fill="var(--body)"/><circle cx="35" cy="48" r="13" fill="#fff"/><circle cx="65" cy="48" r="13" fill="#fff"/><circle cx="35" cy="48" r="5" fill="#25233A"/><circle cx="65" cy="48" r="5" fill="#25233A"/><path d="M45 64l5 8 5-8z" fill="var(--accent)"/></>}
        {companion.kind==="robot" && <><rect x="14" y="21" rx="18" width="72" height="64" fill="var(--body)"/><rect x="26" y="34" rx="10" width="48" height="28" fill="#EAF0F8"/><circle cx="40" cy="48" r="5" fill="#25233A"/><circle cx="60" cy="48" r="5" fill="#25233A"/><path d="M50 21v-11M44 10h12" stroke="var(--accent)" strokeWidth="5"/></>}
        {companion.kind==="cat" && <><path d="M20 36l5-25 20 18M80 36l-5-25-20 18" fill="var(--body)"/><ellipse cx="50" cy="53" rx="37" ry="38" fill="var(--body)"/><circle cx="35" cy="49" r="5" fill="#25233A"/><circle cx="65" cy="49" r="5" fill="#25233A"/><path d="M45 62l5 5 5-5M50 67v8" fill="none" stroke="#25233A" strokeWidth="3"/></>}
        {companion.kind==="panda" && <><circle cx="22" cy="31" r="15" fill="#334155"/><circle cx="78" cy="31" r="15" fill="#334155"/><ellipse cx="50" cy="54" rx="38" ry="40" fill="#F8FAFC"/><ellipse cx="35" cy="49" rx="12" ry="15" fill="#334155"/><ellipse cx="65" cy="49" rx="12" ry="15" fill="#334155"/><circle cx="36" cy="49" r="4" fill="#fff"/><circle cx="64" cy="49" r="4" fill="#fff"/><circle cx="50" cy="68" r="7" fill="#334155"/></>}
        {companion.kind==="plant" && <><path d="M50 89V44" stroke="#166534" strokeWidth="7"/><ellipse cx="35" cy="45" rx="23" ry="13" transform="rotate(35 35 45)" fill="var(--body)"/><ellipse cx="67" cy="38" rx="23" ry="13" transform="rotate(-35 67 38)" fill="var(--accent)"/><ellipse cx="50" cy="72" rx="28" ry="19" fill="#8A5A44"/><circle cx="42" cy="69" r="3" fill="#25233A"/><circle cx="58" cy="69" r="3" fill="#25233A"/></>}
        {["fox","penguin","cloud","dragon","bunny"].includes(companion.kind) && <><ellipse cx="50" cy="53" rx="38" ry="40" fill="var(--body)"/><circle cx="36" cy="49" r="5" fill="#25233A"/><circle cx="64" cy="49" r="5" fill="#25233A"/><circle cx="50" cy="67" r="7" fill="var(--accent)"/></>}
      </svg>
      {accessory==="glasses"&&<span className="rig-glasses">◉ ◉</span>}
      {accessory==="hat"&&<span className="rig-hat">▲</span>}
      {accessory==="bow"&&<span className="rig-bow">🎀</span>}
      {accessory==="scarf"&&<span className="rig-scarf"/>}
      {accessory==="headphones"&&<span className="rig-headphones">∩</span>}
      {accessory==="cape"&&<span className="rig-cape"/>}
      {accessory==="doctor"&&<span className="rig-doctor">✚</span>}
    </motion.div>
  );
}

export function CompanionCustomizer({ state, serious, setSerious }) {
  const [settings,setSettings]=React.useState(()=>JSON.parse(localStorage.getItem("ss-companion")||"{}"));
  const update=(key,value)=>setSettings((old)=>{const next={...old,[key]:value};localStorage.setItem("ss-companion",JSON.stringify(next));return next});
  return (
    <section className="customizer">
      <p className="eyebrow">Companion</p><h1>Make it yours</h1>
      <div className="customizer-grid">
        <div className="preview-card"><CompanionRig companionId={settings.companionId||"owl"} name={settings.name||"Saathi"} color={settings.color} state={state} serious={serious} size={180} accessory={settings.accessory} /><strong>{settings.name||"Saathi"}</strong></div>
        <div className="settings-card">
          <label>Name<input value={settings.name||""} onChange={(e)=>update("name",e.target.value)} placeholder="Saathi"/></label>
          <label>Companion<select value={settings.companionId||"owl"} onChange={(e)=>update("companionId",e.target.value)}>{companions.map((item)=><option value={item.id} key={item.id}>{item.name}</option>)}</select></label>
          <label>Body color<select value={settings.color||companions.find(c=>c.id==(settings.companionId||"owl"))?.color} onChange={(e)=>update("color",e.target.value)}><option value="#7C5CFC">Purple</option><option value="#14B8A6">Teal</option><option value="#FFC83D">Yellow</option><option value="#FF6B8B">Coral</option><option value="#64748B">Slate</option></select></label>
          <label>Accessory<select value={settings.accessory||""} onChange={(e)=>update("accessory",e.target.value)}><option value="">None</option><option value="glasses">Glasses</option><option value="hat">Hat</option><option value="bow">Bow</option><option value="scarf">Scarf</option><option value="headphones">Headphones</option><option value="cape">Cape</option><option value="doctor">Doctor’s cap</option></select></label>
          <label className="toggle-row"><span>Serious mode</span><input type="checkbox" checked={serious} onChange={(e)=>setSerious(e.target.checked)}/></label>
        </div>
      </div>
    </section>
  );
}
