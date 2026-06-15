import { useState, useCallback } from "react";

const STAGES = [
  { id: "prospect", label: "Prospect", tag: "ICP + JTBD", emoji: "🎯" },
  { id: "qualify", label: "Qualify", tag: "SPIN + MEDDIC", emoji: "🔍" },
  { id: "pitch", label: "Pitch", tag: "Challenger Sale", emoji: "💡" },
  { id: "object", label: "Object", tag: "Reframe + SPIN", emoji: "🛡️" },
  { id: "close", label: "Close", tag: "C&C + MAP", emoji: "🤝" },
];

const DESIGNATIONS = [
  "Head of Procurement","Purchasing Manager","R&D / Product Head",
  "Founder / CEO","CMO / Marketing","Operations Head","Finance / CFO","Other",
];

const CHANNELS = ["Cold Email","LinkedIn DM","Call Script","Follow-up Email","Multi-step Sequence"];
const LENGTHS = ["Short ≤80 words","Medium ~130 words","Detailed"];
const VARIATIONS = ["1","2","3"];

const DEFAULT = {
  contactName: "Rajesh Sharma",
  designation: "Head of Procurement",
  customDesignation: "",
  company: "Dabur India",
  industry: "FMCG / Herbal & Ayurvedic",
  whatYouSell: "Premium standardised herbal actives and botanical extracts",
  differentiator1: "Clinically validated, AYUSH-compliant extracts",
  differentiator2: "Farm-to-facility traceability with batch COAs",
  differentiator3: "Flexible MOQs with 48-hr dispatch",
  length: "Medium ~130 words",
  language: "English",
  variations: "1",
  channel: "Cold Email",
  whatYouKnow: "",
  dealStage: "mid",
  objection: "",
  callNotes: "",
};

function buildPrompt(stage, fields) {
  const designation = fields.designation === "Other" ? fields.customDesignation : fields.designation;
  const diffs = [fields.differentiator1, fields.differentiator2, fields.differentiator3].filter(Boolean);
  const varCount = parseInt(fields.variations, 10);

  const shared = `
You are a senior B2B sales professional in the ${fields.industry} industry.
Contact: ${fields.contactName || "[Contact]"}, ${designation || "[Role]"} at ${fields.company || "[Company]"}.
What you sell: ${fields.whatYouSell || "[Product/Service]"}.
Key differentiators: ${diffs.length ? diffs.join("; ") : "Not specified"}.
Length: ${fields.length}. Language: ${fields.language || "English"}.
${varCount > 1 ? `Produce ${varCount} clearly labelled variations (Variation 1, Variation 2${varCount === 3 ? ", Variation 3" : ""}).` : ""}
Never print empty labels, placeholders like [], or unfilled tokens.
Be specific, sell outcomes, not features. End every message with one clear ask.
`.trim();

  if (stage === "prospect") {
    const ch = fields.channel;
    return `${shared}

FRAMEWORK: Ideal Customer Profile + Jobs-to-be-Done.
CHANNEL: ${ch}.
TASK: Write the actual ready-to-send ${ch} message. 
${ch === "Cold Email" || ch === "Follow-up Email" ? "Include a compelling Subject line." : ""}
${ch === "Multi-step Sequence" ? "Write a numbered 3–4 touch cadence. For each touch: Day label, one-line intent, and the full message." : ""}
Open the door — earn the right to a conversation. Keep it tight, curiosity-driven, hyper-relevant to their role and industry.`;
  }

  if (stage === "qualify") {
    const known = fields.whatYouKnow ? `What you already know about this prospect: ${fields.whatYouKnow}.` : "";
    return `${shared}
${known}

FRAMEWORK: SPIN (Situation → Problem → Implication → Need-Payoff) + MEDDIC.
TASK: Produce the actual discovery questions to ask on a qualification call, grouped under SPIN headings (2–3 questions each).
Then produce a short MEDDIC scorecard (Metrics / Economic Buyer / Decision Criteria / Decision Process / Identify Pain / Champion) with 1–2 diagnostic questions per dimension.
End with a GO / NURTURE / PASS verdict line based on common signals for this industry and role.`;
  }

  if (stage === "pitch") {
    const ch = fields.channel;
    return `${shared}

FRAMEWORK: Challenger Sale — Teach, Tailor, Take Control. Sell ROI, not features.
CHANNEL: ${ch}.
${ch === "Cold Email" || ch === "Follow-up Email" ? "Include a compelling Subject line." : ""}
TASK: Write the actual pitch ${ch === "Call Script" ? "talk-track" : "message"}.
Lead with a sharp industry insight they may not know (Teach). Tailor it explicitly to their role and company context. Pivot to your solution with ROI framing (time saved, cost reduced, risk eliminated, revenue unlocked). No feature dumps. End with one clear next-step ask.`;
  }

  if (stage === "object") {
    const obj = fields.objection ? `The specific objection raised: "${fields.objection}".` : "Handle the 2–3 most common objections for this industry/role.";
    return `${shared}

FRAMEWORK: Reframe + SPIN Implication (make the cost of doing nothing visible).
DEAL STAGE: ${fields.dealStage}.
${obj}
TASK: Write the exact words the sales rep should say (not coaching tips — the actual script).
For each objection:
1. Acknowledge and validate.
2. Reframe — shift the lens.
3. Use an Implication question to surface the hidden cost of inaction.
4. Bridge to the outcome your solution delivers.
Then write a short 4-line role-play (Prospect line → Rep response) to make it concrete.`;
  }

  if (stage === "close") {
    const ch = fields.channel;
    const notes = fields.callNotes ? `Call notes / transcript summary: ${fields.callNotes}.` : "";
    return `${shared}
${notes}

FRAMEWORK: Commitment & Consistency + Mutual Action Plan.
CHANNEL: ${ch}.
${ch === "Cold Email" || ch === "Follow-up Email" ? "Include a compelling Subject line." : ""}
TASK: Write the actual follow-up ${ch === "Call Script" ? "closing script" : "message"} that locks in momentum and next steps.
Then write a dated Mutual Action Plan (MAP) — a table with columns: Action | Owner | Due Date. Use realistic relative dates (e.g., Day 1, Day 3, Day 7, Day 14). Include actions for both buyer and seller.`;
  }

  return shared;
}

