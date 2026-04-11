import { motion } from "motion/react";
import { 
  ArrowRight, Zap, MessageSquare, FileText, Globe,
  Sparkles, CheckCircle2, ShieldAlert, Scale,
  BarChart3, History
} from "lucide-react";

const CandidateProfilePage = ({ candidate, onBack }) => (
  <motion.div 
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -20 }}
    className="pt-48 pb-20 max-w-7xl mx-auto px-8 bg-background min-h-screen"
  >
    <button 
      onClick={onBack}
      className="flex items-center gap-3 text-muted hover:text-foreground transition-all mb-10 group nm-button p-4 rounded-xl"
    >
      <ArrowRight className="w-5 h-5 rotate-180 group-hover:-translate-x-1 transition-transform" />
      <span className="text-xs font-black uppercase tracking-widest">Back to Dashboard</span>
    </button>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1 space-y-10 relative">
        <div className="nm-card rounded-[3rem] p-10 text-center relative overflow-hidden">
          <div className="relative inline-block mb-10">
            <div className="w-40 h-40 rounded-[2.5rem] nm-well p-1 flex items-center justify-center">
              <img 
                src={`https://picsum.photos/seed/${candidate.seed}/200/200`} 
                alt={candidate.name} 
                className="w-full h-full rounded-[2rem] object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute -bottom-4 -right-4 nm-card bg-accent text-white px-5 py-2 rounded-full font-black text-xs uppercase tracking-tighter">
              {candidate.match}% Match
            </div>
          </div>
          <h1 className="text-4xl font-black text-foreground mb-3 tracking-tight">{candidate.name}</h1>
          <p className="text-accent font-black text-xs mb-8 uppercase tracking-widest">{candidate.role}</p>
          
          <div className="flex justify-center gap-6 mb-10">
            {[MessageSquare, FileText, Globe].map((Icon, i) => (
              <button key={i} className="w-14 h-14 rounded-2xl nm-button flex items-center justify-center text-muted hover:text-accent transition-all">
                <Icon className="w-6 h-6" />
              </button>
            ))}
          </div>

          <div className="space-y-5 text-left pt-10 nm-inset rounded-[2rem] p-6">
            {[
              { icon: Zap, value: candidate.email },
              { icon: Zap, value: candidate.phone },
              { icon: Zap, value: candidate.location }
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-4">
                <item.icon className="w-4 h-4 text-accent-secondary" />
                <span className="text-xs text-muted font-bold truncate">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="nm-card rounded-[3rem] p-10">
          <h3 className="text-xs font-black text-foreground uppercase tracking-widest mb-8 flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-accent" />
            AI Insights
          </h3>
          <div className="space-y-10">
            <div>
              <p className="text-[10px] font-black text-accent uppercase tracking-widest mb-4">Key Strengths</p>
              <ul className="space-y-4">
                {candidate.aiInsights.strengths.map((s, i) => (
                  <li key={i} className="text-sm text-muted font-bold flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full nm-well flex items-center justify-center mt-0.5 flex-shrink-0">
                      <CheckCircle2 className="w-3 h-3 text-accent" />
                    </div>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[10px] font-black text-accent-secondary uppercase tracking-widest mb-4">Potential Gaps</p>
              <ul className="space-y-4">
                {candidate.aiInsights.gaps.map((g, i) => (
                  <li key={i} className="text-sm text-muted font-bold flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full nm-well flex items-center justify-center mt-0.5 flex-shrink-0">
                      <ShieldAlert className="w-3 h-3 text-accent-secondary" />
                    </div>
                    {g}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-2 space-y-10">
        <div className="nm-card rounded-[3rem] p-10">
          <h3 className="text-2xl font-black text-foreground mb-10 flex items-center gap-4">
            <BarChart3 className="w-6 h-6 text-accent" />
            Explainable Match Score
          </h3>
          <div className="p-8 nm-well rounded-[2rem] border border-accent/5 mb-10">
            <p className="text-base text-muted leading-relaxed font-black italic">
              "{candidate.aiInsights.matchExplanation}"
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {candidate.skills.map((skill, i) => (
              <div key={i}>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-black text-foreground uppercase tracking-widest">{skill.name}</span>
                  <span className="text-xs font-black text-accent">{skill.level}%</span>
                </div>
                <div className="h-4 nm-track rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${skill.level}%` }}
                    transition={{ delay: i * 0.1, duration: 1 }}
                    className="h-full bg-accent"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="nm-card rounded-[3rem] p-10">
          <h3 className="text-2xl font-black text-foreground mb-12 flex items-center gap-4">
            <History className="w-6 h-6 text-accent-secondary" />
            Experience Timeline
          </h3>
          <div className="space-y-16 relative before:absolute before:left-[19px] before:top-4 before:bottom-4 before:w-1 before:nm-track">
            {candidate.experience.map((exp, i) => (
              <div key={i} className="relative pl-16">
                <div className="absolute left-0 top-1 w-11 h-11 rounded-full nm-card flex items-center justify-center z-10">
                  <div className="w-4 h-4 rounded-full nm-well bg-accent"></div>
                </div>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                  <h4 className="text-2xl font-black text-foreground tracking-tight">{exp.role}</h4>
                  <span className="text-[10px] font-black text-accent-secondary uppercase tracking-widest px-5 py-2 nm-inset rounded-full">{exp.period}</span>
                </div>
                <p className="text-accent text-xs font-black mb-4 uppercase tracking-widest">{exp.company}</p>
                <p className="text-base text-muted leading-relaxed font-bold">{exp.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="nm-card rounded-[3rem] p-10 relative overflow-hidden">
          <h3 className="text-xs font-black text-foreground uppercase tracking-widest mb-10 flex items-center gap-3">
            <Scale className="w-5 h-5 text-accent-secondary" />
            Bias & Fairness Audit
          </h3>
          <div className="flex items-start gap-6 p-8 nm-well rounded-[2rem] border border-accent-secondary/5">
            <div className="w-12 h-12 rounded-xl nm-card flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="w-6 h-6 text-accent-secondary" />
            </div>
            <div>
              <p className="text-base text-muted leading-relaxed font-bold">
                {candidate.aiInsights.biasReport}
              </p>
              <button className="mt-6 text-xs font-black text-accent-secondary uppercase tracking-widest hover:underline">Download Full Audit Log</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </motion.div>
);

export default CandidateProfilePage;
