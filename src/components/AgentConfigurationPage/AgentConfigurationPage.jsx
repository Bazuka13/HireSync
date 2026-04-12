import { useState, useEffect, useCallback } from "react";
import { motion } from "motion/react";
import { 
  FileText, Sparkles, Zap, Check, RotateCcw, 
  Layers, BarChart3, ShieldAlert, Scale, 
  Lock, Clock, CheckCircle2, AlertCircle, Loader
} from "lucide-react";

// ── Map agent card id → DB agent_name key ──────────────────────────────────
const AGENT_DB_KEYS = {
  1: "parsing_agent",
  2: "normalization_agent",
  3: "matching_agent",
  4: "experience_agent",
  5: "fraud_agent",
};

// ── Map UI model label → DB tier value ─────────────────────────────────────
const MODEL_TO_TIER = { Fast: "fast", Balanced: "balanced", Precision: "precision" };
const TIER_TO_MODEL = { fast: "Fast", balanced: "Balanced", precision: "Precision" };

// ── Model name for display ──────────────────────────────────────────────────
const getModelName = (model) => {
  if (model === "Fast")      return "llama-3.1-8b-instant (Groq)";
  if (model === "Balanced")  return "llama-3.3-70b-versatile (Groq)";
  return "deepseek-r1-distill-70b (Groq)";
};

// ── Default agents list (model field will be overwritten by API response) ──
const DEFAULT_AGENTS = [
  {
    id: 1,
    icon: FileText,
    name: "Parsing Agent",
    description: "Extracts structured entity arrays from messy PDF/DOCX resumes with 99.4% accuracy",
    active: true,
    model: "Fast",
    mode: "Speed",
    threshold: 85,
    helperText: "Sensitivity to non-standard resume formats. Higher = more conservative parsing.",
    avgTime: "0.8s",
    plan: "STARTER",
    iconColor: "#6366f1"
  },
  {
    id: 2,
    icon: Layers,
    name: "Normalization Agent",
    description: "Maps jagged skill descriptions to a unified global taxonomy (e.g. 'Frontend' → 'React/Vue')",
    active: true,
    model: "Fast",
    mode: "Speed",
    threshold: 92,
    helperText: "Aggressiveness of skill merging. Higher = stricter taxonomy alignment.",
    avgTime: "1.2s",
    plan: "GROWTH",
    iconColor: "#ec4899"
  },
  {
    id: 3,
    icon: Sparkles,
    name: "Semantic Matcher",
    description: "Neural vector matching between candidate profiles and job requirements",
    active: true,
    model: "Balanced",
    mode: "Balanced",
    threshold: 75,
    helperText: "Minimum match score to include in dashboard. Higher = fewer, higher-quality results.",
    avgTime: "2.5s",
    plan: "ENTERPRISE",
    iconColor: "#eab308",
    locked: true,
    forceActive: true
  },
  {
    id: 4,
    icon: BarChart3,
    name: "Experience Agent",
    description: "Evaluates career depth, calculates seniority, and detects job-hopping or title inflation",
    active: true,
    model: "Balanced",
    mode: "Balanced",
    threshold: 70,
    helperText: "Seniority calibration sensitivity. Affects how contextual fit is computed for this company type.",
    avgTime: "1.5s",
    plan: "GROWTH",
    iconColor: "#f97316"
  },
  {
    id: 5,
    icon: ShieldAlert,
    name: "Fraud Detection",
    description: "Scans for skill inflation, keyword stuffing, timeline overlaps, and AI-generated fluff",
    active: true,
    model: "Fast",
    mode: "Speed",
    threshold: 60,
    helperText: "Flagging threshold for suspicious patterns. Higher = more aggressive flagging.",
    avgTime: "0.5s",
    plan: "ENTERPRISE",
    iconColor: "#ef4444"
  },
];

