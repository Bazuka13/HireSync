import { useState } from "react";
import { motion } from "motion/react";
import { 
  FileText, Layers, Sparkles, BarChart3, ShieldAlert, Scale,
  Clock, Lock, Zap, Check, RotateCcw
} from "lucide-react";

const AgentConfigurationPage = () => {
  const [agents, setAgents] = useState([
    {
      id: "parsing",
      icon: FileText,
      name: "Parsing Agent",
      description: "Extracts structured data from PDF, DOCX and plain text resumes",
      active: true,
      model: "Balanced",
      mode: "Balanced",
      threshold: 72,
      helperText: "Minimum confidence to accept extracted field. Lower = more fields captured, higher = only high-confidence extractions.",
      avgTime: "0.8s",
      plan: "STARTER",
      status: "Active",
      statusColor: "bg-green-500",
      iconColor: "#00d4d4",
      locked: false
    },
    {
      id: "normalization",
      icon: Layers,
      name: "Normalization Agent",
      description: "Maps raw skills to canonical taxonomy with synonym and hierarchy inference",
      active: true,
      model: "Balanced",
      mode: "Balanced",
      threshold: 80,
      helperText: "Confidence required before mapping a skill to canonical taxonomy entry. High threshold reduces incorrect mappings.",
      avgTime: "1.1s",
      plan: "STARTER",
      status: "Active",
      statusColor: "bg-green-500",
      iconColor: "#00d4d4",
      locked: false
    },
    {
      id: "matching",
      icon: Sparkles,
      name: "Matching Agent",
      description: "Semantic vector similarity matching between candidate profile and JD",
      active: true,
      model: "Precision",
      mode: "Deep Analysis",
      threshold: 60,
      helperText: "Minimum match score for a candidate to appear in results. Raising this reduces volume but improves shortlist quality.",
      avgTime: "1.4s",
      plan: "GROWTH",
      status: "Active",
      statusColor: "bg-green-500",
      iconColor: "#00d4d4",
      locked: true
    },
    {
      id: "experience",
      icon: BarChart3,
      name: "Experience Agent",
      description: "Scores quality of work history — leadership, project scale, company reputation",
      active: true,
      model: "Balanced",
      mode: "Balanced",
      threshold: 65,
      helperText: "Minimum confidence for experience quality score to be included in overall candidate ranking.",
      avgTime: "1.6s",
      plan: "GROWTH",
      status: "Balanced Mode",
      statusColor: "bg-yellow-500",
      iconColor: "#e8d44d",
      locked: true
    },
    {
      id: "fraud",
      icon: ShieldAlert,
      name: "Fraud Detection Agent",
      description: "Detects fake resumes, skill inflation, AI-generated content and duplicates",
      active: true,
      model: "Precision",
      mode: "Deep Analysis",
      threshold: 88,
      helperText: "Fraud flag confidence threshold. Set high to avoid false positives. Recommended: 85-95% for most companies.",
      avgTime: "2.1s",
      plan: "ENTERPRISE",
      status: "Active",
      statusColor: "bg-green-500",
      iconColor: "#ff4d4d",
      locked: true,
      note: "⚠️ We recommend keeping this agent on Precision mode. Fraud detection accuracy drops 34% on Fast mode."
    },
    {
      id: "bias",
      icon: Scale,
      name: "Bias Detection Agent",
      description: "Fairness audit on every match — removes demographic signals, generates compliance reports",
      active: true,
      model: "Precision",
      mode: "Deep Analysis",
      threshold: 90,
      helperText: "Sensitivity of bias flagging. Higher = more flags generated for review. Recommended: 85%+ for legal compliance.",
      avgTime: "1.8s",
      plan: "ENTERPRISE",
      status: "Active (Locked)",
      statusColor: "bg-green-500",
      iconColor: "#a855f7",
      locked: true,
      forceActive: true
    }
  ]);

  const toggleAgent = (id) => {
    setAgents(prev => prev.map(agent => 
      agent.id === id && !agent.forceActive && !agent.locked ? { ...agent, active: !agent.active } : agent
    ));
  };

  const updateThreshold = (id, value) => {
    setAgents(prev => prev.map(agent => 
      agent.id === id ? { ...agent, threshold: value } : agent
    ));
  };

  const updateModel = (id, model) => {
    setAgents(prev => prev.map(agent => 
      agent.id === id ? { ...agent, model } : agent
    ));
  };

  const updateMode = (id, mode) => {
    setAgents(prev => prev.map(agent => 
      agent.id === id ? { ...agent, mode } : agent
    ));
  };

  const getModelName = (model) => {
    if (model === "Fast") return "claude-haiku-3 / gpt-4o-mini";
    if (model === "Balanced") return "claude-sonnet-4 / gpt-4o";
    return "claude-opus-4 / gpt-4-turbo";
  };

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
          <h1 className="text-4xl font-black text-foreground mb-3">Agent Configuration</h1>
          <p className="text-muted text-base">Manage AI models, modes and thresholds for each agent in your pipeline</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-5 py-2.5 nm-well text-accent text-xs font-black uppercase tracking-widest">
            <Sparkles className="w-4 h-4" />
            Enterprise AI Plan
          </div>
          <button className="nm-button-primary flex items-center gap-2">
            <Check className="w-4 h-4" />
            Save Config
          </button>
          <button className="nm-button flex items-center gap-2 text-muted hover:text-foreground">
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>
      </div>

      {/* Info Banner */}
      <div className="mb-12 p-6 nm-well !bg-accent/5 rounded-2xl flex items-center gap-4 text-sm">
        <div className="w-10 h-10 nm-card flex items-center justify-center rounded-xl flex-shrink-0">
          <Zap className="w-5 h-5 text-accent" />
        </div>
        <span className="text-foreground"><span className="font-black">⚡ System Alert:</span> Configuration changes apply to all new resume processing jobs. Active jobs will complete with previous settings.</span>
      </div>

      {/* Section 1: Pipeline Overview Bar */}
      <div className="mb-16">
        <div className="flex items-center justify-between overflow-x-auto pb-8 gap-6 no-scrollbar">
          {[
            { name: "Parsing", icon: FileText, status: "Active", dot: "bg-accent" },
            { name: "Normalization", icon: Layers, status: "Active", dot: "bg-accent" },
            { name: "Matching", icon: Sparkles, status: "Active", dot: "bg-accent" },
            { name: "Experience", icon: BarChart3, status: "Speed Mode", dot: "bg-accent-secondary" },
            { name: "Fraud", icon: ShieldAlert, status: "Active", dot: "bg-accent" },
            { name: "Bias", icon: Scale, status: "Active", dot: "bg-accent" }
          ].map((node, i, arr) => (
            <div key={i} className="flex items-center flex-shrink-0">
              <div className="flex flex-col items-center gap-3">
                <div className="flex items-center gap-3 px-6 py-3 nm-card">
                  <node.icon className="w-4 h-4 text-accent" />
                  <span className="text-sm font-black text-foreground uppercase tracking-widest">{node.name}</span>
                </div>
                <div className={`w-3 h-3 rounded-full nm-well ${node.dot}`}></div>
              </div>
              {i < arr.length - 1 && (
                <div className="mx-6 flex items-center">
                  <div className="w-12 h-0.5 nm-track"></div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Section 2: Agent Configuration Grid */}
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

            {/* Card Content */}
            <div className={`flex flex-col gap-8 ${agent.locked ? "pointer-events-none" : ""}`}>
              {/* TOP ROW */}
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-5 text-left">
                  <div className={`w-14 h-14 rounded-2xl nm-well flex items-center justify-center`} style={{ color: agent.iconColor }}>
                    <agent.icon className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-foreground">{agent.name}</h3>
                    <p className="text-xs text-muted max-w-xs mt-1 leading-relaxed">{agent.description}</p>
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
                <p className="mt-3 text-[10px] font-mono text-muted tracking-tight text-center">{getModelName(agent.model)}</p>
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
                <p className="mt-5 text-[11px] text-muted leading-relaxed italic border-l-2 border-accent/20 pl-4">{agent.helperText}</p>
                {agent.note && (
                  <p className="mt-3 text-[11px] text-accent-secondary font-black bg-accent-secondary/5 p-3 nm-well">{agent.note}</p>
                )}
              </div>

              {/* FOOTER */}
              <div className="pt-6 border-t border-muted/5 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-muted" />
                  <span className="text-[10px] text-muted font-bold uppercase tracking-widest">Avg Latency: <span className="text-foreground">{agent.avgTime}</span></span>
                </div>
                <div className={`px-4 py-1 nm-inset text-[9px] font-black tracking-widest uppercase ${
                  agent.plan === 'STARTER' ? 'text-muted' :
                  agent.plan === 'GROWTH' ? 'text-accent-secondary' :
                  'text-accent'
                }`}>
                  {agent.plan}
                </div>
              </div>
            </div>

            {/* Upgrade Banner for Locked Cards */}
            {agent.locked && (
              <button className="absolute bottom-6 left-1/2 -translate-x-1/2 w-4/5 py-4 nm-button-primary !bg-accent-secondary !text-white text-xs font-black uppercase tracking-widest z-20">
                🔒 Upgrade to {agent.plan === 'GROWTH' ? 'Growth' : 'Enterprise'}
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Section 3: Pipeline Cost & Performance Estimator */}
      <div className="p-10 nm-card">
        <div className="mb-12">
          <h2 className="text-2xl font-black text-foreground mb-3 flex items-center gap-3">
            <div className="w-10 h-10 nm-well flex items-center justify-center rounded-xl">
              <Sparkles className="w-6 h-6 text-accent-secondary" />
            </div>
            Pipeline Cost & Performance Estimator
          </h2>
          <p className="text-muted text-base">Estimated impact of your current configuration on speed, accuracy and credit usage</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {[
            { label: "Est. Processing Time", value: "6.8s", subValue: "per resume (avg)", trend: "↓ 12% faster than default", color: "text-accent" },
            { label: "Est. Accuracy Score", value: "94%", subValue: "match accuracy", trend: "↑ 8% above baseline", color: "text-accent" },
            { label: "Credit Usage", value: "4.2", subValue: "credits per resume", trend: "Enterprise plan active", color: "text-accent-secondary" },
            { label: "Monthly Capacity", value: "2,380", subValue: "resumes at this config", trend: "Based on remaining credits", color: "text-foreground" }
          ].map((stat, i) => (
            <div key={i} className="flex flex-col">
              <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-2">{stat.label}</p>
              <div className="flex items-baseline gap-2 mb-2">
                <span className={`text-4xl font-black ${stat.color}`}>{stat.value}</span>
              </div>
              <p className="text-sm font-bold text-foreground mb-2">{stat.subValue}</p>
              <p className="text-[10px] text-muted font-medium italic">{stat.trend}</p>
            </div>
          ))}
        </div>

        <div className="pt-10 border-t border-muted/5">
           <div className="flex justify-between items-center mb-6">
             <span className="text-xs font-black text-foreground uppercase tracking-widest">Efficiency vs Accuracy Balance</span>
             <span className="text-xs font-black text-accent uppercase tracking-widest">Optimized for Enterprise</span>
           </div>
           <div className="relative w-full h-4 nm-track">
             <motion.div 
               initial={{ width: 0 }}
               animate={{ width: "65%" }}
               className="h-full bg-gradient-to-r from-accent to-accent-secondary rounded-full"
             />
           </div>
           <div className="flex justify-between mt-4">
             <span className="text-[10px] text-muted font-black uppercase tracking-widest">Fast & Light</span>
             <span className="text-[10px] text-muted font-black uppercase tracking-widest">Deep & Precise</span>
           </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AgentConfigurationPage;
