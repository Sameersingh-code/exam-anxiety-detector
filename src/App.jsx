import { useState, useEffect, useRef } from "react";

// ─── Local NLP Engine (No API Key Needed) ───────────────────────────────────
const anxietyKeywords = {
  high: {
    words: [
      'terrified','panic','hopeless','breakdown',"can't breathe",'cant breathe',
      'shaking','nauseous','fail','worthless','disaster','nightmare','crying',
      'mind goes blank',"can't sleep",'cant sleep','give up','hate myself',
      'so scared','heart racing','chest tight','paralyzed','doomed','helpless',
      'no hope','falling apart','losing it','out of control','blank'
    ],
    weight: 3
  },
  moderate: {
    words: [
      'nervous','worried','anxious','stressed','pressure','overwhelmed',
      'doubt','unsure','difficult','struggling','confused','distracted',
      'tired','exhausted','procrastinating','unprepared','not ready',
      'fear','scared','tense','uneasy','restless','behind','hard time'
    ],
    weight: 2
  },
  low: {
    words: [
      'okay','fine','manageable','mostly ready','prepared','studied',
      'calm','confident','ready','alright','not too bad','reviewed',
      'practiced','little nervous','slight','bit worried'
    ],
    weight: 1
  }
}

const amplifiers = ['very','extremely','so','really','completely','totally','absolutely','deeply']

function analyzeAnxiety(text) {
  const lower = text.toLowerCase()
  let highScore = 0, moderateScore = 0, lowScore = 0
  const detectedKeywords = []

  const hasAmplifier = amplifiers.some(a => lower.includes(a))
  const boost = hasAmplifier ? 1.4 : 1.0
  const wordCount = lower.split(/\s+/).length
  const lengthFactor = wordCount > 40 ? 1.2 : wordCount > 20 ? 1.1 : 1.0
  const exclamations = (text.match(/!/g) || []).length
  const punctBoost = exclamations > 2 ? 1.3 : 1.0

  anxietyKeywords.high.words.forEach(kw => {
    if (lower.includes(kw)) { highScore += anxietyKeywords.high.weight * boost; detectedKeywords.push(kw.split(' ')[0]) }
  })
  anxietyKeywords.moderate.words.forEach(kw => {
    if (lower.includes(kw)) { moderateScore += anxietyKeywords.moderate.weight * boost; detectedKeywords.push(kw.split(' ')[0]) }
  })
  anxietyKeywords.low.words.forEach(kw => {
    if (lower.includes(kw)) { lowScore += anxietyKeywords.low.weight; detectedKeywords.push(kw.split(' ')[0]) }
  })

  highScore *= lengthFactor * punctBoost
  moderateScore *= lengthFactor

  let level, confidence, summary
  if (highScore >= 3 || (highScore > moderateScore && highScore > 2)) {
    level = 'high'
    confidence = Math.min(95, 60 + Math.round(highScore * 5))
    summary = 'Strong anxiety signals detected. Physical and emotional distress keywords found in your text.'
  } else if (moderateScore >= 3 || moderateScore > lowScore) {
    level = 'moderate'
    confidence = Math.min(90, 55 + Math.round(moderateScore * 4))
    summary = 'Moderate stress patterns detected. Some worry and pressure-related language found in your text.'
  } else {
    level = 'low'
    confidence = Math.min(88, 60 + Math.round(lowScore * 5))
    summary = 'Your text reflects a relatively calm and composed emotional state before the exam.'
  }

  const uniqueKeywords = [...new Set(detectedKeywords)].slice(0, 5)
  if (uniqueKeywords.length === 0) uniqueKeywords.push('exam', 'stress')
  return { level, confidence, keywords: uniqueKeywords, summary }
}
// ─────────────────────────────────────────────────────────────────────────────

