import { motion } from "motion/react";
import { 
  Search, FileText, Cpu, Layers, Workflow, Zap, 
  CheckCircle2, MessageSquare, Check 
} from "lucide-react";

const Hero = ({ onAction }) => (
  <section className="relative max-w-7xl mx-auto px-8 pt-40 pb-20 text-center overflow-hidden">
    {/* Neumorphic Decorative Background Bubbles */}
    <div className="absolute top-10 left-0 w-72 h-72 rounded-full shadow-inset opacity-60 animate-float"></div>
    <div className="absolute top-40 right-10 w-48 h-48 rounded-full shadow-extruded opacity-40 animate-float" style={{ animationDelay: '1s' }}></div>
    <div className="absolute bottom-20 left-1/4 w-80 h-80 rounded-full shadow-inset-deep opacity-30 animate-float" style={{ animationDelay: '2s' }}></div>
    <div className="absolute bottom-40 right-1/4 w-32 h-32 rounded-full shadow-extruded-sm opacity-50 animate-float" style={{ animationDelay: '0.5s' }}></div>
    <div className="absolute -top-10 left-1/2 w-96 h-96 rounded-full shadow-inset opacity-20 animate-float pointer-events-none" style={{ animationDelay: '3s' }}></div>

    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      className="inline-flex items-center gap-2 px-6 py-2 rounded-full nm-inset text-muted text-[10px] font-black tracking-widest uppercase mb-12 relative z-10"
    >
      <div className="w-2 h-2 rounded-full bg-accent"></div>
      Multi-Agent Recruitment System
    </motion.div>
    
    <motion.h1 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ delay: 0.1 }}
      className="text-5xl md:text-7xl font-black text-foreground mb-6 leading-[1.05] tracking-tighter relative z-10"
    >
      Intelligent Hiring built for<br/>
      <span className="text-accent">The Future of Recruitment</span>
    </motion.h1>
    
    <motion.p 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ delay: 0.2 }}
      className="max-w-2xl mx-auto text-base text-muted mb-12 leading-relaxed relative z-10"
    >
      Automate your talent pipeline with autonomous agents that source,<br/>
      screen, and schedule candidates with precision. Experience the tactile<br/>
      future of HR tech.
    </motion.p>
    
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ delay: 0.3 }}
      className="flex flex-col md:flex-row items-center justify-center gap-6 mb-24 relative z-10"
    >
      <button onClick={onAction} className="nm-button-primary rounded-full !px-8 !py-4 text-sm tracking-wide">
        Deploy Hiring Agent
      </button>
      <button onClick={onAction} className="nm-button rounded-full !px-8 !py-4 text-sm text-accent hover:text-accent-light bg-background/50 backdrop-blur-sm shadow-nm-card border border-white/40">
        View Interactive Demo
      </button>
    </motion.div>

    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ delay: 0.4, type: "spring", bounce: 0.2 }}
      className="relative max-w-5xl mx-auto nm-card p-4 rounded-[2.5rem] bg-background/80 backdrop-blur-xl border-4 border-white/50 z-20"
    >
      <div className="rounded-[2rem] bg-foreground w-full overflow-hidden flex flex-col shadow-inner">
        {/* Mock Top bar */}
        <div className="h-14 border-b border-white/10 flex items-center px-6 justify-between bg-foreground/90">
          <div className="flex items-center gap-3">
            <div className="text-white font-black tracking-widest text-sm">HireSync Command</div>
            <div className="w-px h-4 bg-white/20 mx-2"></div>
            <div className="flex items-center gap-2">
               <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
               <span className="text-white/60 text-xs font-bold uppercase tracking-wider">3 Agents Active</span>
            </div>
          </div>
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-slate-700"></div>
            <div className="w-3 h-3 rounded-full bg-slate-700"></div>
            <div className="w-3 h-3 rounded-full bg-slate-700"></div>
          </div>
        </div>
        {/* Mock Content */}
        <div className="flex flex-col md:flex-row min-h-[500px] bg-[#EEF2F6]">
          {/* Sidebar */}
          <div className="w-full md:w-64 bg-white border-r border-slate-200 p-6 flex flex-col gap-6">
            <div>
               <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Active Pipeline</div>
               <div className="space-y-2">
                 <div className="nm-inset p-3 rounded-xl border border-slate-100 flex justify-between items-center bg-[#F8FAFC]">
                   <span className="text-sm font-bold text-slate-700">Senior React Eng</span>
                   <span className="bg-accent/10 text-accent text-xs font-bold px-2 py-0.5 rounded-full">142</span>
                 </div>
                 <div className="p-3 rounded-xl flex justify-between items-center hover:bg-slate-50 cursor-pointer transition-colors">
                   <span className="text-sm font-bold text-slate-500">Product Designer</span>
                   <span className="bg-slate-100 text-slate-500 text-xs font-bold px-2 py-0.5 rounded-full">45</span>
                 </div>
               </div>
            </div>
            <div className="mt-auto aspect-square rounded-2xl bg-gradient-to-br from-accent/5 to-accent/20 border border-accent/10 flex flex-col items-center justify-center text-center p-4">
              <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center mb-3 text-accent">
                 <Zap className="w-6 h-6" />
              </div>
              <div className="text-xl font-black text-slate-800">84%</div>
              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Sourcing Efficiency</div>
            </div>
          </div>

          {/* Main Area */}
          <div className="flex-1 p-8 flex flex-col items-start text-left bg-gradient-to-br from-[#EEF2F6] to-[#FAFCFF]">
            <div className="flex items-center gap-3 mb-8 w-full justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center shadow-lg shadow-accent/20">
                  <Workflow className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-[#1E293B]">Candidate Orchestration</h3>
                  <div className="text-sm font-medium text-slate-500">Live feed from Sourcing Agent</div>
                </div>
              </div>
              <div className="bg-white rounded-full px-4 py-1.5 shadow-sm border border-slate-200 text-xs font-bold text-slate-600 flex items-center gap-2">
                <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                Validating Skills
              </div>
            </div>
            
            <div className="w-full grid grid-cols-1 xl:grid-cols-2 gap-4 mb-8">
              {[
                { name: 'Sarah Jenkins', role: 'UX Lead', match: '96%', step: 'Technical Screening', status: 'In Progress', color: 'text-blue-500', bg: 'bg-blue-100' },
                { name: 'David Chen', role: 'Frontend Dev', match: '92%', step: 'Initial Outreach', status: 'Scheduled', color: 'text-emerald-500', bg: 'bg-emerald-100' },
              ].map((candidate, i) => (
                <div key={i} className="bg-white rounded-[1.5rem] p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow cursor-pointer">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-black">
                        {candidate.name.charAt(0)}
                      </div>
                      <div>
                        <div className="text-sm font-black text-slate-800">{candidate.name}</div>
                        <div className="text-xs font-bold text-slate-400">{candidate.role}</div>
                      </div>
                    </div>
                    <div className="bg-emerald-50 text-emerald-600 font-bold text-[10px] px-2 py-1 rounded-lg border border-emerald-100 uppercase tracking-wider">
                      {candidate.match} Match
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between text-xs font-bold">
                       <span className="text-slate-500">Current Step</span>
                       <span className="text-slate-800">{candidate.step}</span>
                    </div>
                    <div className="flex justify-between text-xs font-bold items-center">
                       <span className="text-slate-500">Status</span>
                       <span className={`px-2 py-0.5 rounded-full ${candidate.bg} ${candidate.color}`}>{candidate.status}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="w-full bg-white rounded-[1.5rem] p-6 shadow-sm border border-slate-200 mt-auto">
              <div className="flex justify-between items-center mb-4">
                 <div className="text-sm font-black text-slate-800 uppercase tracking-widest">Agent Activity Log</div>
                 <button className="text-accent text-xs font-bold">View All</button>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-6 h-6 rounded-full bg-accent/10 flex items-center justify-center">
                    <Search className="w-3 h-3 text-accent" />
                  </div>
                  <span className="text-slate-600 font-medium"><strong className="text-slate-800">Sourcing Agent</strong> discovered 5 new profiles matching 'Senior React'</span>
                  <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest ml-auto">2m ago</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/10 flex items-center justify-center">
                    <MessageSquare className="w-3 h-3 text-emerald-500" />
                  </div>
                  <span className="text-slate-600 font-medium"><strong className="text-slate-800">Outreach Agent</strong> scheduled an interview with Sarah Jenkins</span>
                  <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest ml-auto">15m ago</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  </section>
);

export default Hero;
