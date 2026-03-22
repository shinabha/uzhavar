import { useState, useEffect } from "react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from "recharts";

const link = document.createElement("link");
link.rel = "stylesheet";
link.href = "https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Exo+2:wght@300;400;600;700&family=Share+Tech+Mono&display=swap";
document.head.appendChild(link);

// ── DATA ─────────────────────────────────────────────────────────────────
const YEARLY = [
  { year: "2018", rice: 3.6, wheat: 3.2, maize: 2.7 },
  { year: "2019", rice: 3.9, wheat: 3.3, maize: 2.8 },
  { year: "2020", rice: 4.0, wheat: 3.4, maize: 2.9 },
  { year: "2021", rice: 4.1, wheat: 3.5, maize: 3.0 },
  { year: "2022", rice: 4.0, wheat: 3.6, maize: 2.9 },
  { year: "2023", rice: 4.2, wheat: 3.7, maize: 3.1 },
  { year: "2024", rice: 4.3, wheat: 3.8, maize: 3.2 },
];

const RAINFALL = [
  { m: "Jan", r: 18 },  { m: "Feb", r: 22 },  { m: "Mar", r: 15 },
  { m: "Apr", r: 28 },  { m: "May", r: 52 },  { m: "Jun", r: 165 },
  { m: "Jul", r: 312 }, { m: "Aug", r: 285 }, { m: "Sep", r: 178 },
  { m: "Oct", r: 68 },  { m: "Nov", r: 24 },  { m: "Dec", r: 12 },
];

const STATES = [
  { s: "Punjab",  w: 170, r: 120 },
  { s: "UP",      w: 140, r: 160 },
  { s: "MP",      w: 90,  r: 40  },
  { s: "Haryana", w: 110, r: 45  },
  { s: "WB",      w: 10,  r: 150 },
  { s: "AP",      w: 5,   r: 135 },
];

const CROPS = [
  { name: "Rice",    emoji: "🌾", yield: 4.2, prod: 184, delta: "+4.2%", up: true,  color: "#00FFC8" },
  { name: "Wheat",   emoji: "🌿", yield: 3.6, prod: 110, delta: "+3.1%", up: true,  color: "#B4FF00" },
  { name: "Maize",   emoji: "🌽", yield: 3.0, prod: 29,  delta: "+2.0%", up: true,  color: "#FFD700" },
  { name: "Cotton",  emoji: "🪴", yield: 2.1, prod: 26,  delta: "-1.2%", up: false, color: "#FF6EC7" },
  { name: "Pulses",  emoji: "🫘", yield: 0.9, prod: 25,  delta: "+1.5%", up: true,  color: "#A78BFA" },
  { name: "Soybean", emoji: "🌱", yield: 1.2, prod: 15,  delta: "+5.0%", up: true,  color: "#00B4FF" },
];

const SOIL = [
  { name: "Nitrogen",   val: 62, icon: "N"   },
  { name: "Phosphorus", val: 74, icon: "P"   },
  { name: "Potassium",  val: 55, icon: "K"   },
  { name: "pH Balance", val: 80, icon: "pH"  },
  { name: "Moisture",   val: 68, icon: "H₂O" },
  { name: "Organic",    val: 40, icon: "Org" },
];

const FERT = [
  { name: "Urea",    actual: 82, rec: 65, color: "#FF6EC7" },
  { name: "DAP",     actual: 48, rec: 40, color: "#00FFC8" },
  { name: "MOP",     actual: 18, rec: 22, color: "#B4FF00" },
  { name: "Organic", actual: 12, rec: 30, color: "#FFD700" },
];

const KPI = [
  { emoji: "🌾", label: "Foodgrain",  value: 3316, display: "3,316", unit: "Lakh MT",  delta: "+4.2%", up: true,  color: "#00FFC8" },
  { emoji: "📈", label: "Avg Yield",  value: 248,  display: "2.48",  unit: "T / Ha",   delta: "+3.1%", up: true,  color: "#B4FF00" },
  { emoji: "🗺️", label: "Sown Area",  value: 140,  display: "140M",  unit: "Hectares", delta: "-0.8%", up: false, color: "#FF6EC7" },
  { emoji: "🌧️", label: "Rainfall",   value: 1179, display: "1,179", unit: "mm / yr",  delta: "-5.3%", up: false, color: "#00B4FF" },
];