const ANXIETY_LEVELS = {
  low: {
    label: "Low Anxiety", emoji: "🌿", color: "#00C896",
    bg: "rgba(0,200,150,0.08)", border: "rgba(0,200,150,0.3)",
    glow: "0 0 40px rgba(0,200,150,0.25)", score: 22,
    tips: [
      "You're in great shape! Keep your current routine.",
      "Light stretching before the exam can help maintain calm.",
      "Trust your preparation — confidence is your ally.",
      "A good night's sleep will sharpen your focus.",
    ],
  },
  moderate: {
    label: "Moderate Anxiety", emoji: "🌊", color: "#F5A623",
    bg: "rgba(245,166,35,0.08)", border: "rgba(245,166,35,0.3)",
    glow: "0 0 40px rgba(245,166,35,0.25)", score: 58,
    tips: [
      "Try the 4-7-8 breathing: inhale 4s, hold 7s, exhale 8s.",
      "Break your study material into smaller chunks.",
      "Talk to a friend or counselor about your concerns.",
      "Avoid cramming the night before — review, don't re-learn.",
    ],
  },
  high: {
    label: "High Anxiety", emoji: "🔥", color: "#FF4B6E",
    bg: "rgba(255,75,110,0.08)", border: "rgba(255,75,110,0.3)",
    glow: "0 0 40px rgba(255,75,110,0.25)", score: 87,
    tips: [
      "Please speak with a counselor or trusted adult today.",
      "Ground yourself: name 5 things you can see right now.",
      "Your worth is not defined by exam results.",
      "Consider requesting additional support from your institution.",
    ],
  },
}

const SAMPLES = [
  "I've been studying for weeks but I still feel completely unprepared. My hands shake when I think about tomorrow's exam.",
  "I'm a bit nervous about the test but I've reviewed my notes and feel mostly ready.",
  "I can't sleep, I can't eat. Every time I pick up my textbook my mind goes completely blank. I'm terrified I'll fail.",
]

function ScoreMeter({ score, color, animated }) {
  const [display, setDisplay] = useState(0)
  useEffect(() => {
    if (!animated) return
    let s = 0; const step = score / 40
    const t = setInterval(() => {
      s += step
      if (s >= score) { setDisplay(score); clearInterval(t) }
      else setDisplay(Math.floor(s))
    }, 25)
    return () => clearInterval(t)
  }, [score, animated])

  const r = 54, circ = 2 * Math.PI * r, offset = circ - (display / 100) * circ
  return (
    <div style={{ position: "relative", width: 140, height: 140 }}>
      <svg width="140" height="140" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="70" cy="70" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
        <circle cx="70" cy="70" r={r} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.05s linear", filter: `drop-shadow(0 0 8px ${color})` }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontSize: 28, fontWeight: 800, color, fontFamily: "'Space Mono', monospace" }}>{display}</span>
        <span style={{ fontSize: 10, color: "rgba(255,255,255,0.4)", letterSpacing: 2, fontFamily: "'Space Mono', monospace" }}>SCORE</span>
      </div>
    </div>
  )
}