function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <button onClick={copy} style={{fontSize:"12px",padding:"4px 12px",borderRadius:"6px",border:"1px solid #f97316",background:copied?"#f97316":"transparent",color:copied?"#fff":"#f97316",cursor:"pointer",transition:"all .2s"}}>
      {copied ? "✓ Copied!" : "Copy"}
    </button>
  );
}

function OutputBlock({ text, label }) {
  return (
    <div style={{background:"#1e2535",border:"1px solid #2d3a52",borderRadius:"12px",padding:"20px",marginBottom:"16px"}}>
      {label && <div style={{fontSize:"11px",fontWeight:700,letterSpacing:"1px",color:"#f97316",textTransform:"uppercase",marginBottom:"10px"}}>{label}</div>}
      <pre style={{whiteSpace:"pre-wrap",fontFamily:"'Inter',sans-serif",fontSize:"14px",lineHeight:"1.7",color:"#e2e8f0",margin:0}}>{text}</pre>
      <div style={{marginTop:"14px",textAlign:"right"}}>
        <CopyBtn text={text} />
      </div>
    </div>
  );
}

export default function App() {
  const [stage, setStage] = useState("prospect");
  const [fields, setFields] = useState(DEFAULT);
  const [output, setOutput] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [lastPrompt, setLastPrompt] = useState("");

  const set = (k, v) => setFields(f => ({ ...f, [k]: v }));

  const generate = useCallback(async () => {
    setLoading(true); setError(null); setOutput(null);
    const prompt = buildPrompt(stage, fields);
    setLastPrompt(prompt);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      if (!res.ok) throw new Error(`API error ${res.status}`);
      const data = await res.json();
      const text = (data.content || []).map(b => b.text || "").join("");
      const varCount = parseInt(fields.variations, 10);
      if (varCount > 1) {
        const parts = [];
        let remaining = text;
        for (let i = 1; i <= varCount; i++) {
          const label = `Variation ${i}`;
          const nextLabel = `Variation ${i + 1}`;
          const start = remaining.indexOf(label);
          if (start === -1) { parts.push({ label, text: remaining.trim() }); break; }
          const end = i < varCount ? remaining.indexOf(nextLabel, start + label.length) : remaining.length;
          const chunk = remaining.slice(start + label.length, end).replace(/^[\s:—\-]+/, "").trim();
          parts.push({ label, text: chunk });
        }
        setOutput({ type: "multi", parts });
      } else {
        setOutput({ type: "single", text });
      }
    } catch (e) {
      setError(e.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [stage, fields]);

  const inp = (placeholder, key, type = "text", style = {}) => (
    <input type={type} placeholder={placeholder} value={fields[key]} onChange={e => set(key, e.target.value)}
      style={{ width: "100%", background: "#0f1623", border: "1px solid #2d3a52", borderRadius: "8px", padding: "9px 12px", color: "#e2e8f0", fontSize: "13px", outline: "none", boxSizing: "border-box", ...style }} />
  );

  const sel = (key, opts, style = {}) => (
    <select value={fields[key]} onChange={e => set(key, e.target.value)}
      style={{ width: "100%", background: "#0f1623", border: "1px solid #2d3a52", borderRadius: "8px", padding: "9px 12px", color: "#e2e8f0", fontSize: "13px", outline: "none", boxSizing: "border-box", ...style }}>
      {opts.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  );

  const ta = (placeholder, key, rows = 3) => (
    <textarea placeholder={placeholder} value={fields[key]} onChange={e => set(key, e.target.value)} rows={rows}
      style={{ width: "100%", background: "#0f1623", border: "1px solid #2d3a52", borderRadius: "8px", padding: "9px 12px", color: "#e2e8f0", fontSize: "13px", outline: "none", resize: "vertical", fontFamily: "inherit", boxSizing: "border-box" }} />
  );

  const label = (txt) => <div style={{ fontSize: "11px", color: "#94a3b8", marginBottom: "5px", fontWeight: 600, letterSpacing: ".5px", textTransform: "uppercase" }}>{txt}</div>;
  const fieldWrap = (lbl, el) => <div style={{ marginBottom: "14px" }}>{label(lbl)}{el}</div>;

  const showChannel = ["prospect", "pitch", "close"].includes(stage);

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1a", color: "#e2e8f0", fontFamily: "'Inter',system-ui,sans-serif", padding: "0 0 40px" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(135deg,#0f1623 0%,#131d2e 100%)", borderBottom: "1px solid #1e2d47", padding: "20px 24px 16px" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "4px" }}>
            <div style={{ width: "32px", height: "32px", background: "#f97316", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>⚡</div>
            <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 800, letterSpacing: "-0.5px" }}>SalesReach <span style={{ color: "#f97316" }}>Studio</span></h1>
          </div>
          <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>AI-powered sales messages · ready to send · no prompting required</p>
        </div>
      </div>

      {/* Stage Tabs */}
      <div style={{ background: "#0d1422", borderBottom: "1px solid #1e2d47", padding: "0 24px" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto", display: "flex", gap: "4px", overflowX: "auto" }}>
          {STAGES.map(s => (
            <button key={s.id} onClick={() => { setStage(s.id); setOutput(null); setError(null); }}
              style={{ padding: "14px 16px", border: "none", background: "none", cursor: "pointer", borderBottom: stage === s.id ? "2px solid #f97316" : "2px solid transparent", color: stage === s.id ? "#f97316" : "#64748b", fontWeight: stage === s.id ? 700 : 500, fontSize: "13px", whiteSpace: "nowrap", transition: "all .2s", display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
              <span>{s.emoji} {s.label}</span>
              <span style={{ fontSize: "9px", background: stage === s.id ? "#f9731620" : "#1e2535", color: stage === s.id ? "#f97316" : "#475569", padding: "2px 6px", borderRadius: "4px", letterSpacing: ".5px" }}>{s.tag}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main */}
      <div style={{ maxWidth: "1100px", margin: "24px auto 0", padding: "0 24px", display: "flex", gap: "24px", flexWrap: "wrap" }}>
        {/* Left Panel */}
        <div style={{ flex: "0 0 320px", minWidth: "280px" }}>
          <div style={{ background: "#0f1623", border: "1px solid #1e2d47", borderRadius: "14px", padding: "20px" }}>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "#f97316", letterSpacing: "1px", textTransform: "uppercase", marginBottom: "16px" }}>Contact & Context</div>

            {fieldWrap("Contact Name", inp("e.g. Rajesh Sharma", "contactName"))}
            {fieldWrap("Designation", sel("designation", DESIGNATIONS))}
            {fields.designation === "Other" && fieldWrap("Custom Title", inp("Enter role...", "customDesignation"))}
            {fieldWrap("Company", inp("e.g. Dabur India", "company"))}
            {fieldWrap("Industry / Vertical", inp("e.g. FMCG / Herbal", "industry"))}
            {fieldWrap("What You Sell", inp("e.g. Herbal extracts & actives", "whatYouSell"))}
            {fieldWrap("Differentiator 1", inp("e.g. AYUSH-certified", "differentiator1"))}
            {fieldWrap("Differentiator 2", inp("e.g. 48-hr dispatch", "differentiator2"))}
            {fieldWrap("Differentiator 3 (optional)", inp("e.g. Flexible MOQs", "differentiator3"))}

            <hr style={{ border: "none", borderTop: "1px solid #1e2d47", margin: "16px 0" }} />
            <div style={{ fontSize: "12px", fontWeight: 700, color: "#f97316", letterSpacing: "1px", textTransform: "uppercase", marginBottom: "16px" }}>Output Settings</div>

            {fieldWrap("Length", sel("length", LENGTHS))}
            {fieldWrap("Language", inp("e.g. English", "language"))}
            {fieldWrap("Variations", sel("variations", VARIATIONS))}
            {showChannel && fieldWrap("Channel", sel("channel", CHANNELS))}

            {/* Stage-specific */}
            {stage === "qualify" && (
              <>
                <hr style={{ border: "none", borderTop: "1px solid #1e2d47", margin: "16px 0" }} />
                <div style={{ fontSize: "12px", fontWeight: 700, color: "#f97316", letterSpacing: "1px", textTransform: "uppercase", marginBottom: "16px" }}>Qualify</div>
                {fieldWrap("What You Already Know", ta("LinkedIn research, prev interactions, trigger events...", "whatYouKnow"))}
              </>
            )}
            {stage === "object" && (
              <>
                <hr style={{ border: "none", borderTop: "1px solid #1e2d47", margin: "16px 0" }} />
                <div style={{ fontSize: "12px", fontWeight: 700, color: "#f97316", letterSpacing: "1px", textTransform: "uppercase", marginBottom: "16px" }}>Objection</div>
                {fieldWrap("Deal Stage", sel("dealStage", ["early","mid","late"]))}
                {fieldWrap("Specific Objection (optional)", inp("e.g. We already have a supplier", "objection"))}
              </>
            )}
            {stage === "close" && (
              <>
                <hr style={{ border: "none", borderTop: "1px solid #1e2d47", margin: "16px 0" }} />
                <div style={{ fontSize: "12px", fontWeight: 700, color: "#f97316", letterSpacing: "1px", textTransform: "uppercase", marginBottom: "16px" }}>Close</div>
                {fieldWrap("Call Notes / Transcript", ta("Paste key points from the last call...", "callNotes", 4))}
              </>
            )}

            <button onClick={generate} disabled={loading}
              style={{ width: "100%", padding: "13px", background: loading ? "#7c3a1a" : "linear-gradient(135deg,#ea580c,#f97316)", border: "none", borderRadius: "10px", color: "#fff", fontSize: "14px", fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", marginTop: "4px", letterSpacing: ".3px", transition: "opacity .2s", opacity: loading ? 0.7 : 1 }}>
              {loading ? "⏳ Generating…" : "⚡ Generate"}
            </button>
          </div>
        </div>

        {/* Right Panel */}
        <div style={{ flex: 1, minWidth: "300px" }}>
          {!output && !loading && !error && (
            <div style={{ background: "#0f1623", border: "1px dashed #2d3a52", borderRadius: "14px", padding: "48px 24px", textAlign: "center" }}>
              <div style={{ fontSize: "40px", marginBottom: "12px" }}>{STAGES.find(s => s.id === stage)?.emoji}</div>
              <div style={{ color: "#64748b", fontSize: "14px", lineHeight: 1.6 }}>
                Fill in the details on the left and hit <strong style={{ color: "#f97316" }}>Generate</strong>.<br />
                Your ready-to-send {stage} message will appear here.
              </div>
            </div>
          )}

          {loading && (
            <div style={{ background: "#0f1623", border: "1px solid #1e2d47", borderRadius: "14px", padding: "48px 24px", textAlign: "center" }}>
              <div style={{ fontSize: "32px", marginBottom: "12px" }}>✍️</div>
              <div style={{ color: "#94a3b8", fontSize: "14px" }}>Writing your {stage} message…</div>
              <div style={{ marginTop: "16px", height: "3px", background: "#1e2d47", borderRadius: "2px", overflow: "hidden" }}>
                <div style={{ height: "100%", width: "60%", background: "linear-gradient(90deg,#f97316,#fbbf24)", borderRadius: "2px", animation: "slide 1.4s ease-in-out infinite" }} />
              </div>
              <style>{`@keyframes slide{0%{transform:translateX(-100%)}100%{transform:translateX(250%)}}`}</style>
            </div>
          )}

          {error && (
            <div style={{ background: "#1a0f0f", border: "1px solid #7f1d1d", borderRadius: "14px", padding: "24px" }}>
              <div style={{ color: "#fca5a5", fontWeight: 600, marginBottom: "8px" }}>⚠️ Generation failed</div>
              <div style={{ color: "#94a3b8", fontSize: "13px", marginBottom: "16px" }}>{error}</div>
              <button onClick={generate} style={{ padding: "8px 20px", background: "#f97316", border: "none", borderRadius: "8px", color: "#fff", fontWeight: 600, cursor: "pointer", fontSize: "13px" }}>Retry</button>
            </div>
          )}

          {output && !loading && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "8px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span style={{ fontSize: "13px", color: "#94a3b8" }}>
                    {STAGES.find(s => s.id === stage)?.emoji} <strong style={{ color: "#e2e8f0" }}>{STAGES.find(s => s.id === stage)?.label}</strong> output
                  </span>
                  <span style={{ fontSize: "9px", background: "#f9731620", color: "#f97316", padding: "2px 8px", borderRadius: "4px" }}>{STAGES.find(s => s.id === stage)?.tag}</span>
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button onClick={() => setShowPrompt(p => !p)} style={{ fontSize: "11px", padding: "5px 12px", borderRadius: "6px", border: "1px solid #2d3a52", background: "transparent", color: "#64748b", cursor: "pointer" }}>
                    {showPrompt ? "Hide" : "Show"} prompt
                  </button>
                  <button onClick={generate} style={{ fontSize: "11px", padding: "5px 12px", borderRadius: "6px", border: "1px solid #f97316", background: "transparent", color: "#f97316", cursor: "pointer" }}>↺ Regenerate</button>
                </div>
              </div>

              {showPrompt && (
                <div style={{ background: "#0a0f1a", border: "1px solid #2d3a52", borderRadius: "10px", padding: "14px", marginBottom: "16px" }}>
                  <div style={{ fontSize: "10px", color: "#64748b", marginBottom: "6px", fontWeight: 700, textTransform: "uppercase" }}>Prompt sent to API</div>
                  <pre style={{ whiteSpace: "pre-wrap", fontSize: "11px", color: "#64748b", margin: 0, lineHeight: 1.6 }}>{lastPrompt}</pre>
                </div>
              )}

              {output.type === "single" && <OutputBlock text={output.text} />}
              {output.type === "multi" && output.parts.map(p => <OutputBlock key={p.label} label={p.label} text={p.text} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}