const AgentConfigurationPage = () => {
  const [agents, setAgents]           = useState(DEFAULT_AGENTS);
  const [saveStatus, setSaveStatus]   = useState(null);   // null | "saving" | "saved" | "error"
  const [resetStatus, setResetStatus] = useState(null);
  const [isLoading, setIsLoading]     = useState(true);

  // ── Load real config from backend on mount ──────────────────────────────
  useEffect(() => {
    const loadConfig = async () => {
      try {
        const res = await fetch("/api/v1/config/agents", { credentials: "include" });
        if (!res.ok) { setIsLoading(false); return; } // not logged in — use defaults
        const data = await res.json();
        const configs = data.configs || {};

        setAgents(prev => prev.map(agent => {
          const dbKey = AGENT_DB_KEYS[agent.id];
          const dbTier = configs[dbKey]?.model_tier;
          if (!dbTier) return agent;
          return { ...agent, model: TIER_TO_MODEL[dbTier] || agent.model };
        }));
      } catch (e) {
        console.warn("[AgentConfig] Could not load agent config:", e);
      } finally {
        setIsLoading(false);
      }
    };
    loadConfig();
  }, []);

  // ── Update tier immediately on model button click (auto-save) ──────────
  const updateModel = useCallback(async (id, model) => {
    // Optimistic UI update
    setAgents(prev => prev.map(a => a.id === id ? { ...a, model } : a));

    const dbKey = AGENT_DB_KEYS[id];
    const tier  = MODEL_TO_TIER[model] || "fast";

    try {
      const res = await fetch("/api/v1/config/agents", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agent_name: dbKey, model_tier: tier }),
      });
      if (res.ok) {
        setSaveStatus("saved");
        setTimeout(() => setSaveStatus(null), 2200);
      } else {
        setSaveStatus("error");
        setTimeout(() => setSaveStatus(null), 3000);
      }
    } catch {
      setSaveStatus("error");
      setTimeout(() => setSaveStatus(null), 3000);
    }
  }, []);

  const toggleAgent = (id) => {
    setAgents(prev => prev.map(agent =>
      agent.id === id && !agent.forceActive && !agent.locked
        ? { ...agent, active: !agent.active }
        : agent
    ));
  };

  const updateThreshold = (id, value) => {
    setAgents(prev => prev.map(a => a.id === id ? { ...a, threshold: value } : a));
  };

  const updateMode = (id, mode) => {
    setAgents(prev => prev.map(a => a.id === id ? { ...a, mode } : a));
  };

  // ── Save all (for manual save button) ────────────────────────────────────
  const handleSaveAll = async () => {
    setSaveStatus("saving");
    let allOk = true;
    for (const agent of agents) {
      const dbKey = AGENT_DB_KEYS[agent.id];
      const tier  = MODEL_TO_TIER[agent.model] || "fast";
      try {
        const res = await fetch("/api/v1/config/agents", {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ agent_name: dbKey, model_tier: tier }),
        });
        if (!res.ok) allOk = false;
      } catch { allOk = false; }
    }
    setSaveStatus(allOk ? "saved" : "error");
    setTimeout(() => setSaveStatus(null), 2500);
  };

  // ── Reset to factory defaults ─────────────────────────────────────────────
  const handleReset = async () => {
    setResetStatus("resetting");
    try {
      const res = await fetch("/api/v1/config/agents/reset", {
        method: "POST",
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        const configs = data.configs || {};
        setAgents(prev => prev.map(agent => {
          const dbKey  = AGENT_DB_KEYS[agent.id];
          const dbTier = configs[dbKey]?.model_tier;
          return dbTier ? { ...agent, model: TIER_TO_MODEL[dbTier] || agent.model } : agent;
        }));
        setResetStatus("done");
        setTimeout(() => setResetStatus(null), 2000);
      } else {
        setResetStatus("error");
        setTimeout(() => setResetStatus(null), 3000);
      }
    } catch {
      setResetStatus("error");
      setTimeout(() => setResetStatus(null), 3000);
    }
  };

  // ── Derive dynamic estimator values from current config ──────────────────
  const avgTierScore = agents.reduce((sum, a) => {
    const s = { Fast: 1, Balanced: 2, Precision: 3 };
    return sum + (s[a.model] || 1);
  }, 0) / agents.length;

  const estTime      = (3.0 + avgTierScore * 2.5).toFixed(1);
  const estAccuracy  = Math.round(78 + avgTierScore * 6);
  const creditUsage  = (1.5 + avgTierScore * 1.1).toFixed(1);
  const efficiencyPct = Math.round(20 + avgTierScore * 25);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-40 pb-20 max-w-7xl mx-auto px-8 font-sans bg-background min-h-screen"
    >
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-8">
        <div>
          <h1 className="text-4xl font-black text-foreground mb-3 tracking-tight">Agent Configuration</h1>
          <p className="text-muted text-base font-medium">
            Manage AI models, modes and thresholds for each agent in your pipeline
            {isLoading && <span className="ml-3 text-accent animate-pulse text-xs font-black uppercase tracking-widest">Loading...</span>}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-5 py-2.5 nm-well text-accent text-xs font-black uppercase tracking-widest">
            <Sparkles className="w-4 h-4" />
            Enterprise AI Plan
          </div>

          {/* Save Config Button */}
          <button
            onClick={handleSaveAll}
            disabled={saveStatus === "saving"}
            className="nm-button-primary flex items-center gap-2"
          >
            {saveStatus === "saving" ? (
              <Loader className="w-4 h-4 animate-spin" />
            ) : saveStatus === "saved" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : saveStatus === "error" ? (
              <AlertCircle className="w-4 h-4 text-red-400" />
            ) : (
              <Check className="w-4 h-4" />
            )}
            {saveStatus === "saving" ? "Saving..." : saveStatus === "saved" ? "Saved!" : saveStatus === "error" ? "Error" : "Save Config"}
          </button>

          {/* Reset Button */}
          <button
            onClick={handleReset}
            disabled={resetStatus === "resetting"}
            className="nm-button flex items-center gap-2 text-muted hover:text-foreground"
          >
            {resetStatus === "resetting" ? (
              <Loader className="w-4 h-4 animate-spin" />
            ) : (
              <RotateCcw className="w-4 h-4" />
            )}
            {resetStatus === "resetting" ? "Resetting..." : resetStatus === "done" ? "Reset!" : "Reset"}
          </button>
        </div>
      </div>

      {/* Info Banner */}
      <div className="mb-12 p-6 nm-well !bg-accent/5 rounded-2xl flex items-center gap-4 text-sm font-medium">
        <div className="w-10 h-10 nm-card flex items-center justify-center rounded-xl flex-shrink-0">
          <Zap className="w-5 h-5 text-accent" />
        </div>
        <span className="text-foreground">
          <span className="font-black tracking-tight">&#9889; Live Config:</span>{" "}
          Model changes save automatically and apply to all new pipeline runs. Groq-powered — no OpenAI key required for any tier.
        </span>
      </div>

      {/* Pipeline Overview Bar */}
      <div className="mb-16">
        <div className="flex items-center justify-between overflow-x-auto pb-8 gap-6 no-scrollbar">
          {[
            { name: "Parsing",       icon: FileText,     id: 1 },
            { name: "Normalization", icon: Layers,       id: 2 },
            { name: "Matching",      icon: Sparkles,     id: 3 },
            { name: "Experience",    icon: BarChart3,    id: 4 },
            { name: "Fraud",         icon: ShieldAlert,  id: 5 },
          ].map((node, i, arr) => {
            const agent = agents.find(a => a.id === node.id);
            const tier  = agent?.model || "Fast";
            const dotColor =
              tier === "Precision" ? "bg-accent-secondary" :
              tier === "Balanced"  ? "bg-accent" :
              "bg-muted";
            return (
              <div key={i} className="flex items-center flex-shrink-0">
                <div className="flex flex-col items-center gap-3">
                  <div className="flex items-center gap-3 px-6 py-3 nm-card">
                    <node.icon className="w-4 h-4 text-accent" />
                    <span className="text-sm font-black text-foreground uppercase tracking-widest">{node.name}</span>
                    <span className="text-[9px] font-black text-muted uppercase tracking-wider">{tier}</span>
                  </div>
                  <div className={`w-3 h-3 rounded-full nm-well ${dotColor}`} />
                </div>
                {i < arr.length - 1 && (
                  <div className="mx-6 flex items-center">
                    <div className="w-12 h-0.5 nm-track" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Agent Configuration Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-20">
        {agents.map((agent) => (
          <div
            key={agent.id}
            className={`relative p-10 nm-card transition-all duration-500 ${
              agent.active ? "nm-card shadow-extruded-hover" : ""
            } ${agent.locked ? "opacity-60" : ""}`}
          >
            {/* Lock Overlay */}
            {agent.locked && (
              <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
                <div className="w-20 h-20 nm-card flex items-center justify-center rounded-full bg-background/50">
                  <Lock className="w-8 h-8 text-accent-secondary" />
                </div>
              </div>
            )}

            <div className={`flex flex-col gap-8 ${agent.locked ? "pointer-events-none" : ""}`}>
              {/* TOP ROW */}
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-5 text-left">
                  <div className="w-14 h-14 rounded-2xl nm-well flex items-center justify-center" style={{ color: agent.iconColor }}>
                    <agent.icon className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-foreground tracking-tight">{agent.name}</h3>
                    <p className="text-xs text-muted max-w-xs mt-1 leading-relaxed font-medium">{agent.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-[10px] font-black uppercase tracking-widest ${agent.active ? "text-accent" : "text-muted"}`}>
                    {agent.active ? "ON" : "OFF"}
                  </span>
                  <button
                    onClick={() => toggleAgent(agent.id)}
                    className={`relative w-12 h-6 rounded-full transition-all duration-300 outline-none nm-track ${
                      agent.active ? "!bg-accent/20" : ""
                    }`}
                  >
                    <div className={`absolute top-1 left-1 w-4 h-4 rounded-full transition-transform duration-300 ${
                      agent.active ? "translate-x-6 bg-accent" : "translate-x-0 bg-muted"
                    } shadow-md`} />
                  </button>
                </div>
              </div>

              {/* MODEL SELECTOR */}
              <div>
                <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-4">Neural Model Selection</p>
                <div className="flex p-1.5 nm-well rounded-xl">
                  {["Fast", "Balanced", "Precision"].map((m) => (
                    <button
                      key={m}
                      onClick={() => updateModel(agent.id, m)}
                      className={`flex-1 py-2.5 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${
                        agent.model === m ? "nm-card text-accent" : "text-muted hover:text-foreground"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-[10px] font-mono text-muted tracking-tight text-center">
                  {getModelName(agent.model)}
                </p>
              </div>

              {/* MODE SELECTOR */}
              <div>
                <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-4">Processing Mode</p>
                <div className="flex p-1.5 nm-inset rounded-xl">
                  {["Speed", "Balanced", "Deep Analysis"].map((m) => (
                    <button
                      key={m}
                      onClick={() => updateMode(agent.id, m)}
                      className={`flex-1 py-2.5 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${
                        agent.mode === m ? "nm-card text-accent shadow-inset-deep" : "text-muted hover:text-foreground"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {/* THRESHOLD SLIDER */}
              <div>
                <div className="flex justify-between items-center mb-5">
                  <p className="text-[10px] font-black text-muted uppercase tracking-widest">Confidence Threshold</p>
                  <span className="text-sm font-black text-accent">{agent.threshold}%</span>
                </div>
                <div className="relative h-2 nm-track">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={agent.threshold}
                    onChange={(e) => updateThreshold(agent.id, parseInt(e.target.value))}
                    className="absolute inset-0 w-full h-full appearance-none bg-transparent cursor-pointer accent-accent"
                  />
                </div>
                <div className="flex justify-between mt-3">
                  <span className="text-[9px] text-muted uppercase font-black tracking-tighter">Maximum Recall</span>
                  <span className="text-[9px] text-muted uppercase font-black tracking-tighter">Maximum Precision</span>
                </div>
                <p className="mt-5 text-[11px] text-muted leading-relaxed italic border-l-2 border-accent/20 pl-4 font-medium">
                  {agent.helperText}
                </p>
              </div>

              {/* FOOTER */}
              <div className="pt-6 border-t border-muted/5 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-muted" />
                  <span className="text-[10px] text-muted font-bold uppercase tracking-widest">
                    Avg Latency: <span className="text-foreground">{agent.avgTime}</span>
                  </span>
                </div>
                <div className={`px-4 py-1 nm-inset text-[9px] font-black tracking-widest uppercase ${
                  agent.plan === "STARTER" ? "text-muted" :
                  agent.plan === "GROWTH"  ? "text-accent-secondary" :
                  "text-accent"
                }`}>
                  {agent.plan}
                </div>
              </div>
            </div>

            {agent.locked && (
              <button className="absolute bottom-6 left-1/2 -translate-x-1/2 w-4/5 py-4 nm-button-primary !bg-accent-secondary !text-white text-xs font-black uppercase tracking-widest z-20">
                &#128302; Upgrade to {agent.plan === "GROWTH" ? "Growth" : "Enterprise"}
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Pipeline Cost & Performance Estimator */}
      <div className="p-10 nm-card">
        <div className="mb-12">
          <h2 className="text-2xl font-black text-foreground mb-3 flex items-center gap-3 tracking-tight">
            <div className="w-10 h-10 nm-well flex items-center justify-center rounded-xl">
              <Sparkles className="w-6 h-6 text-accent-secondary" />
            </div>
            Pipeline Cost &amp; Performance Estimator
          </h2>
          <p className="text-muted text-base font-medium">Live estimates based on your current model tier selection</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12 text-left">
          {[
            { label: "Est. Processing Time",  value: `${estTime}s`,   subValue: "per resume (avg)",   trend: "Based on selected tiers",   color: "text-accent" },
            { label: "Est. Accuracy Score",   value: `${estAccuracy}%`, subValue: "match accuracy",  trend: "Higher tiers → more accurate", color: "text-accent" },
            { label: "Credit Usage",          value: creditUsage,     subValue: "credits per resume", trend: "Groq-powered, low cost",      color: "text-accent-secondary" },
            { label: "Monthly Capacity",      value: "∞",             subValue: "resumes (no limit)", trend: "API quota based on Groq plan", color: "text-foreground" }
          ].map((stat, i) => (
            <div key={i} className="flex flex-col">
              <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-2">{stat.label}</p>
              <div className="flex items-baseline gap-2 mb-2">
                <span className={`text-4xl font-black tracking-tighter ${stat.color}`}>{stat.value}</span>
              </div>
              <p className="text-sm font-bold text-foreground mb-2">{stat.subValue}</p>
              <p className="text-[10px] text-muted font-black italic uppercase tracking-tighter">{stat.trend}</p>
            </div>
          ))}
        </div>

        <div className="pt-10 border-t border-muted/5">
          <div className="flex justify-between items-center mb-6">
            <span className="text-xs font-black text-foreground uppercase tracking-widest">Efficiency vs Accuracy Balance</span>
            <span className="text-xs font-black text-accent uppercase tracking-widest">
              {avgTierScore < 1.5 ? "Optimized for Speed" : avgTierScore < 2.5 ? "Balanced" : "Optimized for Accuracy"}
            </span>
          </div>
          <div className="relative w-full h-4 nm-track">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${efficiencyPct}%` }}
              transition={{ duration: 0.6 }}
              className="h-full bg-gradient-to-r from-accent to-accent-secondary rounded-full"
            />
          </div>
          <div className="flex justify-between mt-4">
            <span className="text-[10px] text-muted font-black uppercase tracking-widest">Fast &amp; Light</span>
            <span className="text-[10px] text-muted font-black uppercase tracking-widest">Deep &amp; Precise</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AgentConfigurationPage;
