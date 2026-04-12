import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Key, Copy, Check, Trash2, Plus, Zap, Shield,
  FileText, Layers, Sparkles, Code2, Clock,
  ChevronRight, ExternalLink, AlertCircle, Eye, EyeOff
} from "lucide-react";

const APIPage = ({ currentUser }) => {
  const [keys, setKeys] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [newKeyName, setNewKeyName] = useState("Production Key");
  const [newKeyValue, setNewKeyValue] = useState(null); // shown once
  const [copied, setCopied] = useState(false);
  const [revoking, setRevoking] = useState(null);
  const [activeTab, setActiveTab] = useState("keys"); // keys | docs | quickstart
  const [error, setError] = useState("");

  // ── Fetch existing keys ──
  const fetchKeys = async () => {
    try {
      const res = await fetch("/api/keys/", { credentials: "include" });
      if (!res.ok) return;
      const data = await res.json();
      setKeys(data.keys || []);
    } catch (e) {
      console.error("Failed to load keys:", e);
    }
  };

  useEffect(() => {
    if (currentUser) fetchKeys();
  }, [currentUser]);

  // ── Generate key ──
  const handleGenerate = async () => {
    if (!currentUser) { setError("Please log in to generate an API key."); return; }
    setGenerating(true);
    setError("");
    setNewKeyValue(null);
    try {
      const res = await fetch("/api/keys/generate", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newKeyName || "Production Key" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate key");
      setNewKeyValue(data.api_key); // show the full key ONCE
      await fetchKeys();
    } catch (e) {
      setError(e.message);
    } finally {
      setGenerating(false);
    }
  };

  // ── Revoke key ──
  const handleRevoke = async (id) => {
    setRevoking(id);
    try {
      await fetch(`/api/keys/${id}`, { method: "DELETE", credentials: "include" });
      await fetchKeys();
      if (newKeyValue) setNewKeyValue(null);
    } finally {
      setRevoking(null);
    }
  };

  // ── Copy to clipboard ──
  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // ── Code examples ──
  const codeExamples = {
    curl: `curl -X POST http://localhost:5000/api/v1/parse \\
  -H "x-api-key: hs_YOUR_KEY_HERE" \\
  -F "file=@resume.pdf" \\
  -F "job_title=Senior Backend Engineer"`,
    python: `import requests

API_KEY = "hs_YOUR_KEY_HERE"

# 1. Upload and parse a resume
with open("resume.pdf", "rb") as f:
    response = requests.post(
        "http://localhost:5000/api/v1/parse",
        headers={"x-api-key": API_KEY},
        files={"file": f},
        data={"job_title": "Senior Backend Engineer"}
    )

result = response.json()
candidate_id = result["candidate_id"]
print(f"Queued! Candidate ID: {candidate_id}")

# 2. Poll for results (every 3 seconds)
import time
while True:
    r = requests.get(
        f"http://localhost:5000/api/v1/candidate/{candidate_id}",
        headers={"x-api-key": API_KEY}
    )
    data = r.json()["candidate"]
    if data["status"] in ("shortlisted", "screened", "rejected"):
        print(f"Match Score: {data['match_score']}%")
        print(f"Recommendation: {data['match_analysis']['recommendation']}")
        break
    time.sleep(3)`,
    js: `const API_KEY = "hs_YOUR_KEY_HERE";

// 1. Upload and parse a resume
const form = new FormData();
form.append("file", resumeFile);
form.append("job_title", "Senior Backend Engineer");

const { candidate_id } = await fetch("http://localhost:5000/api/v1/parse", {
  method: "POST",
  headers: { "x-api-key": API_KEY },
  body: form,
}).then(r => r.json());

// 2. Poll for results
const poll = async () => {
  const { candidate } = await fetch(
    \`http://localhost:5000/api/v1/candidate/\${candidate_id}\`,
    { headers: { "x-api-key": API_KEY } }
  ).then(r => r.json());

  if (["shortlisted","screened","rejected"].includes(candidate.status)) {
    console.log("Match:", candidate.match_analysis);
    return;
  }
  setTimeout(poll, 3000);
};
poll();`,
  };

  const [codeTab, setCodeTab] = useState("curl");

  const endpoints = [
    {
      method: "POST",
      path: "/api/v1/parse",
      badge: "bg-accent/10 text-accent border-accent/20",
      badgeText: "POST",
      description: "Upload a resume and trigger the full AI pipeline.",
      params: [
        { name: "file", type: "file", req: true, desc: "PDF, DOCX, or TXT resume" },
        { name: "job_title", type: "string", req: false, desc: "Role to match against" },
        { name: "job_description", type: "string", req: false, desc: "Full JD text for matching" },
      ],
      returns: "202 Accepted → { candidate_id, status, message }",
    },
    {
      method: "GET",
      path: "/api/v1/candidate/{id}",
      badge: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      badgeText: "GET",
      description: "Poll for processing status and retrieve AI-parsed results.",
      params: [
        { name: "id", type: "integer", req: true, desc: "Candidate ID from /parse response" },
      ],
      returns: "200 OK → { candidate: { status, match_score, match_analysis, parsed_data } }",
    },
    {
      method: "GET",
      path: "/api/v1/jobs",
      badge: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      badgeText: "GET",
      description: "List all job postings in your company.",
      params: [],
      returns: "200 OK → { jobs: [...] }",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-36 pb-24 max-w-6xl mx-auto px-6 font-sans"
    >
      {/* ── Hero ── */}
      <div className="mb-16 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 nm-well rounded-full mb-6">
          <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
          <span className="text-[10px] font-black text-accent uppercase tracking-widest">Developer API — v1.0</span>
        </div>
        <h1 className="text-5xl font-black text-foreground tracking-tight mb-4">
          Build with HireSync
        </h1>
        <p className="text-lg text-muted font-medium max-w-2xl mx-auto leading-relaxed">
          Embed AI-powered resume parsing and candidate matching into your own products.
          One endpoint. Full pipeline.
        </p>
        <div className="flex items-center justify-center gap-4 mt-8">
          <button
            onClick={() => setActiveTab("quickstart")}
            className="nm-button-primary flex items-center gap-2 px-8 py-4"
          >
            <Code2 className="w-4 h-4" />
            Quick Start Guide
          </button>
          <button
            onClick={() => setActiveTab("docs")}
            className="nm-button flex items-center gap-2 px-8 py-4 text-muted hover:text-foreground"
          >
            <ExternalLink className="w-4 h-4" />
            Browse Endpoints
          </button>
        </div>
      </div>

      {/* ── Stats strip ── */}
      <div className="grid grid-cols-3 gap-6 mb-16">
        {[
          { icon: Zap, label: "Avg Parse Time", value: "~18s", sub: "Full 3-agent pipeline" },
          { icon: Shield, label: "Auth Method", value: "API Key", sub: "Header: x-api-key" },
          { icon: Clock, label: "Poll Interval", value: "3–5s", sub: "Pipeline completes async" },
        ].map(({ icon: Icon, label, value, sub }, i) => (
          <div key={i} className="nm-card p-6 text-center">
            <div className="w-10 h-10 nm-well flex items-center justify-center rounded-xl mx-auto mb-3">
              <Icon className="w-5 h-5 text-accent" />
            </div>
            <p className="text-2xl font-black text-foreground mb-1">{value}</p>
            <p className="text-[10px] font-black text-muted uppercase tracking-widest">{label}</p>
            <p className="text-xs text-muted font-medium mt-1">{sub}</p>
          </div>
        ))}
      </div>

      {/* ── Tab bar ── */}
      <div className="flex p-1.5 nm-well rounded-2xl mb-10 max-w-lg">
        {[
          { id: "keys", label: "API Keys", icon: Key },
          { id: "docs", label: "Endpoints", icon: Code2 },
          { id: "quickstart", label: "Quick Start", icon: Sparkles },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex-1 py-3 flex items-center justify-center gap-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${
              activeTab === id ? "nm-card text-accent" : "text-muted hover:text-foreground"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* ═══════════════════════════════════════════════
          TAB: API KEYS
      ═══════════════════════════════════════════════ */}
      <AnimatePresence mode="wait">
        {activeTab === "keys" && (
          <motion.div key="keys" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {!currentUser ? (
              <div className="nm-card p-12 text-center">
                <div className="w-16 h-16 nm-well flex items-center justify-center rounded-2xl mx-auto mb-4">
                  <Key className="w-8 h-8 text-muted" />
                </div>
                <p className="text-lg font-black text-foreground mb-2">Login Required</p>
                <p className="text-sm text-muted">Sign in to generate and manage your API keys.</p>
              </div>
            ) : (
              <>
                {/* ── Generate section ── */}
                <div className="nm-card p-8 mb-6">
                  <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-6 flex items-center gap-2">
                    <Plus className="w-3.5 h-3.5 text-accent" /> Generate New Key
                  </p>
                  <div className="flex gap-4 items-end">
                    <div className="flex-1">
                      <label className="text-[10px] font-black text-muted uppercase tracking-widest block mb-2">Key Name</label>
                      <input
                        type="text"
                        value={newKeyName}
                        onChange={(e) => setNewKeyName(e.target.value)}
                        placeholder="e.g. Production Key"
                        className="w-full nm-inset bg-background rounded-2xl py-4 px-6 text-sm text-foreground focus:outline-none placeholder:text-muted/40"
                      />
                    </div>
                    <button
                      onClick={handleGenerate}
                      disabled={generating}
                      className="nm-button-primary px-10 py-4 text-sm font-black uppercase tracking-widest disabled:opacity-50 flex items-center gap-2"
                    >
                      {generating ? (
                        <><Clock className="w-4 h-4 animate-spin" /> Generating...</>
                      ) : (
                        <><Key className="w-4 h-4" /> Generate</>
                      )}
                    </button>
                  </div>

                  {error && (
                    <div className="mt-4 p-4 nm-inset rounded-2xl bg-red-500/5 border border-red-500/10 flex items-center gap-3">
                      <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                      <span className="text-xs font-bold text-red-400">{error}</span>
                    </div>
                  )}

                  {/* ── Show new key ONCE ── */}
                  <AnimatePresence>
                    {newKeyValue && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-6 p-5 bg-accent/5 border-2 border-accent/20 rounded-2xl"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-[10px] font-black text-accent uppercase tracking-widest flex items-center gap-2">
                            <Zap className="w-3 h-3 animate-pulse" /> Your New API Key — Copy now, it won't appear again!
                          </p>
                          <button
                            onClick={() => handleCopy(newKeyValue)}
                            className="flex items-center gap-2 px-4 py-2 nm-button text-xs font-black uppercase tracking-widest text-accent"
                          >
                            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            {copied ? "Copied!" : "Copy"}
                          </button>
                        </div>
                        <code className="text-sm font-mono text-foreground break-all leading-relaxed nm-inset block p-4 rounded-xl">
                          {newKeyValue}
                        </code>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* ── Active keys ── */}
                <div className="nm-card p-8">
                  <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-6">
                    Active Keys ({keys.length})
                  </p>
                  {keys.length === 0 ? (
                    <div className="text-center py-10">
                      <Key className="w-10 h-10 text-muted mx-auto mb-3" />
                      <p className="text-sm text-muted font-medium">No keys yet. Generate your first key above.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {keys.map((k) => (
                        <div key={k.id} className="nm-well rounded-2xl p-5 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-4 flex-1 min-w-0">
                            <div className="w-10 h-10 nm-card flex items-center justify-center rounded-xl flex-shrink-0">
                              <Key className="w-4 h-4 text-accent" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-black text-foreground truncate">{k.name}</p>
                              <p className="text-xs font-mono text-muted mt-0.5">{k.preview}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 flex-shrink-0">
                            <span className="text-[10px] text-muted font-bold hidden sm:block">
                              {new Date(k.created_at).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                            </span>
                            <button
                              onClick={() => handleRevoke(k.id)}
                              disabled={revoking === k.id}
                              className="w-9 h-9 flex items-center justify-center nm-button rounded-xl text-muted hover:text-red-400 transition-colors"
                            >
                              {revoking === k.id
                                ? <Clock className="w-4 h-4 animate-spin" />
                                : <Trash2 className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </motion.div>
        )}

        {/* ═══════════════════════════════════════════════
            TAB: ENDPOINTS / DOCS
        ═══════════════════════════════════════════════ */}
        {activeTab === "docs" && (
          <motion.div key="docs" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {/* Auth banner */}
            <div className="nm-well rounded-2xl p-5 mb-8 flex items-center gap-4">
              <div className="w-10 h-10 nm-card flex items-center justify-center rounded-xl flex-shrink-0">
                <Shield className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-sm font-black text-foreground">Auth: <code className="text-accent font-mono">x-api-key: hs_...</code></p>
                <p className="text-xs text-muted font-medium mt-0.5">Pass your key as a request header on every call. Base URL: <code className="text-muted">http://localhost:5000</code></p>
              </div>
            </div>

            <div className="space-y-6">
              {endpoints.map((ep, i) => (
                <div key={i} className="nm-card p-8">
                  <div className="flex items-center gap-4 mb-4">
                    <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-lg border ${ep.badge}`}>
                      {ep.badgeText}
                    </span>
                    <code className="text-sm font-mono text-foreground font-bold">{ep.path}</code>
                  </div>
                  <p className="text-sm text-muted font-medium mb-6">{ep.description}</p>

                  {ep.params.length > 0 && (
                    <div className="mb-6">
                      <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-3">Parameters</p>
                      <div className="nm-inset rounded-xl overflow-hidden">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="border-b border-muted/10">
                              <th className="text-left p-3 font-black text-muted uppercase tracking-widest text-[9px]">Name</th>
                              <th className="text-left p-3 font-black text-muted uppercase tracking-widest text-[9px]">Type</th>
                              <th className="text-left p-3 font-black text-muted uppercase tracking-widest text-[9px]">Required</th>
                              <th className="text-left p-3 font-black text-muted uppercase tracking-widest text-[9px]">Description</th>
                            </tr>
                          </thead>
                          <tbody>
                            {ep.params.map((p, j) => (
                              <tr key={j} className="border-b border-muted/5 last:border-0">
                                <td className="p-3"><code className="text-accent font-mono">{p.name}</code></td>
                                <td className="p-3 text-muted">{p.type}</td>
                                <td className="p-3">
                                  {p.req
                                    ? <span className="text-red-400 font-black text-[9px] uppercase">Required</span>
                                    : <span className="text-muted font-bold text-[9px] uppercase">Optional</span>}
                                </td>
                                <td className="p-3 text-muted">{p.desc}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  <div>
                    <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-2">Returns</p>
                    <code className="text-xs text-foreground font-mono nm-inset block p-3 rounded-xl">{ep.returns}</code>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* ═══════════════════════════════════════════════
            TAB: QUICK START
        ═══════════════════════════════════════════════ */}
        {activeTab === "quickstart" && (
          <motion.div key="quickstart" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {/* Steps */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              {[
                { n: "01", icon: Key, title: "Get your key", body: "Log in and generate an API key from the API Keys tab. Keys start with hs_." },
                { n: "02", icon: FileText, title: "POST /parse", body: "Upload a resume file. The pipeline runs async. You receive a candidate_id immediately." },
                { n: "03", icon: Sparkles, title: "Poll /candidate/{id}", body: "Poll every 3–5s until status is shortlisted, screened, or rejected. Then read match_analysis." },
              ].map(({ n, icon: Icon, title, body }) => (
                <div key={n} className="nm-card p-8">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-4xl font-black text-accent/20 leading-none">{n}</span>
                    <div className="w-10 h-10 nm-well flex items-center justify-center rounded-xl">
                      <Icon className="w-5 h-5 text-accent" />
                    </div>
                  </div>
                  <p className="text-sm font-black text-foreground mb-2">{title}</p>
                  <p className="text-xs text-muted font-medium leading-relaxed">{body}</p>
                </div>
              ))}
            </div>

            {/* Code block */}
            <div className="nm-card overflow-hidden">
              {/* Tab selector */}
              <div className="flex p-4 border-b border-muted/10 gap-2">
                {["curl", "python", "js"].map((t) => (
                  <button
                    key={t}
                    onClick={() => setCodeTab(t)}
                    className={`px-4 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${
                      codeTab === t ? "nm-well text-accent" : "text-muted hover:text-foreground"
                    }`}
                  >
                    {t === "js" ? "JavaScript" : t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
                <button
                  onClick={() => handleCopy(codeExamples[codeTab])}
                  className="ml-auto flex items-center gap-2 px-4 py-2 nm-button text-xs font-black text-muted hover:text-accent uppercase tracking-widest"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-accent" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
              <pre className="p-8 text-xs font-mono text-foreground/80 leading-relaxed overflow-x-auto bg-background/30">
                <code>{codeExamples[codeTab]}</code>
              </pre>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default APIPage;