const TICKS = [
  { l: "RICE YIELD",  v: "4.2 T/Ha",   up: true  },
  { l: "WHEAT PROD",  v: "110 LMT",    up: true  },
  { l: "RAINFALL",    v: "1179mm",     up: false },
  { l: "SOIL HEALTH", v: "63/100",     up: true  },
  { l: "FERT USE",    v: "↑6.2%",      up: false },
  { l: "KHARIF",      v: "108.6 MHa",  up: true  },
  { l: "RABI AREA",   v: "67.4 MHa",   up: true  },
  { l: "CROP INS",    v: "₹12,400Cr",  up: true  },
];

const soilColor = v => v >= 70 ? "#B4FF00" : v >= 50 ? "#00FFC8" : "#FF2D78";

// ── TOOLTIP ───────────────────────────────────────────────────────────────
const Tt = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "rgba(2,6,14,0.97)",
      border: "1px solid rgba(0,255,200,0.25)",
      borderRadius: 8, padding: "10px 14px",
      fontFamily: "Share Tech Mono", fontSize: 11,
      boxShadow: "0 0 20px rgba(0,255,200,0.15)"
    }}>
      <div style={{ color: "#2A4060", marginBottom: 5, letterSpacing: 1 }}>{label}</div>
      {payload.map(p => (
        <div key={p.dataKey} style={{ display: "flex", justifyContent: "space-between", gap: 16, marginBottom: 2 }}>
          <span style={{ color: p.color }}>{p.dataKey}</span>
          <span style={{ color: "#D0E8FF" }}>{p.value}</span>
        </div>
      ))}
    </div>
  );
};

