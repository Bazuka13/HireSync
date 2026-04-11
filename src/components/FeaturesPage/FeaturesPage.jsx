import { motion } from "motion/react";
import { 
  FileText, Database, ShieldAlert, Scale,
  Settings2, UserCheck, Sparkles, Kanban, Webhook,
  Layers, Eye, History, ClipboardList, CheckCircle2
} from "lucide-react";

const Network = ({ className }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width="24" 
    height="24" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <rect x="16" y="16" width="6" height="6" rx="1" />
    <rect x="2" y="16" width="6" height="6" rx="1" />
    <rect x="9" y="2" width="6" height="6" rx="1" />
    <path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3" />
    <path d="M12 12V8" />
  </svg>
);

const FeaturesCTA = () => (
  <section className="max-w-5xl mx-auto px-8 py-40">
    <div className="nm-card rounded-[3rem] p-24 text-center relative overflow-hidden">
      <h2 className="text-5xl md:text-7xl font-black text-foreground mb-12 tracking-tighter leading-tight">
        Ready to see it <br/>
        <span className="text-accent">in action?</span>
      </h2>
      <div className="flex flex-col md:flex-row items-center justify-center gap-8">
        <button className="w-full md:w-auto px-12 py-6 nm-button-primary bg-accent text-white font-black rounded-2xl text-lg tracking-widest uppercase transition-all">
          Request Live Demo
        </button>
        <button className="w-full md:w-auto px-12 py-6 nm-button text-muted font-black rounded-2xl text-lg tracking-widest uppercase hover:text-foreground transition-all">
          Read Documentation
        </button>
      </div>
    </div>
  </section>
);

