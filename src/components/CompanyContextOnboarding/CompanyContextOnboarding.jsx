import { useState } from "react";
import { motion } from "motion/react";
import { Target, Code, UserCheck, Workflow, ArrowRight } from "lucide-react";

const CompanyContextOnboarding = ({ context, onUpdate, onComplete }) => {
  const [step, setStep] = useState(1);
  const totalSteps = 4;

  const steps = [
    { 
      title: "Core Mission", 
      icon: Target, 
      field: "mission", 
      type: "text",
      placeholder: "What drives your team? (e.g., We are building the next gen neural sync platform...)",
      description: "Define the core problem you are solving."
    },
    { 
      title: "Stack DNA", 
      icon: Code, 
      field: "techStack", 
      type: "mix", 
      options: ["React", "Node.js", "Python", "TensorFlow", "AWS", "Kubernetes"],
      placeholder: "Add custom tools...",
      description: "Select core tools and add custom expertise."
    },
    { 
      title: "Culture Profile", 
      icon: UserCheck, 
      field: "cultureTags", 
      type: "mix", 
      options: ["High-paced", "Collaborative", "Meritocratic", "Remote-first", "Research-driven"],
      placeholder: "Add culture traits...",
      description: "Define your team's unique operating system."
    },
    { 
      title: "Hiring Protocol", 
      icon: Workflow, 
      field: "hiringPriority", 
      type: "select", 
      options: ["quality", "speed", "potential"],
      description: "Choose your primary evaluation pillar."
    }
  ];

  const current = steps[step - 1];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-screen bg-background flex flex-col items-center justify-center p-8"
    >
      <div className="w-full max-w-3xl nm-card p-12">
        <div className="flex items-center justify-between mb-16">
          <div className="flex gap-2">
            {[1, 2, 3, 4].map(s => (
              <div key={s} className={`h-1.5 w-12 rounded-full transition-all ${s <= step ? 'bg-accent shadow-[0_0_10px_rgba(56,178,172,0.5)]' : 'nm-track'}`} />
            ))}
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest text-muted">Node Init: Step {step}/4</span>
        </div>

        <div className="mb-12">
          <div className="w-16 h-16 nm-well rounded-2xl flex items-center justify-center mb-8 text-accent">
            <current.icon className="w-8 h-8" />
          </div>
          <h2 className="text-4xl font-black text-foreground mb-4 tracking-tight">{current.title}</h2>
          <p className="text-muted font-medium mb-12">The swarm requires this data to align matching logic with your team.</p>
          
          {current.type === 'mix' ? (
            <div className="space-y-8">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {current.options.map(opt => {
                  const isSelected = Array.isArray(context[current.field]) && context[current.field].includes(opt);
                  return (
                    <button 
                      key={opt}
                      onClick={() => {
                        const currentTags = Array.isArray(context[current.field]) ? context[current.field] : [];
                        const nextTags = isSelected 
                          ? currentTags.filter(t => t !== opt)
                          : [...currentTags, opt];
                        onUpdate({ ...context, [current.field]: nextTags });
                      }}
                      className={`py-4 px-6 rounded-2xl font-bold text-xs transition-all flex items-center justify-between ${isSelected ? 'nm-well text-accent' : 'nm-button text-muted hover:text-foreground'}`}
                    >
                      {opt}
                      {isSelected && <div className="w-2 h-2 rounded-full bg-accent"></div>}
                    </button>
                  );
                })}
              </div>
              <div className="nm-inset p-6 rounded-2xl bg-background/50">
                <p className="text-[10px] font-black uppercase tracking-widest text-muted mb-4">Custom Additions (Comma Separated)</p>
                <input 
                  type="text" 
                  placeholder={current.placeholder}
                  className="w-full bg-transparent text-lg font-bold focus:outline-none placeholder:text-muted/20"
                  onChange={(e) => {
                     const customTags = e.target.value.split(',').map(t => t.trim()).filter(t => t);
                     const presetTags = Array.isArray(context[current.field]) ? context[current.field].filter(t => current.options.includes(t)) : [];
                     onUpdate({ ...context, [current.field]: [...presetTags, ...customTags] });
                  }}
                />
              </div>
            </div>
          ) : current.type === 'select' ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {current.options.map(opt => (
                <button 
                  key={opt}
                  onClick={() => onUpdate({ ...context, [current.field]: opt })}
                  className={`py-12 rounded-3xl font-black uppercase tracking-widest text-xs transition-all ${context[current.field] === opt ? 'bg-accent text-white shadow-xl shadow-accent/30' : 'nm-button text-muted hover:text-foreground'}`}
                >
                  {opt}
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-6">
              <textarea 
                rows={4}
                placeholder={current.placeholder}
                value={context[current.field]}
                onChange={(e) => onUpdate({ ...context, [current.field]: e.target.value })}
                className="w-full nm-inset bg-background rounded-3xl p-8 text-xl font-bold focus:outline-none transition-all placeholder:text-muted/20 resize-none"
              />
              <div className="flex items-center gap-3 p-4 nm-well rounded-2xl">
                 <div className="w-8 h-8 nm-card flex items-center justify-center rounded-lg text-accent">
                   <Target className="w-4 h-4" />
                 </div>
                 <p className="text-xs font-bold text-muted">Neural analysis will prioritize this verbatim mission statement.</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-between items-center">
          <button 
            disabled={step === 1}
            onClick={() => setStep(step - 1)}
            className="px-10 py-5 rounded-3xl font-black text-muted uppercase tracking-widest text-xs hover:text-foreground transition-all disabled:opacity-0"
          >
            Previous
          </button>
          <button 
            onClick={() => step === totalSteps ? onComplete() : setStep(step + 1)}
            className="px-10 py-5 bg-accent text-white rounded-3xl font-black shadow-xl shadow-accent/40 hover:bg-accent-light flex items-center gap-3 transition-all"
          >
            {step === totalSteps ? 'Finalize Context' : 'Continue'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <p className="mt-8 text-[10px] text-muted font-bold text-center uppercase tracking-widest">
        Accuracy is boosted by <span className="text-accent">40%</span> with full company context.
      </p>
    </motion.div>
  );
};

export default CompanyContextOnboarding;