export default function App() {
  const [text, setText] = useState("")
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showTips, setShowTips] = useState(false)
  const resultRef = useRef(null)

  const handleAnalyze = async () => {
    if (!text.trim() || text.length < 20) return
    setLoading(true); setResult(null); setShowTips(false)
    await new Promise(r => setTimeout(r, 1200)) // simulate analysis
    const parsed = analyzeAnxiety(text)
    setResult(parsed)
    setLoading(false)
    setTimeout(() => { setShowTips(true); resultRef.current?.scrollIntoView({ behavior: "smooth" }) }, 300)
  }

  const level = result ? ANXIETY_LEVELS[result.level] : null
  const accentColor = level?.color || "#6C63FF"

  return (
    <div style={{ minHeight: "100vh", background: "#0A0A0F", color: "#fff", fontFamily: "'Outfit', sans-serif", position: "relative" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100%{opacity:0.3;transform:scale(1)} 50%{opacity:1;transform:scale(1.5)} }
        @keyframes scan { 0%{transform:translateY(-100%)} 100%{transform:translateY(500%)} }
        @keyframes glow { 0%,100%{opacity:0.5} 50%{opacity:1} }
        textarea:focus { outline: none; }
        textarea::placeholder { color: rgba(255,255,255,0.2); }
        .btn-sample:hover { background: rgba(108,99,255,0.15) !important; border-color: rgba(108,99,255,0.4) !important; color: rgba(255,255,255,0.7) !important; }
        .tip-item:hover { transform: translateX(5px); }
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-thumb{background:#333;border-radius:2px}
      `}</style>

      {/* Background */}
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "-20%", left: "-10%", width: "55%", height: "55%", background: `radial-gradient(ellipse, ${accentColor}15 0%, transparent 70%)`, transition: "background 1s ease" }} />
        <div style={{ position: "absolute", bottom: "-10%", right: "-5%", width: "45%", height: "45%", background: `radial-gradient(ellipse, ${accentColor}10 0%, transparent 70%)`, transition: "background 1s ease" }} />
        {[...Array(8)].map((_, i) => (
          <div key={i} style={{ position: "absolute", left: `${(i * 37 + 10) % 90}%`, top: `${(i * 53 + 8) % 85}%`, width: 5, height: 5, borderRadius: "50%", background: `${accentColor}50`, animation: `pulse ${2 + i * 0.4}s ease-in-out infinite`, animationDelay: `${i * 0.3}s`, transition: "background 1s ease" }} />
        ))}
      </div>

      <div style={{ position: "relative", zIndex: 1, maxWidth: 740, margin: "0 auto", padding: "44px 24px 80px" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 44 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(108,99,255,0.1)", border: "1px solid rgba(108,99,255,0.2)", borderRadius: 24, padding: "6px 16px", marginBottom: 22, fontSize: 11, letterSpacing: 2, color: "rgba(108,99,255,0.9)", fontFamily: "'Space Mono', monospace", textTransform: "uppercase" }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#6C63FF", animation: "pulse 2s ease-in-out infinite" }} />
            No API Key · Runs Locally · Non-Diagnostic
          </div>
          <h1 style={{ fontSize: "clamp(30px,5vw,50px)", fontWeight: 800, lineHeight: 1.1, letterSpacing: -2, marginBottom: 14 }}>
            Exam Anxiety<br />
            <span style={{ background: "linear-gradient(135deg,#6C63FF,#A78BFA,#EC4899)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Detector
            </span>
          </h1>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 15, maxWidth: 460, margin: "0 auto", lineHeight: 1.7, fontWeight: 300 }}>
            Powered by local NLP keyword analysis — no server, no API key, works completely offline.
          </p>
        </div>

        {/* Input Card */}
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: 26, marginBottom: 16, backdropFilter: "blur(12px)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.5)", letterSpacing: 1, textTransform: "uppercase", fontFamily: "'Space Mono', monospace" }}>Your Thoughts</span>
            <span style={{ fontSize: 12, color: text.length > 400 ? "#F5A623" : "rgba(255,255,255,0.25)", fontFamily: "'Space Mono', monospace" }}>{text.length}/500</span>
          </div>
          <textarea value={text} onChange={e => { if (e.target.value.length <= 500) setText(e.target.value) }}
            placeholder="How are you feeling about your upcoming exam? Describe your thoughts, fears, or emotions..."
            rows={5}
            style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: 16, color: "#fff", fontSize: 15, lineHeight: 1.7, resize: "none", fontFamily: "'Outfit',sans-serif", fontWeight: 300 }} />

          <p style={{ fontSize: 11, color: "rgba(255,255,255,0.25)", marginTop: 14, marginBottom: 10, letterSpacing: 1, textTransform: "uppercase", fontFamily: "'Space Mono',monospace" }}>Try a sample →</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {SAMPLES.map((s, i) => (
              <button key={i} className="btn-sample" onClick={() => setText(s)}
                style={{ textAlign: "left", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, padding: "10px 14px", color: "rgba(255,255,255,0.35)", fontSize: 12, cursor: "pointer", lineHeight: 1.5, transition: "all 0.2s", fontFamily: "'Outfit',sans-serif" }}>
                {s.slice(0, 85)}...
              </button>
            ))}
          </div>
        </div>

        {/* Button */}
        <button onClick={handleAnalyze} disabled={loading || text.length < 20}
          style={{ width: "100%", padding: 18, borderRadius: 14, background: loading || text.length < 20 ? "rgba(108,99,255,0.2)" : "linear-gradient(135deg,#6C63FF,#A78BFA)", border: "none", color: "#fff", fontSize: 16, fontWeight: 700, cursor: text.length < 20 ? "not-allowed" : "pointer", transition: "all 0.3s", boxShadow: "0 4px 20px rgba(108,99,255,0.3)", fontFamily: "'Outfit',sans-serif", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, opacity: text.length < 20 ? 0.5 : 1 }}>
          {loading
            ? <><div style={{ width: 18, height: 18, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /> Analysing Patterns...</>
            : "🧠 Analyse My Anxiety →"}
        </button>
        {text.length > 0 && text.length < 20 && <p style={{ textAlign: "center", fontSize: 12, color: "rgba(255,255,255,0.3)", marginTop: 8 }}>Enter at least 20 characters</p>}

        {/* Result */}
        {result && level && (
          <div ref={resultRef} style={{ marginTop: 28, animation: "fadeUp 0.5s ease forwards" }}>
            <div style={{ background: level.bg, border: `1px solid ${level.border}`, borderRadius: 20, padding: 30, boxShadow: level.glow, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
                <div style={{ position: "absolute", left: 0, right: 0, height: 2, background: `linear-gradient(90deg,transparent,${level.color}50,transparent)`, animation: "scan 3s linear infinite" }} />
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 20, marginBottom: 24 }}>
                <div>
                  <div style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "rgba(255,255,255,0.35)", fontFamily: "'Space Mono',monospace", marginBottom: 8 }}>Detection Result</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ fontSize: 38 }}>{level.emoji}</span>
                    <div>
                      <h2 style={{ fontSize: 26, fontWeight: 800, color: level.color, letterSpacing: -1 }}>{level.label}</h2>
                      <div style={{ fontSize: 13, color: "rgba(255,255,255,0.35)", marginTop: 3 }}>
                        Confidence: <span style={{ color: level.color, fontFamily: "'Space Mono',monospace" }}>{result.confidence}%</span>
                      </div>
                    </div>
                  </div>
                </div>
                <ScoreMeter score={level.score} color={level.color} animated={true} />
              </div>

              <p style={{ fontSize: 15, color: "rgba(255,255,255,0.6)", lineHeight: 1.7, marginBottom: 22, fontWeight: 300 }}>{result.summary}</p>

              {/* Keywords */}
              <div style={{ marginBottom: 22 }}>
                <p style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", letterSpacing: 1.5, textTransform: "uppercase", fontFamily: "'Space Mono',monospace", marginBottom: 10 }}>Detected Signals</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {result.keywords.map((kw, i) => (
                    <span key={i} style={{ background: `${level.color}15`, border: `1px solid ${level.color}30`, borderRadius: 20, padding: "5px 14px", fontSize: 12, color: level.color, fontFamily: "'Space Mono',monospace" }}>#{kw}</span>
                  ))}
                </div>
              </div>

              {/* Tips */}
              {showTips && (
                <div style={{ animation: "fadeUp 0.4s ease" }}>
                  <p style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", letterSpacing: 1.5, textTransform: "uppercase", fontFamily: "'Space Mono',monospace", marginBottom: 12 }}>Recommended Actions</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {level.tips.map((tip, i) => (
                      <div key={i} className="tip-item" style={{ display: "flex", gap: 12, background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: "13px 15px", border: "1px solid rgba(255,255,255,0.06)", transition: "transform 0.2s" }}>
                        <span style={{ fontSize: 16 }}>{"🧠🌬️💬📚"[i]}</span>
                        <span style={{ fontSize: 14, color: "rgba(255,255,255,0.6)", lineHeight: 1.6, fontWeight: 300 }}>{tip}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Disclaimer */}
            <div style={{ marginTop: 14, textAlign: "center", padding: "12px 18px", background: "rgba(255,255,255,0.02)", borderRadius: 12, border: "1px solid rgba(255,255,255,0.05)" }}>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.22)", lineHeight: 1.6 }}>
                ⚠️ This tool is strictly <strong style={{ color: "rgba(255,255,255,0.35)" }}>non-diagnostic</strong>. For self-awareness only. If you're in distress, please contact a qualified professional.
              </p>
            </div>

            <button onClick={() => { setResult(null); setText(""); setShowTips(false) }}
              style={{ width: "100%", marginTop: 12, padding: 14, borderRadius: 12, background: "transparent", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.35)", fontSize: 14, cursor: "pointer", fontFamily: "'Outfit',sans-serif" }}>
              Analyse Another Response
            </button>
          </div>
        )}

        {/* Tech badges */}
        <div style={{ marginTop: 44, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 10 }}>
          {["Local NLP", "No API Key", "Keyword Analysis", "Anonymized", "Healthcare AI"].map(t => (
            <span key={t} style={{ fontSize: 11, color: "rgba(255,255,255,0.18)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: "5px 12px", letterSpacing: 1, fontFamily: "'Space Mono',monospace" }}>{t}</span>
          ))}
        </div>
      </div>
    </div>
  )
}