const FeaturesPage = () => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="pt-48 pb-20 bg-background min-h-screen"
  >
    {/* Hero Header */}
    <section className="max-w-7xl mx-auto px-8 mb-32 text-center relative">
      <div className="inline-block px-6 py-2 mb-8 nm-inset text-accent-secondary text-[10px] font-black tracking-widest uppercase">
        Enterprise Intelligence
      </div>
      <h1 className="text-7xl md:text-9xl font-black text-foreground tracking-tight mb-10">
        Advanced <span className="text-accent">Capabilities</span>
      </h1>
      <p className="text-xl text-muted max-w-2xl mx-auto leading-relaxed font-medium">
        Unlock the power of our multi-agent talent intelligence ecosystem. Five specialized neural agents orchestrating the future of recruitment.
      </p>
    </section>

    {/* Section 1: The 5 Agents */}
    <section className="max-w-7xl mx-auto px-8 mb-32">
      <div className="mb-20 text-center">
        <h2 className="text-4xl font-black text-foreground mb-6">The AI Orchestration Layer</h2>
        <div className="h-1.5 w-24 nm-track mx-auto bg-accent/30"></div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {[
          {
            title: "Parsing Agent",
            icon: FileText,
            features: [
              "Native support for complex PDF and DOCX structures.",
              "Advanced multi-column layout reconstruction.",
              "Proprietary LLM fallback for non-standard formats."
            ]
          },
          {
            title: "Skill Normalization",
            icon: Database,
            features: [
              "Intelligent synonym mapping (e.g., K8s to Kubernetes).",
              "Dynamic hierarchy and related skill inference.",
              "Automated proficiency estimation based on context."
            ]
          },
          {
            title: "Semantic Matching",
            icon: Network,
            features: [
              "High-dimensional vector embeddings for intent.",
              "Multi-factor weighted scoring for niche roles.",
              "Granular gap analysis between candidate and JD."
            ]
          },
          {
            title: "Fraud Detection",
            icon: ShieldAlert,
            features: [
              "Heuristic flags for fraudulent resume factories.",
              "Skill inflation detection via consistency checks.",
              "Detection of hidden keyword stuffing and AI content."
            ]
          },
          {
            title: "Bias Detection",
            icon: Scale,
            features: [
              "Real-time fairness checks for matching logic.",
              "Automated audit reports for compliance teams.",
              "Diversity health statistics and trend monitoring."
            ],
            fullWidth: true
          }
        ].map((agent, i) => (
          <motion.div 
            key={i}
            whileHover={{ y: -8 }}
            className={`nm-card p-10 flex flex-col h-full relative overflow-hidden group transition-all duration-500 hover:shadow-extruded-hover ${agent.fullWidth ? "md:col-span-2 lg:col-span-1" : ""}`}
          >
            <div className="w-16 h-16 nm-well rounded-2xl flex items-center justify-center mb-8 text-accent">
              <agent.icon className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black text-foreground mb-6 tracking-tight">{agent.title}</h3>
            <ul className="space-y-5 text-muted">
              {agent.features.map((feat, j) => (
                <li key={j} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full nm-well flex items-center justify-center mt-0.5 flex-shrink-0">
                    <CheckCircle2 className="text-accent-secondary w-3 h-3" />
                  </div>
                  <span className="text-sm font-bold">{feat}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </section>

    {/* Section 2: Employer Customization (Bento Grid) */}
    <section className="max-w-7xl mx-auto px-8 mb-40">
      <div className="text-center mb-20">
        <h2 className="text-4xl font-black text-foreground mb-6">Built for Recruiters</h2>
        <p className="text-muted font-medium">Fine-tune the intelligence to match your internal workflow.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { title: "Custom Skill Weights", icon: Settings2, desc: "Adjust importance levels for mandatory vs. nice-to-have skills on the fly." },
          { title: "Role Templates", icon: UserCheck, desc: "Pre-defined intelligence profiles for Engineering, Sales, and Product roles." },
          { title: "Custom Taxonomy", icon: Layers, desc: "Upload your own internal skill matrix to train your organization's parsing agent." },
          { title: "Auto-shortlisting", icon: Sparkles, desc: "Instant ranking of inbound applications based on semantic fitness scores." },
          { title: "Pipeline Stages", icon: Kanban, desc: "Trigger automated agent checks as candidates move through your funnel." },
          { title: "Webhook Notifications", icon: Webhook, desc: "Sync matches and fraud alerts directly to your Slack or ATS in real-time." }
        ].map((tool, i) => (
          <div key={i} className="nm-card p-10 hover:shadow-extruded-hover transition-all duration-300">
            <div className="w-14 h-14 rounded-2xl nm-well flex items-center justify-center mb-8 text-accent">
              <tool.icon className="w-7 h-7" />
            </div>
            <h4 className="text-xl font-black text-foreground mb-4 tracking-tight">{tool.title}</h4>
            <p className="text-sm text-muted font-medium leading-relaxed">{tool.desc}</p>
          </div>
        ))}
      </div>
    </section>

    {/* Section 3: Transparency & Compliance */}
    <section className="max-w-4xl mx-auto px-8 mb-40">
      <div className="text-center mb-20">
        <h2 className="text-4xl font-black text-foreground mb-6">Trust & Explainability</h2>
        <p className="text-muted font-medium">AI should be a collaborator, not a black box.</p>
      </div>
      <div className="space-y-10">
        {[
          { title: "Explainable Match Scores", icon: Eye, desc: "Every percentage score comes with a natural language breakdown of exactly why the candidate was ranked. No guessing games." },
          { title: "Full Audit Log", icon: History, desc: "Comprehensive historical data of every automated decision, including the specific agent versions and parameters used at the time." },
          { title: "Bias Reports", icon: ClipboardList, desc: "Downloadable documentation proving non-discriminatory matching, ready for legal and HR compliance audits." }
        ].map((item, i) => (
          <div key={i} className="flex items-center gap-10 p-10 nm-card">
            <div className="flex-shrink-0 w-20 h-20 rounded-full nm-well flex items-center justify-center text-accent-secondary">
              <item.icon className="w-10 h-10" />
            </div>
            <div>
              <h4 className="text-2xl font-black text-foreground mb-3 tracking-tight">{item.title}</h4>
              <p className="text-muted leading-relaxed text-base font-medium">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>

    <FeaturesCTA />
  </motion.div>
);

export default FeaturesPage;