// ── STYLES ────────────────────────────────────────────────────────────────
const css = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg:     #020408;
    --s1:     #060D14;
    --s2:     #0A1520;
    --cyan:   #00FFC8;
    --lime:   #B4FF00;
    --pink:   #FF2D78;
    --purple: #A78BFA;
    --gold:   #FFD700;
    --blue:   #00B4FF;
    --text:   #D0E8FF;
    --muted:  #2A4060;
    --fn: 'Orbitron', sans-serif;
    --fb: 'Exo 2', sans-serif;
    --fm: 'Share Tech Mono', monospace;
  }

  html { scroll-behavior: smooth; }
  body {
    background: var(--bg);
    color: var(--text);
    font-family: var(--fb);
    width: 100%;
    overflow-x: hidden;
    min-height: 100vh;
  }

  /* BG EFFECTS */
  .bg-fixed {
    position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden;
  }
  .bg-grid {
    position: absolute; inset: -60px;
    background-image:
      linear-gradient(rgba(0,255,200,0.035) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0,255,200,0.035) 1px, transparent 1px);
    background-size: 48px 48px;
    animation: bgDrift 18s linear infinite;
  }
  @keyframes bgDrift { to { transform: translate(48px, 48px); } }

  .orb {
    position: absolute; border-radius: 50%;
    filter: blur(100px); animation: orbPulse 7s ease-in-out infinite;
  }
  .o1 { width: 500px; height: 500px; background: #00FFC8; top: -200px; left: -200px; opacity: 0.1; animation-delay: 0s; }
  .o2 { width: 400px; height: 400px; background: #A78BFA; bottom: -150px; right: -150px; opacity: 0.1; animation-delay: 2.5s; }
  .o3 { width: 280px; height: 280px; background: #FF2D78; top: 35%; left: 50%; opacity: 0.07; animation-delay: 5s; }
  .o4 { width: 200px; height: 200px; background: #B4FF00; top: 15%; right: 10%; opacity: 0.08; animation-delay: 1s; }
  @keyframes orbPulse {
    0%,100% { transform: scale(1); opacity: inherit; }
    50%      { transform: scale(1.2); }
  }

  .scanlines {
    position: fixed; inset: 0; z-index: 9999; pointer-events: none;
    background: repeating-linear-gradient(
      0deg, transparent, transparent 3px,
      rgba(0,255,200,0.007) 3px, rgba(0,255,200,0.007) 4px
    );
  }

  /* PAGE */
  .page { position: relative; z-index: 1; width: 100%; min-height: 100vh; }

  /* HEADER */
  .hdr {
    width: 100%;
    display: flex; align-items: center; justify-content: space-between;
    padding: 14px 32px;
    background: rgba(2,4,8,0.9);
    backdrop-filter: blur(24px);
    border-bottom: 1px solid rgba(0,255,200,0.12);
    position: sticky; top: 0; z-index: 200;
  }
  .logo-text {
    font-family: var(--fn); font-size: 22px; font-weight: 900;
    letter-spacing: 5px;
    background: linear-gradient(90deg, var(--cyan) 0%, var(--lime) 50%, var(--cyan) 100%);
    background-size: 200%;
    -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
    animation: logoFlow 3s linear infinite;
    filter: drop-shadow(0 0 12px rgba(0,255,200,0.6));
  }
  @keyframes logoFlow { 0%{background-position:0%} 100%{background-position:200%} }
  .logo-sub { font-family:var(--fm); font-size:9px; color:var(--muted); letter-spacing:3px; margin-top:3px; }

  .hdr-tabs { display:flex; gap:6px; }
  .htab {
    font-family:var(--fm); font-size:10px; letter-spacing:2px; text-transform:uppercase;
    padding:7px 18px; border-radius:4px; border:1px solid var(--muted);
    background:transparent; color:var(--muted); cursor:pointer; transition:all 0.2s;
  }
  .htab:hover { color:var(--cyan); border-color:var(--cyan); }
  .htab.on {
    color:var(--cyan); border-color:var(--cyan);
    background:rgba(0,255,200,0.08);
    box-shadow: 0 0 14px rgba(0,255,200,0.2);
  }

  .live-badge {
    display:flex; align-items:center; gap:8px;
    font-family:var(--fm); font-size:10px; color:var(--cyan); letter-spacing:3px;
    border:1px solid rgba(0,255,200,0.3); padding:7px 16px; border-radius:4px;
    background:rgba(0,255,200,0.05);
  }
  .ldot {
    width:8px; height:8px; border-radius:50%;
    background:var(--cyan); box-shadow:0 0 10px var(--cyan);
    animation: ldBlink 1.4s infinite;
  }
  @keyframes ldBlink { 0%,100%{opacity:1;box-shadow:0 0 10px var(--cyan)} 50%{opacity:0.2;box-shadow:none} }

  /* TICKER */
  .ticker-wrap { overflow:hidden; padding:9px 0; background:rgba(0,255,200,0.025); border-bottom:1px solid rgba(0,255,200,0.08); }
  .ticker-inner { display:flex; gap:56px; white-space:nowrap; animation:tickRun 22s linear infinite; }
  @keyframes tickRun { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
  .tick-it { display:flex; align-items:center; gap:8px; flex-shrink:0; font-family:var(--fm); font-size:11px; color:var(--muted); }
  .tick-it .hi{color:var(--cyan)} .tick-it .up{color:var(--lime)} .tick-it .dn{color:var(--pink)}

  /* MAIN */
  .main { padding: 24px 32px; width: 100%; }

  /* SECTION LABEL */
  .slbl {
    font-family:var(--fm); font-size:10px; color:var(--cyan);
    letter-spacing:4px; text-transform:uppercase; margin-bottom:14px;
    display:flex; align-items:center; gap:10px;
  }
  .slbl::before { content:'▸'; color:var(--lime); font-size:12px; }
  .slbl::after  { content:''; flex:1; height:1px; background:linear-gradient(90deg,rgba(0,255,200,0.2),transparent); }

  /* KPI ROW */
  .kpi-row {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 14px;
    margin-bottom: 24px;
    width: 100%;
  }
  @media(max-width:900px) { .kpi-row { grid-template-columns: repeat(2,1fr); } }
  @media(max-width:480px) { .kpi-row { grid-template-columns: 1fr 1fr; } }

  .kcard {
    background: rgba(6,13,20,0.85);
    border: 1px solid rgba(0,255,200,0.12);
    border-radius: 14px; padding: 20px 18px;
    backdrop-filter: blur(20px);
    position: relative; overflow: hidden;
    transition: transform 0.25s, box-shadow 0.25s;
    animation: riseUp 0.6s ease both;
  }
  .kcard:hover { transform: translateY(-5px); box-shadow: 0 10px 36px rgba(0,255,200,0.1); }
  .kcard::before {
    content:''; position:absolute; top:0; left:0; right:0; height:2px;
    background:var(--kc,var(--cyan)); box-shadow:0 0 14px var(--kc,var(--cyan));
  }
  .kcard::after {
    content:''; position:absolute; bottom:-20px; right:-20px;
    width:90px; height:90px; border-radius:50%;
    background:var(--kc,var(--cyan)); opacity:0.04; filter:blur(24px);
  }
  @keyframes riseUp { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }

  .ke { font-size:22px; margin-bottom:8px; display:block; }
  .kl { font-family:var(--fm); font-size:9px; color:var(--muted); letter-spacing:2px; text-transform:uppercase; margin-bottom:5px; }
  .kv { font-family:var(--fn); font-size:32px; font-weight:900; letter-spacing:2px; line-height:1; margin-bottom:3px; }
  .ku { font-family:var(--fm); font-size:9px; color:var(--muted); margin-bottom:8px; }
  .kd { font-family:var(--fm); font-size:11px; font-weight:700; }
  .kd.up{color:var(--lime);text-shadow:0 0 8px var(--lime)} .kd.dn{color:var(--pink);text-shadow:0 0 8px var(--pink)}

  /* GRID LAYOUTS */
  .g2 { display:grid; grid-template-columns:1.4fr 1fr; gap:16px; margin-bottom:16px; width:100%; }
  .g3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:16px; margin-bottom:16px; width:100%; }
  @media(max-width:1100px) { .g2 { grid-template-columns:1fr; } }
  @media(max-width:1000px) { .g3 { grid-template-columns:1fr 1fr; } }
  @media(max-width:640px)  { .g3 { grid-template-columns:1fr; } }

  /* GLASS CARD */
  .gc {
    background: rgba(6,13,20,0.8);
    border: 1px solid rgba(0,255,200,0.1);
    border-radius: 16px; padding: 22px;
    backdrop-filter: blur(24px);
    position: relative; overflow: hidden;
    animation: riseUp 0.7s ease both;
    width: 100%;
  }
  .gc::before {
    content:''; position:absolute; inset:0; border-radius:16px;
    background:linear-gradient(135deg,rgba(0,255,200,0.025) 0%,transparent 60%);
    pointer-events:none;
  }
  .gt { font-family:var(--fn); font-size:14px; font-weight:700; letter-spacing:2px; color:var(--cyan); text-shadow:0 0 14px rgba(0,255,200,0.4); margin-bottom:2px; }
  .gs { font-family:var(--fm); font-size:9px; color:var(--muted); letter-spacing:2px; margin-bottom:16px; text-transform:uppercase; }

  /* CROP CARDS */
  .cgrid { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; }
  @media(max-width:500px) { .cgrid { grid-template-columns:repeat(2,1fr); } }

  .cc {
    background:rgba(0,255,200,0.03); border:1px solid rgba(0,255,200,0.08);
    border-radius:12px; padding:14px;
    transition:all 0.25s; cursor:default; position:relative; overflow:hidden;
  }
  .cc:hover { border-color:var(--cc,var(--cyan)); box-shadow:0 0 20px rgba(0,255,200,0.1); transform:scale(1.03); }
  .ce { font-size:18px; margin-bottom:5px; }
  .cn { font-family:var(--fb); font-weight:700; font-size:12px; margin-bottom:3px; }
  .cy { font-family:var(--fn); font-size:24px; font-weight:900; line-height:1; margin-bottom:2px; }
  .cm { font-family:var(--fm); font-size:9px; color:var(--muted); margin-bottom:4px; }
  .cd { font-family:var(--fm); font-size:10px; font-weight:700; }

  /* SOIL */
  .srow { display:flex; align-items:center; gap:10px; margin-bottom:11px; }
  .sico { font-family:var(--fm); font-size:8px; color:var(--muted); width:26px; text-align:center; flex-shrink:0; border:1px solid rgba(0,255,200,0.1); border-radius:4px; padding:2px; }
  .snm  { font-family:var(--fm); font-size:9px; color:var(--muted); width:68px; flex-shrink:0; letter-spacing:1px; }
  .str  { flex:1; height:7px; background:rgba(0,255,200,0.06); border-radius:4px; overflow:hidden; }
  .sfl  { height:100%; border-radius:4px; transition:width 1.4s cubic-bezier(.4,0,.2,1); position:relative; }
  .sfl::after { content:''; position:absolute; top:0;right:0;width:6px;height:100%; background:rgba(255,255,255,0.5); filter:blur(2px); border-radius:3px; }
  .spct { font-family:var(--fm); font-size:10px; width:24px; text-align:right; }

  /* FERT */
  .frow { display:flex; align-items:center; gap:10px; margin-bottom:14px; }
  .fnm  { font-family:var(--fm); font-size:10px; color:var(--muted); width:54px; flex-shrink:0; letter-spacing:1px; }
  .ftr  { flex:1; height:11px; background:rgba(0,255,200,0.04); border-radius:6px; position:relative; overflow:visible; }
  .ffl  { height:100%; border-radius:6px; position:relative; overflow:hidden; transition:width 1.1s ease; }
  .ffl::after { content:''; position:absolute; inset:0; background:linear-gradient(90deg,transparent 40%,rgba(255,255,255,0.15)); animation:fShimmer 2.5s infinite; }
  @keyframes fShimmer { 0%{transform:translateX(-100%)} 100%{transform:translateX(100%)} }
  .frl  { position:absolute; top:-4px; width:2px; height:19px; background:rgba(255,255,255,0.7); border-radius:1px; box-shadow:0 0 5px white; }
  .fvl  { font-family:var(--fm); font-size:10px; width:24px; text-align:right; }
  .fdl  { font-family:var(--fm); font-size:10px; width:30px; }

  /* ALERT */
  .alert {
    background:rgba(255,45,120,0.07); border:1px solid rgba(255,45,120,0.25);
    border-radius:10px; padding:12px 14px; font-family:var(--fm); font-size:11px;
    color:#FFB0C8; margin-top:14px; display:flex; gap:8px; align-items:flex-start;
    animation:alertGlow 2s ease-in-out infinite;
  }
  @keyframes alertGlow { 0%,100%{box-shadow:none} 50%{box-shadow:0 0 16px rgba(255,45,120,0.15)} }

  /* FOOTER */
  .foot {
    margin-top:24px; padding:14px 32px;
    border-top:1px solid rgba(0,255,200,0.08);
    display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;
    font-family:var(--fm); font-size:9px; color:var(--muted); letter-spacing:2px;
  }
`;

export default function App() {
  const [season, setSeason] = useState("Kharif");
  const [counts, setCounts] = useState([0, 0, 0, 0]);

  useEffect(() => {
    const targets = [3316, 248, 140, 1179];
    const steps = 55;
    let step = 0;
    const id = setInterval(() => {
      step++;
      const ease = 1 - Math.pow(1 - step / steps, 3);
      setCounts(targets.map(t => Math.round(t * ease)));
      if (step >= steps) clearInterval(id);
    }, 1800 / steps);
    return () => clearInterval(id);
  }, []);

  const fmtVal = (i) => {
    if (i === 0) return counts[0].toLocaleString();
    if (i === 1) return (counts[1] / 100).toFixed(2);
    if (i === 2) return counts[2] + "M";
    return counts[3].toLocaleString();
  };

  return (
    <>
      <style>{css}</style>

      {/* BG */}
      <div className="bg-fixed">
        <div className="bg-grid" />
        <div className="orb o1" /><div className="orb o2" />
        <div className="orb o3" /><div className="orb o4" />
      </div>
      <div className="scanlines" />

      <div className="page">
        {/* HEADER */}
        <div className="hdr">
          <div>
            <div className="logo-text">🌾 UZHAVAR</div>
            <div className="logo-sub">India · Agri Intelligence · FY 2024–25</div>
          </div>
          <div className="hdr-tabs">
            {["Kharif","Rabi","Zaid"].map(s => (
              <button key={s} className={`htab${season===s?" on":""}`} onClick={()=>setSeason(s)}>{s}</button>
            ))}
          </div>
          <div className="live-badge"><div className="ldot" />LIVE DATA</div>
        </div>

        {/* TICKER */}
        <div className="ticker-wrap">
          <div className="ticker-inner">
            {[...TICKS,...TICKS,...TICKS].map((t,i) => (
              <div className="tick-it" key={i}>
                <span className="hi">◆</span>
                <span>{t.l}</span>
                <span className={t.up?"up":"dn"}>{t.v}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="main">

          {/* KPIs */}
          <div className="slbl">KEY METRICS · FY 2024–25</div>
          <div className="kpi-row">
            {KPI.map((k,i) => (
              <div className="kcard" key={i} style={{"--kc":k.color,animationDelay:`${i*0.1}s`}}>
                <span className="ke">{k.emoji}</span>
                <div className="kl">{k.label}</div>
                <div className="kv" style={{color:k.color,textShadow:`0 0 20px ${k.color}`}}>{fmtVal(i)}</div>
                <div className="ku">{k.unit}</div>
                <div className={`kd ${k.up?"up":"dn"}`}>{k.up?"▲":"▼"} {k.delta} YoY</div>
              </div>
            ))}
          </div>

          {/* Yield Trend + Crop Cards */}
          <div className="slbl">CROP YIELD ANALYSIS · {season.toUpperCase()}</div>
          <div className="g2">
            <div className="gc">
              <div className="gt">YIELD TRENDS 2018–2024</div>
              <div className="gs">Rice · Wheat · Maize · T/Ha</div>
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={YEARLY} margin={{top:5,right:8,left:-18,bottom:0}}>
                  <defs>
                    {[["rice","#00FFC8"],["wheat","#B4FF00"],["maize","#FFD700"]].map(([k,c])=>(
                      <linearGradient key={k} id={`g_${k}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor={c} stopOpacity={0.35}/>
                        <stop offset="95%" stopColor={c} stopOpacity={0}/>
                      </linearGradient>
                    ))}
                  </defs>
                  <CartesianGrid stroke="rgba(0,255,200,0.05)" strokeDasharray="4 4"/>
                  <XAxis dataKey="year" tick={{fill:"#2A4060",fontSize:9,fontFamily:"Share Tech Mono"}} tickLine={false} axisLine={false}/>
                  <YAxis tick={{fill:"#2A4060",fontSize:9,fontFamily:"Share Tech Mono"}} tickLine={false} axisLine={false}/>
                  <Tooltip content={<Tt/>}/>
                  {[["rice","#00FFC8"],["wheat","#B4FF00"],["maize","#FFD700"]].map(([k,c])=>(
                    <Area key={k} type="monotone" dataKey={k} stroke={c} strokeWidth={2.5}
                      fill={`url(#g_${k})`} dot={false} animationDuration={1400}/>
                  ))}
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="gc">
              <div className="gt">CROP STATUS</div>
              <div className="gs">{season} · All India Avg</div>
              <div className="cgrid">
                {CROPS.map(c => (
                  <div className="cc" key={c.name} style={{"--cc":c.color}}>
                    <div className="ce">{c.emoji}</div>
                    <div className="cn">{c.name}</div>
                    <div className="cy" style={{color:c.color,textShadow:`0 0 12px ${c.color}`}}>{c.yield}</div>
                    <div className="cm">T/Ha · {c.prod} LMT</div>
                    <div className="cd" style={{color:c.up?"#B4FF00":"#FF2D78"}}>{c.up?"▲":"▼"} {c.delta}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Rainfall + Soil + Fert */}
          <div className="slbl">CLIMATE · SOIL HEALTH · FERTILIZER</div>
          <div className="g3">

            {/* Rainfall */}
            <div className="gc">
              <div className="gt">RAINFALL 🌧️</div>
              <div className="gs">Monthly · Pan-India · mm</div>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={RAINFALL} margin={{top:5,right:5,left:-24,bottom:0}}>
                  <CartesianGrid stroke="rgba(0,255,200,0.05)" strokeDasharray="3 3"/>
                  <XAxis dataKey="m" tick={{fill:"#2A4060",fontSize:9,fontFamily:"Share Tech Mono"}} tickLine={false} axisLine={false}/>
                  <YAxis tick={{fill:"#2A4060",fontSize:9,fontFamily:"Share Tech Mono"}} tickLine={false} axisLine={false}/>
                  <Tooltip content={<Tt/>}/>
                  <Bar dataKey="r" radius={[4,4,0,0]} animationDuration={1400}>
                    {RAINFALL.map((d,i)=>(
                      <Cell key={i}
                        fill={d.r>200?"#00B4FF":d.r>80?"#00FFC8":d.r>30?"#1A4060":"#0F2030"}
                        style={{filter:d.r>200?"drop-shadow(0 0 6px #00B4FF)":d.r>80?"drop-shadow(0 0 4px #00FFC8)":"none"}}/>
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>

              <div style={{marginTop:14}}>
                <div style={{fontFamily:"var(--fm)",fontSize:9,color:"var(--muted)",letterSpacing:2,marginBottom:8}}>STATE PRODUCTION · LAKH MT</div>
                <ResponsiveContainer width="100%" height={90}>
                  <BarChart data={STATES} margin={{top:0,right:0,left:-26,bottom:0}}>
                    <XAxis dataKey="s" tick={{fill:"#2A4060",fontSize:8,fontFamily:"Share Tech Mono"}} tickLine={false} axisLine={false}/>
                    <YAxis hide/>
                    <Tooltip content={<Tt/>}/>
                    <Bar dataKey="w" fill="#B4FF00" radius={[2,2,0,0]} style={{filter:"drop-shadow(0 0 3px #B4FF00)"}}/>
                    <Bar dataKey="r" fill="#00FFC8" radius={[2,2,0,0]} style={{filter:"drop-shadow(0 0 3px #00FFC8)"}}/>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Soil */}
            <div className="gc">
              <div className="gt">SOIL HEALTH 🧪</div>
              <div className="gs">Avg · Monitored Districts</div>
              {SOIL.map(s => (
                <div className="srow" key={s.name}>
                  <div className="sico">{s.icon}</div>
                  <div className="snm">{s.name}</div>
                  <div className="str">
                    <div className="sfl" style={{
                      width:`${s.val}%`,
                      background:`linear-gradient(90deg,${soilColor(s.val)}55,${soilColor(s.val)})`,
                      boxShadow:`0 0 8px ${soilColor(s.val)}55`
                    }}/>
                  </div>
                  <div className="spct" style={{color:soilColor(s.val)}}>{s.val}</div>
                </div>
              ))}
              <div className="alert">
                ⚠️ Organic matter critically low at <strong style={{color:"#FF2D78"}}> 40%</strong>. Potassium deficit in 6 states.
              </div>
            </div>

            {/* Fertilizer */}
            <div className="gc">
              <div className="gt">FERTILIZER ⚗️</div>
              <div className="gs">Actual vs Recommended · Kg/Ha</div>
              {FERT.map(f => {
                const over = f.actual > f.rec;
                return (
                  <div className="frow" key={f.name}>
                    <div className="fnm">{f.name}</div>
                    <div className="ftr">
                      <div className="ffl" style={{
                        width:`${f.actual}%`,
                        background:`linear-gradient(90deg,${f.color}55,${f.color})`,
                        boxShadow:`0 0 8px ${f.color}44`
                      }}/>
                      <div className="frl" style={{left:`${f.rec}%`}}/>
                    </div>
                    <div className="fvl" style={{color:f.color}}>{f.actual}</div>
                    <div className="fdl" style={{color:over?"#FF2D78":"#B4FF00",fontFamily:"var(--fm)",fontSize:10}}>
                      {over?`+${f.actual-f.rec}`:`-${f.rec-f.actual}`}
                    </div>
                  </div>
                );
              })}

              <div style={{marginTop:18}}>
                <div style={{fontFamily:"var(--fm)",fontSize:9,color:"var(--muted)",letterSpacing:2,marginBottom:8}}>YIELD TREND COMPARISON</div>
                <ResponsiveContainer width="100%" height={110}>
                  <LineChart data={YEARLY} margin={{top:0,right:5,left:-26,bottom:0}}>
                    <XAxis dataKey="year" tick={{fill:"#2A4060",fontSize:8,fontFamily:"Share Tech Mono"}} tickLine={false} axisLine={false}/>
                    <YAxis hide/>
                    <Tooltip content={<Tt/>}/>
                    <Line type="monotone" dataKey="rice"  stroke="#00FFC8" strokeWidth={2} dot={false} animationDuration={1400}/>
                    <Line type="monotone" dataKey="wheat" stroke="#B4FF00" strokeWidth={2} dot={false} animationDuration={1600}/>
                    <Line type="monotone" dataKey="maize" stroke="#FFD700" strokeWidth={2} dot={false} animationDuration={1800}/>
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="foot">
          <span>▸ DATA: MINISTRY OF AGRICULTURE · IMD · ICAR · NABARD · FY 2024–25</span>
          <span>UZHAVAR v3.0 · INDIA AGRI INTELLIGENCE PLATFORM 🇮🇳</span>
        </div>
      </div>
    </>
  );
}
