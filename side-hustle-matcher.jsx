import { useState } from "react";

const skillOptions = [
  { icon: "🚗", label: "Driving" },
  { icon: "✍️", label: "Writing" },
  { icon: "🎨", label: "Design" },
  { icon: "📸", label: "Photography" },
  { icon: "🔧", label: "Handyman" },
  { icon: "💻", label: "Tech/Coding" },
  { icon: "🍳", label: "Cooking" },
  { icon: "💪", label: "Fitness" },
  { icon: "🐾", label: "Pet Care" },
  { icon: "📦", label: "Delivery" },
  { icon: "🎓", label: "Teaching" },
  { icon: "🎵", label: "Music" },
  { icon: "🧹", label: "Cleaning" },
  { icon: "💆", label: "Beauty/Nails" },
  { icon: "📱", label: "Social Media" },
  { icon: "🌿", label: "Gardening" },
];

const timeOptions = [
  { label: "< 5 hrs/week", value: "less than 5 hours per week", short: "< 5 hrs/wk" },
  { label: "5–15 hrs/week", value: "5 to 15 hours per week", short: "5–15 hrs/wk" },
  { label: "15–30 hrs/week", value: "15 to 30 hours per week", short: "15–30 hrs/wk" },
  { label: "Full time", value: "full time (40+ hours per week)", short: "Full time" },
];

async function fetchHustles({ skills, time, location, isPro }) {
  const count = isPro ? 6 : 3;
  const prompt = `You are a side hustle expert. A person has the following profile:
- Skills: ${skills.join(", ")}
- Available time: ${time}
- Location: ${location || "not specified"}

Generate exactly ${count} highly personalized side hustle recommendations for them. Each should be specific, actionable, and realistic.

Respond ONLY with a valid JSON array, no markdown, no explanation. Format:
[
  {
    "title": "Side hustle name",
    "emoji": "relevant emoji",
    "platform": "where/how to do it",
    "earning": "realistic monthly earning range",
    "tip": "one specific actionable tip to get started this week"
  }
]`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  const data = await response.json();
  const text = data.content.map((b) => b.text || "").join("");
  const clean = text.replace(/```json|```/g, "").trim();
  return JSON.parse(clean);
}

export default function App() {
  const [step, setStep] = useState(0);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [selectedTime, setSelectedTime] = useState(null);
  const [location, setLocation] = useState("");
  const [isPro, setIsPro] = useState(false);
  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState([]);
  const [expandedIdx, setExpandedIdx] = useState(null);
  const [error, setError] = useState(null);

  const toggleSkill = (label) =>
    setSelectedSkills((prev) =>
      prev.includes(label) ? prev.filter((s) => s !== label) : [...prev, label]
    );

  const handleGetMatches = async (pro = false) => {
    setLoading(true);
    setError(null);
    setMatches([]);
    setStep(3);
    try {
      const results = await fetchHustles({ skills: selectedSkills, time: selectedTime, location, isPro: pro });
      setMatches(results);
    } catch (e) {
      setError("Couldn't load matches. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleUnlockPro = async () => {
    setIsPro(true);
    setLoading(true);
    setError(null);
    setMatches([]);
    try {
      const results = await fetchHustles({ skills: selectedSkills, time: selectedTime, location, isPro: true });
      setMatches(results);
    } catch (e) {
      setError("Couldn't load Pro matches. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep(0); setSelectedSkills([]); setSelectedTime(null);
    setLocation(""); setIsPro(false); setMatches([]); setExpandedIdx(null); setError(null);
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #0a0a0f 0%, #111827 50%, #0d1117 100%)", fontFamily: "'DM Sans', sans-serif", color: "#f0f0f0", display: "flex", flexDirection: "column", alignItems: "center", padding: "0 16px 60px" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .chip { transition: all 0.15s ease; cursor: pointer; }
        .chip:hover { transform: translateY(-2px); }
        .chip.active { background: #22c55e !important; color: #000 !important; border-color: #22c55e !important; font-weight: 700 !important; }
        .time-btn { transition: all 0.15s ease; cursor: pointer; }
        .time-btn:hover { border-color: rgba(34,197,94,0.4) !important; }
        .time-btn.active { background: rgba(34,197,94,0.1) !important; border-color: #22c55e !important; color: #22c55e !important; }
        .cta-btn { transition: all 0.2s ease; cursor: pointer; }
        .cta-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 30px rgba(34,197,94,0.4) !important; }
        .match-card { transition: all 0.2s ease; cursor: pointer; }
        .match-card:hover { border-color: rgba(34,197,94,0.35) !important; }
        .fade-in { animation: fadeIn 0.4s ease forwards; }
        @keyframes fadeIn { from { opacity:0; transform:translateY(10px) } to { opacity:1; transform:translateY(0) } }
        .s1{animation:fadeIn .4s .05s both} .s2{animation:fadeIn .4s .1s both} .s3{animation:fadeIn .4s .15s both}
        .s4{animation:fadeIn .4s .2s both} .s5{animation:fadeIn .4s .25s both} .s6{animation:fadeIn .4s .3s both}
        .shimmer { background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.07) 50%, rgba(255,255,255,0.04) 75%); background-size: 200% 100%; animation: shimmer 1.5s infinite; }
        @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        input::placeholder { color: #374151; }
        input:focus { border-color: rgba(34,197,94,0.4) !important; outline: none; }
      `}</style>

      {/* Header */}
      <div style={{ width: "100%", maxWidth: 540, paddingTop: 36, paddingBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <div style={{ background: "#22c55e", borderRadius: 10, width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17 }}>💡</div>
          <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 19 }}>HustleMatch</span>
          <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
            {isPro && <span style={{ fontSize: 11, background: "linear-gradient(135deg,#22c55e,#16a34a)", color: "#000", borderRadius: 20, padding: "3px 10px", fontWeight: 800 }}>PRO ✓</span>}
            <span style={{ fontSize: 11, background: "rgba(34,197,94,0.1)", color: "#22c55e", border: "1px solid rgba(34,197,94,0.2)", borderRadius: 20, padding: "2px 10px", fontWeight: 700 }}>AI</span>
          </div>
        </div>
        <div style={{ height: 3, background: "rgba(255,255,255,0.07)", borderRadius: 10 }}>
          <div style={{ height: "100%", background: "linear-gradient(90deg,#22c55e,#16a34a)", borderRadius: 10, width: `${((step + 1) / 4) * 100}%`, transition: "width 0.5s ease" }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 7 }}>
          {["Skills", "Time", "Location", "Results"].map((s, i) => (
            <span key={s} style={{ fontSize: 11, color: i <= step ? "#22c55e" : "#374151", fontWeight: i === step ? 700 : 400 }}>{s}</span>
          ))}
        </div>
      </div>

      {/* STEP 0: Skills */}
      {step === 0 && (
        <div className="fade-in" style={{ width: "100%", maxWidth: 540 }}>
          <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: 26, fontWeight: 800, lineHeight: 1.25, marginBottom: 6 }}>What are you<br />good at?</h1>
          <p style={{ color: "#6b7280", marginBottom: 22, fontSize: 14 }}>Pick all that apply — even if you're a beginner.</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 9, marginBottom: 28 }}>
            {skillOptions.map(({ icon, label }) => (
              <div key={label} className={`chip ${selectedSkills.includes(label) ? "active" : ""}`} onClick={() => toggleSkill(label)}
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: 100, padding: "8px 15px", fontSize: 13, fontWeight: 500, display: "flex", alignItems: "center", gap: 5 }}>
                {icon} {label}
              </div>
            ))}
          </div>
          <button className="cta-btn" disabled={!selectedSkills.length} onClick={() => setStep(1)}
            style={{ width: "100%", padding: 15, background: selectedSkills.length ? "#22c55e" : "rgba(255,255,255,0.05)", color: selectedSkills.length ? "#000" : "#4b5563", border: "none", borderRadius: 13, fontSize: 15, fontWeight: 700, cursor: selectedSkills.length ? "pointer" : "not-allowed", boxShadow: selectedSkills.length ? "0 4px 20px rgba(34,197,94,0.2)" : "none" }}>
            Continue → {selectedSkills.length > 0 && `(${selectedSkills.length} selected)`}
          </button>
        </div>
      )}

      {/* STEP 1: Time */}
      {step === 1 && (
        <div className="fade-in" style={{ width: "100%", maxWidth: 540 }}>
          <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: 26, fontWeight: 800, lineHeight: 1.25, marginBottom: 6 }}>How much time<br />can you give?</h1>
          <p style={{ color: "#6b7280", marginBottom: 22, fontSize: 14 }}>More time = more earning options.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 28 }}>
            {timeOptions.map(({ label, value }) => (
              <div key={value} className={`time-btn ${selectedTime === value ? "active" : ""}`} onClick={() => setSelectedTime(value)}
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: 13, padding: "15px 18px", fontSize: 15, fontWeight: 500, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>{label}</span>
                {selectedTime === value && <span style={{ color: "#22c55e", fontWeight: 800 }}>✓</span>}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => setStep(0)} style={{ flex: 1, padding: 15, background: "rgba(255,255,255,0.04)", border: "none", borderRadius: 13, color: "#6b7280", fontSize: 14, cursor: "pointer", fontWeight: 600 }}>← Back</button>
            <button className="cta-btn" disabled={!selectedTime} onClick={() => setStep(2)}
              style={{ flex: 2, padding: 15, background: selectedTime ? "#22c55e" : "rgba(255,255,255,0.05)", color: selectedTime ? "#000" : "#4b5563", border: "none", borderRadius: 13, fontSize: 15, fontWeight: 700, cursor: selectedTime ? "pointer" : "not-allowed" }}>
              Continue →
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Location */}
      {step === 2 && (
        <div className="fade-in" style={{ width: "100%", maxWidth: 540 }}>
          <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: 26, fontWeight: 800, lineHeight: 1.25, marginBottom: 6 }}>Where are<br />you based?</h1>
          <p style={{ color: "#6b7280", marginBottom: 22, fontSize: 14 }}>Helps the AI find gigs available in your area.</p>
          <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Chicago, IL or 60601"
            style={{ width: "100%", padding: "15px 18px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: 13, color: "#f0f0f0", fontSize: 15, marginBottom: 16, fontFamily: "'DM Sans', sans-serif", transition: "border-color 0.2s" }} />
          <div style={{ background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.15)", borderRadius: 12, padding: "12px 16px", marginBottom: 24, display: "flex", gap: 10 }}>
            <span>✨</span>
            <p style={{ fontSize: 13, color: "#9ca3af", lineHeight: 1.55 }}><strong style={{ color: "#22c55e" }}>AI-powered</strong> — Claude will generate personalized recommendations unique to your exact profile, not a generic list.</p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => setStep(1)} style={{ flex: 1, padding: 15, background: "rgba(255,255,255,0.04)", border: "none", borderRadius: 13, color: "#6b7280", fontSize: 14, cursor: "pointer", fontWeight: 600 }}>← Back</button>
            <button className="cta-btn" onClick={() => handleGetMatches(false)}
              style={{ flex: 2, padding: 15, background: "#22c55e", color: "#000", border: "none", borderRadius: 13, fontSize: 15, fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 20px rgba(34,197,94,0.2)" }}>
              {location ? "Find My Hustles →" : "Skip & Find Hustles →"}
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Results */}
      {step === 3 && (
        <div style={{ width: "100%", maxWidth: 540 }}>
          <div className="fade-in" style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 18 }}>
            {selectedSkills.slice(0, 4).map(s => (
              <span key={s} style={{ fontSize: 12, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: 20, padding: "3px 10px", color: "#9ca3af" }}>{s}</span>
            ))}
            {selectedSkills.length > 4 && <span style={{ fontSize: 12, color: "#6b7280", padding: "3px 4px" }}>+{selectedSkills.length - 4} more</span>}
            <span style={{ fontSize: 12, background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.18)", borderRadius: 20, padding: "3px 10px", color: "#22c55e" }}>
              {timeOptions.find(t => t.value === selectedTime)?.short}
            </span>
          </div>

          <h2 className="fade-in" style={{ fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 800, marginBottom: 16 }}>
            {loading ? "Analyzing your profile..." : isPro ? `Your ${matches.length} Pro Matches` : "Your Top 3 Matches"}
          </h2>

          {loading && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {[1,2,3].map(i => <div key={i} className="shimmer" style={{ height: 78, borderRadius: 14, border: "1px solid rgba(255,255,255,0.06)" }} />)}
              <div style={{ textAlign: "center", marginTop: 10 }}>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "#6b7280", fontSize: 14 }}>
                  <div className="spin" style={{ width: 15, height: 15, border: "2px solid #1f2937", borderTopColor: "#22c55e", borderRadius: "50%" }} />
                  Claude is generating your matches...
                </div>
              </div>
            </div>
          )}

          {error && (
            <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 13, padding: 16, color: "#fca5a5", textAlign: "center", marginBottom: 16 }}>
              <p style={{ marginBottom: 10 }}>{error}</p>
              <button onClick={() => handleGetMatches(isPro)} style={{ padding: "8px 20px", background: "#ef4444", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 600 }}>Try Again</button>
            </div>
          )}

          {!loading && matches.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 11, marginBottom: 20 }}>
              {matches.map((hustle, i) => (
                <div key={i} className={`match-card s${i+1}`} onClick={() => setExpandedIdx(expandedIdx === i ? null : i)}
                  style={{ background: "rgba(255,255,255,0.04)", border: expandedIdx === i ? "1px solid rgba(34,197,94,0.3)" : "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: "15px 17px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ fontSize: 24, width: 42, height: 42, background: "rgba(255,255,255,0.05)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{hustle.emoji}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>{hustle.title}</div>
                      <div style={{ color: "#6b7280", fontSize: 12, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{hustle.platform}</div>
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <div style={{ color: "#22c55e", fontWeight: 800, fontSize: 13, fontFamily: "'Syne', sans-serif" }}>{hustle.earning}</div>
                      <div style={{ color: "#374151", fontSize: 11, marginTop: 2 }}>{expandedIdx === i ? "▲" : "▼ tip"}</div>
                    </div>
                  </div>
                  {expandedIdx === i && (
                    <div style={{ marginTop: 13, paddingTop: 13, borderTop: "1px solid rgba(255,255,255,0.07)" }}>
                      <div style={{ fontSize: 11, color: "#22c55e", fontWeight: 700, letterSpacing: 1, marginBottom: 6 }}>💡 GET STARTED THIS WEEK</div>
                      <p style={{ color: "#d1d5db", fontSize: 14, lineHeight: 1.65 }}>{hustle.tip}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {!loading && !isPro && matches.length > 0 && (
            <div style={{ background: "linear-gradient(135deg, rgba(34,197,94,0.09), rgba(16,185,129,0.05))", border: "1px solid rgba(34,197,94,0.22)", borderRadius: 16, padding: 20, marginBottom: 14 }}>
              <div style={{ fontSize: 12, color: "#22c55e", fontWeight: 700, letterSpacing: 1, marginBottom: 8 }}>🔓 UNLOCK PRO — $9.99/MO</div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 17, marginBottom: 6 }}>Get 3 more AI-generated matches</div>
              <p style={{ color: "#6b7280", fontSize: 13, marginBottom: 16, lineHeight: 1.6 }}>Plus earnings tracker, weekly new gig alerts & step-by-step starter guides — all personalized by AI.</p>
              <button className="cta-btn" onClick={handleUnlockPro}
                style={{ width: "100%", padding: 14, background: "#22c55e", color: "#000", border: "none", borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 20px rgba(34,197,94,0.22)" }}>
                Unlock 3 More Matches →
              </button>
            </div>
          )}

          {!loading && matches.length > 0 && (
            <button onClick={reset} style={{ width: "100%", padding: 13, background: "transparent", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, color: "#6b7280", fontSize: 14, cursor: "pointer" }}>← Start Over</button>
          )}
        </div>
      )}
    </div>
  );
}
