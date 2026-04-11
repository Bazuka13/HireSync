import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Cpu, 
  FileText, 
  Search, 
  Code, 
  Layers, 
  Terminal,
  Github,
  Gavel,
  Database,
  Workflow,
  ShieldAlert,
  Scale,
  CheckCircle2,
  Settings2,
  UserCheck,
  Sparkles,
  Kanban,
  Webhook,
  Eye,
  EyeOff,
  History,
  ClipboardList,
  Bell,
  Upload,
  TrendingUp,
  Clock,
  User,
  ArrowRight,
  ChevronRight,
  Zap,
  Globe,
  CreditCard,
  Infinity as InfinityIcon,
  Lock,
  Cpu as CpuIcon,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  BarChart3,
  PieChart,
  Activity,
  ArrowRightLeft,
  ChevronDown,
  Info,
  Check,
  RotateCcw,
  MousePointer2,
  AlertTriangle,
  LayoutGrid,
  List,
  Plus,
  X
} from "lucide-react";

const Navbar = ({ currentPage, setCurrentPage, onLogin, onSignUp }) => {
  if (currentPage === 'login' || currentPage === 'signup') return null;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center rounded-full mt-6 mx-auto max-w-5xl px-6 py-3 bg-background shadow-extruded">
      <div 
        className="text-2xl font-black text-foreground flex items-center gap-3 tracking-tight cursor-pointer"
        onClick={() => setCurrentPage('home')}
      >
        <div className="w-10 h-10 nm-card flex items-center justify-center rounded-xl">
          <Cpu className="text-accent w-6 h-6" />
        </div>
        HireSync
      </div>
      <nav className="hidden md:flex items-center gap-8">
        {[
          { name: "Features", id: "features" },
          { name: "How It Works", id: "how-it-works" },
          { name: "Dashboard", id: "dashboard" },
          { name: "API", id: "api" },
          { name: "Pricing", id: "pricing" }
        ].map((item) => (
          <button 
            key={item.id} 
            onClick={() => setCurrentPage(item.id)}
            className={`transition-all text-sm font-bold tracking-tight px-1 py-1 rounded-md ${
              (currentPage === item.id || (item.id === 'dashboard' && currentPage === 'candidate-profile'))
              ? "text-accent border-b-2 border-accent" 
              : "text-muted hover:text-foreground"
            }`}
          >
            {item.name}
          </button>
        ))}
      </nav>
      <div className="flex items-center gap-4">
        <button 
          onClick={onLogin}
          className="text-foreground text-sm font-bold hover:text-accent transition-colors"
        >
          Sign In
        </button>
        <button 
          onClick={onSignUp}
          className="nm-button-primary !px-5 !py-2 !text-sm"
        >
          Get Started →
        </button>
      </div>
    </header>
  );
};

const HomePage = ({ onAction }) => (
  <>
    <Hero onAction={onAction} />
    <FeaturesSummary />
    <TechEcosystem />
    <CTA />
  </>
);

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
      <button onClick={() => onAction?.()} className="nm-button-primary rounded-full !px-8 !py-4 text-sm tracking-wide">
        Deploy Hiring Agent
      </button>
      <button onClick={() => onAction?.()} className="nm-button rounded-full !px-8 !py-4 text-sm text-accent hover:text-accent-light bg-background/50 backdrop-blur-sm shadow-nm-card border border-white/40">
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



const FeaturesSummary = () => {
  const features = [
    {
      title: "Autonomous Sourcing",
      desc: "Agent scours professional networks to identify passive talent matching your exact technical requirements.",
      icon: Search
    },
    {
      title: "Skill Verification",
      desc: "Automated technical assessments that adapt in real-time based on candidate responses.",
      icon: FileText
    },
    {
      title: "Seamless Sync",
      desc: "Coordinated interviews across multiple time zones automatically. Without back-and-forth emails.",
      icon: Search
    },
    {
      title: "Bias Mitigation",
      desc: "Anonymized screening protocols ensure a fair and diverse hiring process for every role.",
      icon: Gavel
    },
    {
      title: "Velocity Insights",
      desc: "Real-time tracking of time to hire and cost-per-candidate across all departments.",
      icon: TrendingUp
    },
    {
      title: "Deep Integration",
      desc: "Connects instantly with your existing stack: Slack, Jira, Notion, and Greenhouse.",
      icon: Webhook
    }
  ];

  return (
    <section className="max-w-7xl mx-auto px-8 py-32 bg-background overflow-hidden">
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        className="text-center mb-20"
      >
        <h2 className="text-3xl md:text-4xl font-black text-foreground mb-4">
          Precision Engineered Features
        </h2>
        <p className="text-muted text-sm font-medium max-w-2xl mx-auto">
          Our multi-agent system handles the heavy lifting so your team can focus on the human side of hiring.
        </p>
      </motion.div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {features.map((f, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ y: -4, scale: 1.02 }}
            className="nm-card p-10 flex flex-col h-full group bg-[#FAFCFF] transition-all"
          >
            <div className="w-12 h-12 rounded-xl nm-well flex items-center justify-center mb-8 border border-white/50 bg-[#F0F5FA]">
              <f.icon className="text-accent w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-foreground mb-3">{f.title}</h3>
            <p className="text-muted text-xs leading-relaxed font-medium">
              {f.desc}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

const TechEcosystem = () => (
  <section className="py-32 bg-background overflow-hidden">
    <div className="max-w-7xl mx-auto px-8 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="text-3xl md:text-4xl font-black text-foreground mb-6">
          The Neural Core of <br />Modern Hiring
        </h2>
        <p className="text-muted text-sm font-medium mb-10 max-w-md">
          Our proprietary architecture uses a concentric intelligence model. At the center is your data, protected by layers of specialized agents working in perfect harmony.
        </p>
        
        <div className="space-y-4">
          {[
            "Secure Zero-Knowledge Proof encryption",
            "Composite AI conversational interfaces",
            "Global compliance engine for EU & APAC"
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-accent flex items-center justify-center">
                <Check className="w-3 h-3 text-white" />
              </div>
              <span className="text-sm font-bold text-foreground">{item}</span>
            </div>
          ))}
        </div>
      </motion.div>
      
      <motion.div 
        initial={{ opacity: 0, x: 30 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.5 }}
        className="relative flex justify-center items-center h-[500px]"
      >
        <div className="absolute w-[450px] h-[450px] rounded-[3rem] border border-slate-100 bg-white shadow-sm flex items-center justify-center">
          <motion.div 
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="absolute top-10 right-16 nm-card px-4 py-2 rounded-full flex items-center gap-2 bg-white text-xs font-bold text-slate-700 shadow-sm"
          >
            <Layers className="w-3 h-3 text-accent" /> Agent 12
          </motion.div>
          
          <div className="w-[320px] h-[320px] rounded-[2.5rem] border border-slate-100 shadow-lg flex items-center justify-center bg-white relative">
            <motion.div 
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
              className="absolute -bottom-4 left-6 nm-card px-4 py-2 rounded-full flex items-center gap-2 bg-white text-xs font-bold text-slate-700 shadow-sm z-10"
            >
               <Layers className="w-3 h-3 text-accent" /> Flow Node Seq
            </motion.div>

            <div className="w-[140px] h-[140px] rounded-[2rem] nm-inset border-2 border-slate-50 bg-[#FAFCFF] flex items-center justify-center shadow-inner">
              <div className="w-24 h-24 rounded-full bg-accent/10 flex items-center justify-center shadow-[0_0_20px_rgba(92,77,255,0.2)]">
                <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center shadow-md">
                  <Cpu className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  </section>
);

const CTA = () => (
  <section className="py-24 bg-background overflow-hidden">
    <div className="max-w-5xl mx-auto px-8">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.5 }}
        className="nm-card rounded-[3rem] p-16 text-center border-2 border-white/50 bg-[#FAFCFF] relative"
      >
        {/* CTA decorative bubbles */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full blur-2xl"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent-secondary/5 rounded-full blur-3xl"></div>

        <h2 className="text-4xl md:text-5xl font-black text-foreground mb-6 relative z-10">
          Ready to evolve your workforce?
        </h2>
        <p className="text-muted text-sm font-medium mb-12 max-w-xl mx-auto relative z-10">
          Join 500+ forward-thinking organizations using HireSync to build the teams of tomorrow, today.
        </p>
        <div className="flex flex-col md:flex-row justify-center items-center gap-6 relative z-10">
          <button className="nm-button-primary rounded-full !px-8 !py-4 text-sm font-bold w-full md:w-auto">
            Start Your Free Trial
          </button>
          <button className="nm-button rounded-full !px-8 !py-4 text-sm font-bold text-foreground w-full md:w-auto">
            Talk to a Specialist
          </button>
        </div>
      </motion.div>
    </div>
  </section>
);

const DashboardPage = ({ onSelectCandidate, context, onUpdateContext }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showNewJobModal, setShowNewJobModal] = useState(false);
  const [showContextModal, setShowContextModal] = useState(false);

  const candidates = [
    { 
      id: "C-1",
      name: "Sarah Jenkins", 
      role: "UX Lead", 
      match: 96, 
      seed: "sarah",
      email: "sarah.j@example.com",
      phone: "+1 (555) 123-4567",
      location: "San Francisco, CA",
      experience: [
        { company: "DesignFlow", role: "Senior Product Designer", period: "2021 - Present", desc: "Led the redesign of the core SaaS platform, increasing user retention by 25%." },
        { company: "CreativePulse", role: "UX Designer", period: "2018 - 2021", desc: "Developed design systems and conducted extensive user research for mobile applications." }
      ],
      skills: [
        { name: "Figma", level: 95 },
        { name: "React", level: 80 },
        { name: "User Research", level: 90 },
        { name: "Design Systems", level: 95 }
      ],
      aiInsights: {
        strengths: ["Exceptional design system architecture", "Strong user-centric approach", "Proven leadership in high-growth environments"],
        gaps: ["Limited experience with backend technologies", "Could improve data-driven design metrics"],
        biasReport: "No significant bias detected. Evaluation focused strictly on skill proficiency and historical performance.",
        matchExplanation: "Sarah's deep expertise in design systems and her leadership at DesignFlow perfectly align with the Senior Product Designer role requirements."
      }
    },
    { 
      id: "C-2",
      name: "Marcus Thorne", 
      role: "DevOps Engineer", 
      match: 94, 
      seed: "marcus",
      email: "m.thorne@example.com",
      phone: "+1 (555) 987-6543",
      location: "Austin, TX",
      experience: [
        { company: "CloudScale", role: "DevOps Lead", period: "2020 - Present", desc: "Managed multi-cloud infrastructure and automated CI/CD pipelines for 50+ microservices." },
        { company: "TechOps", role: "Systems Engineer", period: "2017 - 2020", desc: "Optimized server performance and implemented robust monitoring solutions." }
      ],
      skills: [
        { name: "Kubernetes", level: 95 },
        { name: "AWS", level: 90 },
        { name: "Terraform", level: 92 },
        { name: "Docker", level: 95 }
      ],
      aiInsights: {
        strengths: ["Advanced Kubernetes orchestration", "Expertise in infrastructure as code", "Strong problem-solving skills"],
        gaps: ["Limited experience with Azure", "Could improve documentation practices"],
        biasReport: "Evaluation is balanced. Skills-to-role mapping is highly consistent across historical data points.",
        matchExplanation: "Marcus's extensive experience with Kubernetes and CI/CD automation makes him an ideal candidate for the DevOps role."
      }
    },
    { 
      id: "C-3",
      name: "Elena Rodriguez", 
      role: "Data Scientist", 
      match: 91, 
      seed: "elena",
      email: "elena.r@example.com",
      phone: "+1 (555) 456-7890",
      location: "New York, NY",
      experience: [
        { company: "DataMind", role: "Senior Data Scientist", period: "2019 - Present", desc: "Developed predictive models for customer churn and optimized marketing spend using ML." },
        { company: "InsightCorp", role: "Data Analyst", period: "2016 - 2019", desc: "Analyzed large datasets to identify market trends and provide actionable business insights." }
      ],
      skills: [
        { name: "Python", level: 95 },
        { name: "TensorFlow", level: 88 },
        { name: "SQL", level: 92 },
        { name: "Statistics", level: 90 }
      ],
      aiInsights: {
        strengths: ["Strong statistical foundation", "Expertise in predictive modeling", "Proficient in Python and SQL"],
        gaps: ["Limited experience with real-time data processing", "Could improve presentation skills for non-technical audiences"],
        biasReport: "Fairness audit complete. No demographic skew detected in the semantic matching process.",
        matchExplanation: "Elena's background in predictive modeling and her strong analytical skills align well with the Data Scientist role's requirements."
      }
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-40 pb-20 max-w-7xl mx-auto px-8 relative bg-background min-h-screen"
    >
      {/* Plan Usage Bar - High Visibility */}
      <div className="mb-12 nm-card p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 nm-well flex items-center justify-center rounded-xl">
            <Zap className="text-accent w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-muted">Plan Usage</p>
            <p className="text-sm font-bold text-foreground">7.8k / 10k Credits Used</p>
          </div>
        </div>
        <div className="flex-grow max-w-md w-full nm-track h-3">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: "78%" }}
            className="h-full bg-gradient-to-r from-accent to-accent-secondary"
          />
        </div>
        <button className="text-sm font-bold text-accent hover:text-accent-light focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-background rounded-md px-2">Upgrade Plan</button>
      </div>

      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-16 gap-8">
        <div>
          <h1 className="text-4xl font-black text-foreground mb-3 tracking-tight">Employer Dashboard</h1>
          <div className="flex items-center gap-4">
            <p className="text-muted text-base">Welcome back, Alex. Here's your talent intelligence overview.</p>
            <button 
              onClick={() => setShowContextModal(true)}
              className="flex items-center gap-2 px-3 py-1 nm-inset rounded-full text-[10px] font-black text-accent uppercase tracking-tighter hover:shadow-inset-deep transition-all"
            >
              <Zap className="w-3 h-3" /> Context Active
            </button>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button className="flex items-center gap-2 px-5 py-2.5 nm-button text-sm text-foreground">
            <BarChart3 className="w-4 h-4 text-accent-secondary" />
            Reports
          </button>
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted w-4 h-4 group-focus-within:text-accent transition-colors" />
            <input 
              type="text" 
              placeholder="Search talent..." 
              className="bg-background nm-inset rounded-full py-3 pl-12 pr-6 text-sm focus:outline-none focus:shadow-inset-deep w-48 lg:w-72 transition-all placeholder:text-muted/50"
            />
          </div>
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className={`w-12 h-12 flex items-center justify-center nm-button rounded-full ${showNotifications ? "shadow-inset text-accent" : "text-muted hover:text-foreground"}`}
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-3 h-3 bg-accent-secondary rounded-full border-2 border-background shadow-[0_0_10px_rgba(56,178,172,0.5)]"></span>
            </button>
            
            <AnimatePresence>
              {showNotifications && (
                <motion.div 
                  initial={{ opacity: 0, y: 15, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 15, scale: 0.95 }}
                  className="absolute right-0 mt-6 w-96 nm-card p-6 shadow-extruded-hover z-50 overflow-hidden"
                >
                  <div className="flex items-center justify-between mb-6 pb-2 nm-track !rounded-none !bg-transparent border-b border-muted/5">
                    <h4 className="text-sm font-bold text-foreground">Recent Alerts</h4>
                    <button className="text-[10px] text-accent font-bold uppercase hover:text-accent-light transition-colors">Clear All</button>
                  </div>
                  <div className="space-y-4">
                    {[
                      { title: "High Match Found", desc: "Elena Rodriguez matches 91% for AI Engineer", time: "2m ago", icon: Sparkles, color: "text-accent" },
                      { title: "Bias Report Ready", desc: "Weekly diversity audit is now available", time: "1h ago", icon: Gavel, color: "text-accent-secondary" },
                      { title: "Parsing Complete", desc: "50 resumes processed from LinkedIn Ingest", time: "3h ago", icon: CheckCircle2, color: "text-accent" }
                    ].map((n, i) => (
                      <div key={i} className="flex gap-4 p-3 nm-inset hover:shadow-inset-deep rounded-xl transition-all cursor-pointer group">
                        <div className={`w-10 h-10 rounded-lg nm-well flex items-center justify-center flex-shrink-0 ${n.color}`}>
                          <n.icon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-foreground group-hover:text-accent transition-colors">{n.title}</p>
                          <p className="text-[10px] text-muted leading-tight mt-1">{n.desc}</p>
                          <p className="text-[9px] text-muted/50 mt-2 font-medium">{n.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <button onClick={() => setShowUploadModal(true)} className="nm-button-primary flex items-center gap-2 group">
            <Upload className="w-4 h-4 transition-transform group-hover:-translate-y-0.5" />
            Upload
          </button>
        </div>
      </div>

    {/* Stats Grid */}
    <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
      {[
        { label: "Total Resumes Parsed", value: "1,247", trend: "+12%", icon: FileText, color: "text-accent" },
        { label: "Active Job Postings", value: "8", trend: "Live", icon: Kanban, color: "text-accent-secondary" },
        { label: "Avg Match Score", value: "78%", trend: "System", icon: Sparkles, color: "text-accent" },
        { label: "Shortlisted", value: "23", trend: "Today", icon: UserCheck, color: "text-accent-secondary" }
      ].map((stat, i) => (
        <div key={i} className="nm-card p-8 relative overflow-hidden group hover:nm-well transition-all">
          <div className="flex items-center justify-between mb-6">
            <div className={`w-12 h-12 rounded-xl nm-well flex items-center justify-center ${stat.color} group-hover:nm-card transition-all`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <span className={`px-2 py-1 nm-inset text-[10px] font-bold ${stat.color} flex items-center gap-1`}>
              {stat.trend === "+12%" && <TrendingUp className="w-3 h-3" />}
              {stat.trend}
            </span>
          </div>
          <h3 className="text-muted text-[10px] font-black uppercase tracking-widest mb-2">{stat.label}</h3>
          <p className="text-4xl font-black text-foreground">{stat.value}</p>
        </div>
      ))}
    </section>

    {/* Company Context Summary Card - New */}
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="nm-card p-10 mb-16 relative overflow-hidden group border-2 border-white/50"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full blur-3xl -mr-32 -mt-32"></div>
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 relative z-10">
        <div className="flex-grow max-w-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 nm-well flex items-center justify-center rounded-xl">
              <Sparkles className="w-5 h-5 text-accent" />
            </div>
            <h2 className="text-xl font-black text-foreground uppercase tracking-tight">Active Strategic Context</h2>
          </div>
          <p className="text-sm text-muted font-medium mb-8 leading-relaxed italic">
            "{context.mission || "Establish your company mission to help agents optimize your talent pipeline."}"
          </p>
          <div className="flex flex-wrap gap-4">
            <div className="nm-inset px-4 py-2 rounded-xl flex items-center gap-3">
              <span className="text-[10px] font-black text-muted uppercase tracking-widest">Stack:</span>
              <div className="flex gap-2">
                {context.techStack && context.techStack.length > 0 ? (
                  <>
                    {context.techStack.slice(0, 3).map(tech => (
                      <span key={tech} className="text-xs font-bold text-foreground">{tech}</span>
                    ))}
                    {context.techStack.length > 3 && <span className="text-xs font-bold text-accent">+{context.techStack.length - 3}</span>}
                  </>
                ) : (
                  <span className="text-xs font-bold text-muted/50 italic">Not set</span>
                )}
              </div>
            </div>
            <div className="nm-inset px-4 py-2 rounded-xl flex items-center gap-3">
              <span className="text-[10px] font-black text-muted uppercase tracking-widest">Priority:</span>
              <span className="text-xs font-bold text-accent-secondary uppercase">{context.hiringPriority}</span>
            </div>
          </div>
        </div>
        <button 
          onClick={() => setShowContextModal(true)}
          className="nm-button-primary !px-8 !py-4 text-xs font-black uppercase tracking-widest rounded-2xl flex items-center gap-2 flex-shrink-0"
        >
          Refine Intelligence <Settings2 className="w-4 h-4" />
        </button>
      </div>
    </motion.div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-20">
        {/* Recent Job Postings */}
        <div className="lg:col-span-2 nm-card p-10">
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-2xl font-black text-foreground flex items-center gap-3">
              Recent Job Postings
              <span className="px-3 py-1 nm-inset text-accent-secondary rounded text-[10px] font-black uppercase tracking-tighter">Live View</span>
            </h2>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setShowNewJobModal(true)}
                className="nm-button-primary !px-4 !py-2 text-xs flex items-center gap-2"
              >
                <Plus className="w-3 h-3" /> Create Job
              </button>
              <button className="text-accent text-sm font-bold hover:text-accent-light transition-colors">View All</button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-muted text-[10px] font-black uppercase tracking-widest border-b border-muted/5">
                  <th className="pb-6">Role</th>
                  <th className="pb-6">Dept</th>
                  <th className="pb-6">Applicants</th>
                  <th className="pb-6">Top Match</th>
                  <th className="pb-6">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-muted/5">
                {[
                  { role: "Senior Product Designer", id: "HS-9021", dept: "Design", apps: 142, match: 92, status: "Active", color: "text-accent" },
                  { role: "AI/ML Engineer", id: "HS-4432", dept: "Engineering", apps: 56, match: 88, status: "Draft", color: "text-accent-secondary" },
                  { role: "Cloud Architect", id: "HS-2210", dept: "Infrastructure", apps: 89, match: 81, status: "Closed", color: "text-accent" }
                ].map((job, i) => (
                  <tr key={i} className="group hover:bg-background transition-colors cursor-pointer">
                    <td className="py-6">
                      <p className="text-base font-bold text-foreground group-hover:text-accent transition-colors">{job.role}</p>
                      <p className="text-[10px] text-muted font-medium mt-1">ID: {job.id}</p>
                    </td>
                    <td className="py-6 text-sm font-medium text-muted">{job.dept}</td>
                    <td className="py-6 text-sm font-bold text-foreground">{job.apps}</td>
                    <td className="py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-20 h-2 nm-track">
                          <div className={`h-full ${job.color === 'text-accent' ? 'bg-accent' : 'bg-accent-secondary'}`} style={{ width: `${job.match}%` }}></div>
                        </div>
                        <span className={`text-xs font-black ${job.color}`}>{job.match}%</span>
                      </div>
                    </td>
                    <td className="py-6">
                      <span className={`px-4 py-1.5 nm-inset text-[10px] font-black uppercase tracking-tighter ${
                        job.status === 'Active' ? 'text-accent' : 
                        job.status === 'Draft' ? 'text-muted' : 
                        'text-red-500'
                      }`}>
                        {job.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Resume Sources Widget - New */}
          <div className="mt-16 pt-10 border-t border-muted/10">
            <h3 className="text-base font-bold text-foreground mb-8 flex items-center gap-3">
              <div className="w-10 h-10 nm-well flex items-center justify-center rounded-xl">
                <PieChart className="w-5 h-5 text-accent" />
              </div>
              Resume Sources Breakdown
            </h3>
            <div className="flex flex-wrap gap-12">
              {[
                { label: "LinkedIn", value: "45%", color: "bg-accent" },
                { label: "Direct", value: "30%", color: "bg-accent-secondary" },
                { label: "Email", value: "25%", color: "bg-muted" }
              ].map((source, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className={`w-4 h-4 rounded-full nm-well ${source.color} border-2 border-background`}></div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted">{source.label}</p>
                    <p className="text-base font-black text-foreground">{source.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Candidates */}
        <div className="nm-card p-10">
          <h2 className="text-2xl font-black text-foreground mb-10">Top Candidates</h2>
          <div className="space-y-8">
            {candidates.map((cand, i) => (
              <div 
                key={i} 
                className="flex items-center justify-between group cursor-pointer p-4 nm-inset hover:shadow-inset-deep transition-all rounded-2xl"
                onClick={() => onSelectCandidate(cand)}
              >
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <img 
                      src={`https://picsum.photos/seed/${cand.seed}/100/100`} 
                      alt={cand.name} 
                      className="w-12 h-12 rounded-xl object-cover border-2 border-background nm-card"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute -top-2 -right-2 w-6 h-6 nm-card bg-accent rounded-full border-2 border-background flex items-center justify-center">
                      <span className="text-[8px] font-black text-white">AI</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-black text-foreground group-hover:text-accent transition-colors">{cand.name}</p>
                    <p className="text-[9px] text-muted font-bold uppercase tracking-widest mt-1">{cand.role} • {cand.match}% Match</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    className="w-8 h-8 flex items-center justify-center nm-button !p-0 rounded-lg text-muted hover:text-accent transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ThumbsUp className="w-4 h-4" />
                  </button>
                  <button 
                    className="w-8 h-8 flex items-center justify-center nm-button !p-0 rounded-lg text-muted hover:text-red-500 transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ThumbsDown className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-12 py-4 nm-button text-xs font-black uppercase tracking-widest text-muted hover:text-accent flex items-center justify-center gap-3">
            Discover More Talent
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>

    {/* Bottom Section: Agent Activity */}
    {/* Bottom Section: Agent Activity */}
    <section className="nm-card p-10 relative overflow-hidden">
      <div className="flex items-center justify-between mb-10">
        <h2 className="text-2xl font-black text-foreground flex items-center gap-4">
          <div className="w-10 h-10 nm-well flex items-center justify-center rounded-xl">
            <Zap className="text-accent-secondary w-6 h-6" />
          </div>
          Agent Activity Log
        </h2>
        <div className="flex items-center gap-3 px-4 py-2 nm-inset">
          <span className="w-2.5 h-2.5 bg-accent rounded-full animate-pulse shadow-[0_0_10px_rgba(108,99,255,0.5)]"></span>
          <span className="text-[10px] text-muted font-black uppercase tracking-widest">Auto-sync active</span>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="text-muted text-[10px] font-black uppercase tracking-widest border-b border-muted/5">
              <th className="pb-6">Timestamp</th>
              <th className="pb-6">Agent ID</th>
              <th className="pb-6">Resume Source</th>
              <th className="pb-6">Processing Status</th>
              <th className="pb-6">Latency</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-muted/5">
            {[
              { time: "14:22:05", id: "Parser_v4.2", source: "LinkedIn_Ingest_882.pdf", status: "Completed", latency: "1.2s", color: "text-accent" },
              { time: "14:21:58", id: "Scorer_Beta", source: "Manual_Upload_JD.docx", status: "Processing", latency: "--", color: "text-accent-secondary" }
            ].map((log, i) => (
              <tr key={i} className="group hover:bg-background transition-colors">
                <td className="py-6 text-xs font-mono text-muted">{log.time}</td>
                <td className="py-6">
                  <div className="flex items-center gap-3">
                    <div className={`w-2.5 h-2.5 rounded-full nm-well ${log.status === 'Completed' ? 'bg-accent' : 'bg-accent-secondary'}`}></div>
                    <span className="text-sm font-bold text-foreground">{log.id}</span>
                  </div>
                </td>
                <td className="py-6 text-sm text-muted">{log.source}</td>
                <td className="py-6">
                  <div className={`flex items-center gap-2 ${log.color} text-[10px] font-black uppercase tracking-tighter`}>
                    {log.status === 'Completed' ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4 animate-spin" />}
                    {log.status}
                  </div>
                </td>
                <td className="py-6 text-sm font-bold text-foreground">{log.latency}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>

    {/* Modals */}
    <AnimatePresence>
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md nm-card p-10 relative"
          >
            <button onClick={() => setShowUploadModal(false)} className="absolute top-6 right-6 md:w-10 md:h-10 flex items-center justify-center nm-button !p-0 rounded-xl text-muted hover:text-foreground">
               <X className="w-5 h-5" />
            </button>
            <h3 className="font-black text-foreground text-sm uppercase tracking-widest mb-8">Quick Upload</h3>
            <div className="nm-well rounded-2xl p-10 flex flex-col items-center justify-center gap-4 hover:shadow-inset-deep transition-all cursor-pointer group mb-8 border-2 border-dashed border-muted/20 hover:border-accent/50">
              <Upload className="w-12 h-12 text-muted group-hover:text-accent transition-all duration-500 group-hover:-translate-y-1" />
              <div className="text-center">
                <p className="text-sm font-bold text-foreground">Drag & drop resumes</p>
                <p className="text-[10px] text-muted font-medium mt-1">PDF, DOCX, TXT (Max 50MB)</p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                <div className="w-2.5 h-2.5 rounded-full nm-well bg-accent shadow-[0_0_10px_rgba(108,99,255,0.4)]"></div>
                <div className="w-2.5 h-2.5 rounded-full nm-well bg-background"></div>
                <div className="w-2.5 h-2.5 rounded-full nm-well bg-background"></div>
              </div>
              <button 
                onClick={() => setShowUploadModal(false)}
                className="nm-button-primary !px-6 !py-3 !text-[11px] uppercase tracking-widest font-black"
              >
                Parse Now
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {showNewJobModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-lg nm-card p-10 relative"
          >
            <button onClick={() => setShowNewJobModal(false)} className="absolute top-6 right-6 md:w-10 md:h-10 flex items-center justify-center nm-button !p-0 rounded-xl text-muted hover:text-foreground">
               <X className="w-5 h-5" />
            </button>
            <h3 className="font-black text-foreground text-sm uppercase tracking-widest mb-8">Create New Job Profile</h3>
            
            <div className="space-y-6 mb-8">
              <div>
                <label className="text-[10px] font-black text-muted uppercase tracking-widest mb-2 block">Job Title</label>
                <input type="text" placeholder="e.g. Senior Frontend Engineer" className="w-full nm-inset bg-background px-4 py-3 rounded-xl text-sm font-bold text-foreground focus:outline-none focus:shadow-inset-deep transition-all" />
              </div>
              <div>
                <label className="text-[10px] font-black text-muted uppercase tracking-widest mb-2 block">Department</label>
                <input type="text" placeholder="e.g. Engineering" className="w-full nm-inset bg-background px-4 py-3 rounded-xl text-sm font-bold text-foreground focus:outline-none focus:shadow-inset-deep transition-all" />
              </div>
              <div>
                <label className="text-[10px] font-black text-muted uppercase tracking-widest mb-2 block">Required Skills</label>
                <input type="text" placeholder="e.g. React, TypeScript, System Design" className="w-full nm-inset bg-background px-4 py-3 rounded-xl text-sm font-bold text-foreground focus:outline-none focus:shadow-inset-deep transition-all" />
              </div>
            </div>

            <div className="flex items-center justify-end gap-4 border-t border-muted/10 pt-6">
              <button 
                onClick={() => setShowNewJobModal(false)}
                className="nm-button !px-6 !py-3 !text-[11px] uppercase tracking-widest font-black text-muted"
              >
                Cancel
              </button>
              <button 
                onClick={() => setShowNewJobModal(false)}
                className="nm-button-primary !px-6 !py-3 !text-[11px] uppercase tracking-widest font-black flex items-center gap-2"
              >
                <Workflow className="w-4 h-4" /> Initialize Agents
              </button>
            </div>
          </motion.div>
        </div>
      )}
      {showContextModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-2xl nm-card p-12 relative overflow-y-auto max-h-[90vh]"
          >
            <button onClick={() => setShowContextModal(false)} className="absolute top-6 right-6 md:w-10 md:h-10 flex items-center justify-center nm-button !p-0 rounded-xl text-muted hover:text-foreground">
               <X className="w-5 h-5" />
            </button>
            
            <div className="mb-10">
               <h3 className="text-2xl font-black text-foreground mb-2 flex items-center gap-3">
                 <div className="w-8 h-8 nm-well flex items-center justify-center rounded-lg">
                   <Settings2 className="text-accent w-4 h-4" />
                 </div>
                 Strategic Context Settings
               </h3>
               <p className="text-sm text-muted">Update your organizational DNA to tune candidate matching.</p>
            </div>

            <div className="space-y-10">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Company Mission</label>
                <textarea 
                  value={context.mission}
                  onChange={(e) => onUpdateContext({ ...context, mission: e.target.value })}
                  placeholder="Redefine your mission..."
                  className="w-full nm-inset-deep bg-background rounded-2xl px-5 py-4 text-sm font-bold text-foreground focus:outline-none transition-all resize-none h-32"
                />
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Tech Stack DNA</label>
                <div className="flex flex-wrap gap-3">
                  {['React', 'Next.js', 'Python', 'Node.js', 'Rust', 'Go', 'AWS', 'TensorFlow'].map(tech => (
                    <button 
                      key={tech}
                      onClick={() => {
                        const newStack = context.techStack.includes(tech)
                          ? context.techStack.filter(t => t !== tech)
                          : [...context.techStack, tech];
                        onUpdateContext({ ...context, techStack: newStack });
                      }}
                      className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                        context.techStack.includes(tech) 
                        ? 'bg-accent/10 border border-accent/20 text-accent' 
                        : 'nm-well text-muted'
                      }`}
                    >
                      {tech}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 {[
                   { label: "Quality", val: "quality" },
                   { label: "Velocity", val: "speed" },
                   { label: "Growth", val: "growth" }
                 ].map(item => (
                   <button 
                     key={item.val}
                     onClick={() => onUpdateContext({ ...context, hiringPriority: item.val })}
                     className={`flex flex-col items-center gap-1 p-4 rounded-xl transition-all ${
                       context.hiringPriority === item.val 
                       ? 'nm-inset-deep border border-accent/20' 
                       : 'nm-button'
                     }`}
                   >
                     <span className={`text-[10px] font-black uppercase transition-colors ${context.hiringPriority === item.val ? 'text-accent' : 'text-muted'}`}>{item.label}</span>
                   </button>
                 ))}
              </div>
            </div>

            <div className="mt-12 pt-8 border-t border-muted/5 flex justify-end">
              <button 
                onClick={() => setShowContextModal(false)}
                className="nm-button-primary !px-10 !py-4 text-[10px] font-black uppercase tracking-widest rounded-xl"
              >
                Save Changes
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  </motion.div>
  );
};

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

const APIPage = AgentConfigurationPage;

const PricingPage = () => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="pt-40 pb-20 max-w-7xl mx-auto px-8 bg-background min-h-screen"
  >
    <section className="text-center mb-32 relative">
      <div className="inline-block px-6 py-2 mb-8 nm-inset text-accent-secondary text-[10px] font-black tracking-widest uppercase">
        Pricing Plans
      </div>
      <h1 className="text-7xl md:text-8xl font-black text-foreground tracking-tight mb-8">
        Scalable <span className="text-accent">Intelligence</span>
      </h1>
      <p className="text-xl text-muted max-w-2xl mx-auto leading-relaxed font-medium">
        Choose the plan that fits your recruitment scale. From agile startups to global enterprises.
      </p>
    </section>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-40">
      {[
        {
          name: "Starter",
          price: "$49",
          period: "/mo",
          desc: "Perfect for small teams and startups.",
          features: ["100 Resumes / mo", "Basic Parsing", "Email Support", "Standard API Access"],
          icon: Zap,
          color: "text-muted"
        },
        {
          name: "Professional",
          price: "$199",
          period: "/mo",
          desc: "Advanced intelligence for growing teams.",
          features: ["1,000 Resumes / mo", "Full Agent Orchestration", "Priority Support", "Custom Webhooks", "Bias Detection"],
          icon: Sparkles,
          color: "text-accent",
          popular: true
        },
        {
          name: "Enterprise",
          price: "Custom",
          period: "",
          desc: "Unlimited power for global organizations.",
          features: ["Unlimited Resumes", "Custom Taxonomy Training", "Dedicated Account Manager", "SLA Guarantees", "On-premise Options"],
          icon: InfinityIcon,
          color: "text-accent-secondary"
        }
      ].map((plan, i) => (
        <div 
          key={i} 
          className={`nm-card p-12 flex flex-col relative transition-all duration-500 scale-100 hover:scale-105 ${plan.popular ? "nm-card shadow-extruded-hover z-10" : ""}`}
        >
          {plan.popular && (
            <div className="absolute -top-5 left-1/2 -translate-x-1/2 px-6 py-2 bg-accent shadow-lg text-white text-[10px] font-black uppercase tracking-widest rounded-full z-20">
              Most Popular
            </div>
          )}
          <div className={`w-16 h-16 rounded-2xl nm-well flex items-center justify-center mb-10 ${plan.color}`}>
            <plan.icon className="w-8 h-8" />
          </div>
          <h3 className="text-3xl font-black text-foreground mb-3">{plan.name}</h3>
          <p className="text-sm text-muted mb-10 font-medium leading-relaxed">{plan.desc}</p>
          <div className="mb-10">
            <span className="text-6xl font-black text-foreground tracking-tighter">{plan.price}</span>
            <span className="text-muted font-black uppercase tracking-widest text-[10px] ml-2">{plan.period}</span>
          </div>
          <ul className="space-y-5 mb-12 flex-grow">
            {plan.features.map((feat, j) => (
              <li key={j} className="flex items-center gap-4 text-sm text-muted font-bold">
                <div className="w-5 h-5 rounded-full nm-well flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="text-accent w-3 h-3" />
                </div>
                {feat}
              </li>
            ))}
          </ul>
          <button className={`w-full py-5 font-black uppercase tracking-widest text-xs transition-all ${
            plan.popular 
            ? "nm-button-primary bg-accent" 
            : "nm-button text-muted hover:text-foreground"
          }`}>
            Get Started
          </button>
        </div>
      ))}
    </div>

    <section className="max-w-4xl mx-auto text-center p-16 nm-well rounded-[3rem]">
      <h2 className="text-3xl font-black text-foreground mb-6">Need a custom solution?</h2>
      <p className="text-muted text-lg mb-12 font-medium">We offer tailored packages for high-volume users and specific industry requirements.</p>
      <button className="flex items-center gap-3 mx-auto nm-button px-10 py-4 text-accent font-black uppercase tracking-widest text-xs">
        <MessageSquare className="w-5 h-5" />
        Contact Sales Team
      </button>
    </section>
  </motion.div>
);

const HowItWorksPage = () => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="pt-48 pb-20 max-w-7xl mx-auto px-8 bg-background min-h-screen"
  >
    <section className="text-center mb-32 relative">
      <h1 className="text-5xl md:text-6xl font-black text-foreground tracking-tight mb-8">
        Engineering <span className="text-accent">Precision</span> In Recruitment
      </h1>
      <p className="text-xl text-muted max-w-2xl mx-auto leading-relaxed font-medium">
        Our architecture handles complexity so you don't have to. Here is how data moves through our system.
      </p>
    </section>

    <div className="relative max-w-4xl mx-auto mb-40">
      {/* Vertical Line */}
      <div className="absolute left-[28px] md:left-1/2 top-0 bottom-0 w-0.5 bg-slate-200 -translate-x-1/2"></div>
      
      <div className="space-y-24">
        {[
          {
            step: "Phase 1: Ingestion",
            title: "Data Intake & Normalization",
            desc: "Raw resumes, portfolios, and LinkedIn profiles feed into our multi-model parser. We extract structured intent—not just keywords.",
            icon: Upload
          },
          {
            step: "Phase 2: Processing",
            title: "Semantic Vectorization",
            desc: "Candidate data is converted into high-dimensional embeddings, allowing our AI to understand context, seniority, and related skills instantly.",
            icon: Database
          },
          {
            step: "Phase 3: Decisioning",
            title: "Agentic Validation",
            desc: "Specialized validation agents debate candidate viability. One focuses on technical fit, another on culture, and a third ensures bias mitigation.",
            icon: Workflow
          },
          {
            step: "Phase 4: Output",
            title: "Sculpting Data Into Perfect Hires",
            desc: "You receive ranked candidates perfectly suited to your role, delivered directly to your ATS or custom dashboard via API.",
            icon: CheckCircle2
          }
        ].map((item, i) => (
          <motion.div 
            key={i} 
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className={`relative flex flex-col md:flex-row items-start md:items-center gap-8 ${i % 2 === 0 ? "md:flex-row-reverse" : ""}`}
          >
            {/* Center Node */}
            <div className="absolute left-[14px] md:left-1/2 w-8 h-8 rounded-full border-4 border-background bg-accent -translate-x-1/2 z-10 flex items-center justify-center">
              <div className="w-2 h-2 bg-white rounded-full"></div>
            </div>
            
            <div className="flex-1 w-full pl-16 md:pl-0">
              <div className={`nm-card p-8 bg-[#FAFCFF] w-full md:max-w-md ${i % 2 === 0 ? "md:mr-auto" : "md:ml-auto"} group hover:shadow-extruded-hover transition-all duration-500`}>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl nm-well flex items-center justify-center bg-[#F0F5FA] text-accent group-hover:scale-110 transition-transform">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase text-accent tracking-widest block mb-1">{item.step}</span>
                    <h3 className="text-lg font-bold text-foreground">{item.title}</h3>
                  </div>
                </div>
                <p className="text-sm text-muted font-medium leading-relaxed bg-[#F0F5FA] p-4 rounded-xl border border-white/50">
                  {item.desc}
                </p>
              </div>
            </div>
            <div className="hidden md:block flex-1"></div>
          </motion.div>
        ))}
      </div>
    </div>

    <section className="mt-20">
      <div className="text-center mb-16">
        <h2 className="text-3xl font-black text-foreground mb-4">The Infrastructure Layer</h2>
        <p className="text-muted text-sm font-medium">Built on enterprise-grade open-source technologies.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
        {[
          { title: "PostgreSQL", desc: "Reliable, structured data storage for candidate profiles and historical placement data.", color: "text-[#336791]" },
          { title: "ChromaDB", desc: "High-performance vector database driving our semantic search and matching engine.", color: "text-accent" },
          { title: "Redis", desc: "In-memory caching ensuring sub-second response times for complex dashboard queries.", color: "text-[#DC382D]" }
        ].map((db, i) => (
          <div key={i} className="nm-card p-8 bg-white border border-slate-100 flex items-center gap-6">
            <div className={`w-14 h-14 rounded-full nm-inset flex items-center justify-center ${db.color}`}>
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-slate-800 mb-1">{db.title}</h4>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">{db.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  </motion.div>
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

const Footer = () => (
  <footer className="bg-background w-full py-32 px-8 border-t border-muted/5 nm-well rounded-t-[5rem]">
    <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-20">
      <div className="col-span-1">
        <div className="text-2xl font-black text-foreground mb-8 flex items-center gap-3">
          <div className="w-10 h-10 nm-card flex items-center justify-center rounded-xl">
            <Cpu className="text-accent w-6 h-6" />
          </div>
          HireSync
        </div>
        <p className="text-muted text-sm font-bold leading-relaxed">
          Tactile Talent Intelligence for the modern enterprise. Scale your recruitment with multi-agent AI ecosystems.
        </p>
      </div>
      {[
        { 
          title: "Product", 
          links: ["Features", "Integrations", "Pricing", "Changelog"] 
        },
        { 
          title: "Resources", 
          links: ["Documentation", "API Reference", "Community", "Blog"] 
        },
        { 
          title: "Legal", 
          links: ["Privacy Policy", "Terms of Service", "Cookie Settings", "Contact Us"] 
        }
      ].map((col, i) => (
        <div key={i}>
          <h4 className="text-foreground font-black mb-10 text-xs font-black uppercase tracking-widest">{col.title}</h4>
          <ul className="space-y-6">
            {col.links.map(link => (
              <li key={link}>
                <a className="text-muted hover:text-accent transition-all text-sm font-bold inline-block" href="#">
                  {link}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
    <div className="max-w-7xl mx-auto mt-32 pt-12 border-t border-muted/5 flex flex-col md:flex-row justify-between items-center gap-8">
      <div className="text-xs font-black text-muted uppercase tracking-widest">
        © 2024 HireSync. Soft UI Talent Ecosystem.
      </div>
      <div className="flex gap-10">
        {[Terminal, Code, Github].map((Icon, i) => (
          <a key={i} className="text-muted hover:text-accent-secondary transition-all" href="#">
            <Icon className="w-6 h-6" />
          </a>
        ))}
      </div>
    </div>
  </footer>
);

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

const LoginPage = ({ onSignUp, onLogin }) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen flex flex-col md:flex-row bg-background"
    >
      {/* Left Side (60%) */}
      <div className="hidden md:flex md:w-[60%] bg-background relative overflow-hidden items-center justify-center p-12 border-r border-muted/5">
        
        {/* Floating Agent Nodes Animation */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-32 h-32 rounded-[2rem] nm-card flex items-center justify-center"
              initial={{ 
                x: Math.random() * 800 - 400, 
                y: Math.random() * 800 - 400,
                opacity: 0 
              }}
              animate={{ 
                x: [Math.random() * 800 - 400, Math.random() * 800 - 400, Math.random() * 800 - 400],
                y: [Math.random() * 800 - 400, Math.random() * 800 - 400, Math.random() * 800 - 400],
                opacity: [0.1, 0.3, 0.1]
              }}
              transition={{ 
                duration: 25 + Math.random() * 15, 
                repeat: Infinity, 
                ease: "linear" 
              }}
            >
              <Cpu className="w-12 h-12 text-accent/20" />
            </motion.div>
          ))}
        </div>

        <div className="relative z-10 text-center">
          <div className="flex items-center justify-center gap-4 mb-10">
            <div className="w-20 h-20 nm-card flex items-center justify-center rounded-3xl">
              <Cpu className="text-accent w-10 h-10" />
            </div>
            <span className="text-6xl font-black text-foreground tracking-tighter">HireSync</span>
          </div>
          <h2 className="text-2xl font-black text-muted uppercase tracking-[0.3em]">Soft UI Talent Intelligence</h2>
          <div className="mt-16 flex gap-6 justify-center">
            <div className="px-6 py-3 rounded-full nm-inset text-[10px] font-black text-accent uppercase tracking-widest">Multi-Agent AI</div>
            <div className="px-6 py-3 rounded-full nm-inset text-[10px] font-black text-accent-secondary uppercase tracking-widest">Enterprise Scale</div>
          </div>
        </div>
      </div>

      {/* Right Side (40%) */}
      <div className="flex-1 bg-background flex items-center justify-center p-8 md:p-16">
        <div className="w-full max-w-md nm-card p-12 rounded-[3.5rem]">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-black text-foreground mb-4 tracking-tight">Welcome back</h1>
            <p className="text-muted text-sm font-bold">Enter your credentials to access your workspace.</p>
          </div>

          <div className="space-y-8">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Email Address</label>
              <input 
                type="email" 
                placeholder="name@company.com"
                className="w-full nm-inset-deep bg-background rounded-xl px-5 py-4 text-foreground font-bold focus:outline-none transition-all placeholder:text-muted/40"
              />
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center ml-1">
                <label className="text-[10px] font-black text-muted uppercase tracking-widest">Password</label>
                <button className="text-[10px] font-black text-accent-secondary hover:underline uppercase tracking-widest">Forgot?</button>
              </div>
              <div className="relative">
                <input 
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••"
                  className="w-full nm-inset-deep bg-background rounded-xl px-5 py-4 text-foreground font-bold focus:outline-none transition-all placeholder:text-muted/40"
                />
                <button 
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-muted hover:text-foreground transition-all"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button 
              onClick={onLogin}
              className="w-full py-5 nm-button-primary bg-accent text-white font-black rounded-2xl uppercase tracking-widest text-xs transition-all mt-4"
            >
              Sign In
            </button>

            <div className="relative flex items-center py-6">
              <div className="flex-grow h-0.5 nm-track"></div>
              <span className="flex-shrink mx-6 text-[10px] font-black text-muted uppercase tracking-widest">OR</span>
              <div className="flex-grow h-0.5 nm-track"></div>
            </div>

            <button className="w-full py-5 nm-button text-muted font-black rounded-2xl flex items-center justify-center gap-4 transition-all hover:text-foreground">
              <svg className="w-6 h-6" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              <span className="uppercase tracking-widest text-xs">Continue with Google</span>
            </button>

            <p className="text-center text-sm text-muted font-bold pt-8">
              Don't have an account?{" "}
              <button onClick={onSignUp} className="text-accent font-black hover:underline uppercase tracking-widest text-xs ml-1">Sign Up</button>
            </p>

            <div className="pt-10 text-center">
              <span className="text-[10px] font-black text-muted/30 uppercase tracking-[0.2em]">Enterprise SSO available</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const SignUpPage = ({ onLogin, onComplete }) => {
  const [tab, setTab] = useState('company');
  const [companySize, setCompanySize] = useState('');

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-background flex items-center justify-center p-8 pt-48"
    >
      <div className="w-full max-w-2xl nm-card rounded-[4rem] p-12 md:p-20 relative overflow-hidden">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-black text-foreground mb-8 tracking-tighter">Create your account</h1>
          <div className="flex p-2 nm-inset rounded-2xl w-fit mx-auto">
            <button 
              onClick={() => setTab('company')}
              className={`px-10 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${tab === 'company' ? 'nm-card text-accent' : 'text-muted hover:text-foreground'}`}
            >
              Companies
            </button>
            <button 
              onClick={() => setTab('developer')}
              className={`px-10 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${tab === 'developer' ? 'nm-card text-accent' : 'text-muted hover:text-foreground'}`}
            >
              Developers
            </button>
          </div>
        </div>

        {tab === 'company' ? (
          <div className="space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Company Name</label>
                <input type="text" placeholder="Acme Inc." className="w-full nm-inset-deep bg-background rounded-xl px-5 py-4 text-foreground font-bold focus:outline-none transition-all" />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Work Email</label>
                <input type="email" placeholder="hr@acme.com" className="w-full nm-inset-deep bg-background rounded-xl px-5 py-4 text-foreground font-bold focus:outline-none transition-all" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Password</label>
                <input type="password" placeholder="••••••••" className="w-full nm-inset-deep bg-background rounded-xl px-5 py-4 text-foreground font-bold focus:outline-none transition-all" />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Confirm</label>
                <input type="password" placeholder="••••••••" className="w-full nm-inset-deep bg-background rounded-xl px-5 py-4 text-foreground font-bold focus:outline-none transition-all" />
              </div>
            </div>

            <div className="space-y-6">
              <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Company Size</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {['1-10', '11-100', '101-500', '500+'].map(size => (
                  <button 
                    key={size}
                    onClick={() => setCompanySize(size)}
                    className={`p-5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${companySize === size ? 'nm-card text-accent' : 'nm-inset text-muted hover:text-foreground'}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Industry</label>
              <div className="relative">
                <select className="w-full nm-inset-deep bg-background rounded-xl px-5 py-4 text-foreground font-bold focus:outline-none appearance-none">
                  <option>Technology</option>
                  <option>Finance</option>
                  <option>Healthcare</option>
                  <option>Manufacturing</option>
                  <option>Other</option>
                </select>
                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-muted">
                  <ArrowRight className="w-4 h-4 rotate-90" />
                </div>
              </div>
            </div>

            <button 
              onClick={onComplete}
              className="w-full py-6 nm-button-primary bg-accent text-white font-black rounded-2xl uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-3"
            >
              Create Company Account <ArrowRight className="w-5 h-5 font-black" />
            </button>

            <p className="text-[10px] text-muted font-bold text-center uppercase tracking-widest leading-loose">
              By creating an account, you agree to our <br/>
              <span className="text-accent underline cursor-pointer">Terms of Service</span> and <span className="text-accent-secondary underline cursor-pointer ml-2">Privacy Policy</span>.
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Full Name</label>
              <input type="text" placeholder="John Doe" className="w-full nm-inset-deep bg-background rounded-xl px-5 py-4 text-foreground font-bold focus:outline-none transition-all" />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Email Address</label>
              <input type="email" placeholder="john@example.com" className="w-full nm-inset-deep bg-background rounded-xl px-5 py-4 text-foreground font-bold focus:outline-none transition-all" />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Password</label>
              <input type="password" placeholder="••••••••" className="w-full nm-inset-deep bg-background rounded-xl px-5 py-4 text-foreground font-bold focus:outline-none transition-all" />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Primary Use Case</label>
              <div className="relative">
                <select className="w-full nm-inset-deep bg-background rounded-xl px-5 py-4 text-foreground font-bold focus:outline-none appearance-none">
                  <option>Job Search</option>
                  <option>Portfolio Building</option>
                  <option>Skill Assessment</option>
                  <option>Other</option>
                </select>
                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-muted">
                  <ArrowRight className="w-4 h-4 rotate-90" />
                </div>
              </div>
            </div>

            <button 
              onClick={onComplete}
              className="w-full py-6 nm-button-primary bg-accent text-white font-black rounded-2xl uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-3"
            >
              Create Developer Account <ArrowRight className="w-5 h-5 font-black" />
            </button>
          </div>
        )}

        <div className="mt-12 text-center">
          <p className="text-sm text-muted font-bold">
            Already have an account?{" "}
            <button onClick={onLogin} className="text-accent font-black hover:underline uppercase tracking-widest text-xs ml-1">Sign In</button>
          </p>
        </div>
      </div>
    </motion.div>
  );
};

const CompanyContextOnboarding = ({ context, onUpdate, onComplete }) => {
  const [step, setStep] = useState(1);
  const totalSteps = 3;

  const handleUpdate = (field, value) => {
    onUpdate({ ...context, [field]: value });
  };

  const nextStep = () => {
    if (step < totalSteps) setStep(step + 1);
    else onComplete();
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const steps = [
    {
      title: "Company Intelligence",
      subtitle: "Let's define your mission and core goals.",
      content: (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
          <div className="space-y-3">
            <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Company Mission</label>
            <textarea 
              value={context.mission}
              onChange={(e) => handleUpdate('mission', e.target.value)}
              placeholder="e.g. To democratize access to renewable energy using AI-driven optimization..."
              className="w-full nm-inset-deep bg-background rounded-2xl px-5 py-4 text-foreground font-bold focus:outline-none transition-all resize-none h-32"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            {['Innovation-driven', 'Customer-centric', 'Agile', 'Stability-focused'].map(tag => (
              <button 
                key={tag}
                onClick={() => {
                  const newTags = context.cultureTags.includes(tag)
                    ? context.cultureTags.filter(t => t !== tag)
                    : [...context.cultureTags, tag];
                  handleUpdate('cultureTags', newTags);
                }}
                className={`py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  context.cultureTags.includes(tag) 
                  ? 'nm-button-primary scale-95' 
                  : 'nm-button text-muted'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      )
    },
    {
      title: "Technical DNA",
      subtitle: "What does your engineering stack look like?",
      content: (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
          <div className="space-y-3">
            <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Primary Stack</label>
            <div className="flex flex-wrap gap-3">
              {['React', 'Next.js', 'Python', 'Node.js', 'Rust', 'Go', 'AWS', 'TensorFlow'].map(tech => (
                <button 
                  key={tech}
                  onClick={() => {
                    const newStack = context.techStack.includes(tech)
                      ? context.techStack.filter(t => t !== tech)
                      : [...context.techStack, tech];
                    handleUpdate('techStack', newStack);
                  }}
                  className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                    context.techStack.includes(tech) 
                    ? 'bg-accent/10 border border-accent/20 text-accent' 
                    : 'nm-well text-muted'
                  }`}
                >
                  {tech}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Engineering Values</label>
            <div className="nm-inset-deep rounded-2xl p-4 space-y-4">
               {[
                 { label: "Code Quality over Speed", val: "quality" },
                 { label: "Rapid Experimentation", val: "speed" }
               ].map(opt => (
                 <button 
                   key={opt.val}
                   onClick={() => handleUpdate('priority', opt.val)}
                   className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-all group"
                 >
                   <span className="text-xs font-bold text-foreground">{opt.label}</span>
                   <div className={`w-5 h-5 rounded-full border-2 border-accent flex items-center justify-center ${context.priority === opt.val ? 'bg-accent' : ''}`}>
                     {context.priority === opt.val && <Check className="w-3 h-3 text-white" />}
                   </div>
                 </button>
               ))}
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Strategic Fit",
      subtitle: "How should our agents prioritize candidates?",
      content: (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
           <div className="space-y-3">
            <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Hiring Priority</label>
            <div className="grid grid-cols-1 gap-4">
              {[
                { label: "Quality Above All", desc: "Top 1% technical skill only", val: "quality" },
                { label: "High Growth Potential", desc: "Junior/Mid-level stars", val: "growth" },
                { label: "Velocity Focused", desc: "Quickest time to hire", val: "speed" }
              ].map(item => (
                <button 
                  key={item.val}
                  onClick={() => handleUpdate('hiringPriority', item.val)}
                  className={`text-left p-5 rounded-2xl transition-all border-2 ${
                    context.hiringPriority === item.val 
                    ? 'border-accent/50 nm-inset-deep' 
                    : 'border-transparent nm-button'
                  }`}
                >
                  <p className="text-sm font-black text-foreground mb-1">{item.label}</p>
                  <p className="text-[10px] text-muted font-medium">{item.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )
    }
  ];

  const currentStep = steps[step - 1];

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="pt-40 pb-20 max-w-2xl mx-auto px-8 min-h-screen flex flex-col items-center justify-center"
    >
      <div className="w-full nm-card rounded-[3rem] p-12 relative overflow-hidden">
        {/* Progress header */}
        <div className="flex items-center justify-between mb-12">
          <div className="flex gap-2">
            {[1, 2, 3].map(s => (
              <div 
                key={s} 
                className={`h-1.5 rounded-full transition-all duration-500 ${step >= s ? 'w-8 bg-accent' : 'w-4 nm-well'}`} 
              />
            ))}
          </div>
          <span className="text-[10px] font-black text-muted uppercase tracking-widest">Step {step} of 3</span>
        </div>

        <div className="mb-12">
          <h2 className="text-3xl font-black text-foreground mb-2 flex items-center gap-3">
             <div className="w-10 h-10 nm-well flex items-center justify-center rounded-xl">
               <Zap className="text-accent w-5 h-5" />
             </div>
             {currentStep.title}
          </h2>
          <p className="text-sm text-muted font-medium">{currentStep.subtitle}</p>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {currentStep.content}
          </motion.div>
        </AnimatePresence>

        <div className="mt-12 pt-8 border-t border-muted/5 flex items-center justify-between gap-6">
          <button 
            onClick={prevStep}
            disabled={step === 1}
            className={`px-8 py-4 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${step === 1 ? 'opacity-0 pointer-events-none' : 'nm-button text-muted hover:text-foreground'}`}
          >
            Back
          </button>
          <button 
            onClick={nextStep}
            className="nm-button-primary !px-10 !py-4 text-[10px] font-black uppercase tracking-widest rounded-xl flex items-center gap-3"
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

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [companyContext, setCompanyContext] = useState({
    mission: "",
    techStack: [],
    cultureTags: [],
    hiringPriority: "quality"
  });

  const handleSelectCandidate = (candidate) => {
    setSelectedCandidate(candidate);
    setCurrentPage('candidate-profile');
  };

  const handleBackToDashboard = () => {
    setSelectedCandidate(null);
    setCurrentPage('dashboard');
  };

  return (
    <div className="min-h-screen">
      <Navbar currentPage={currentPage} setCurrentPage={(p) => {
        setCurrentPage(p);
        setSelectedCandidate(null);
      }} onLogin={() => setCurrentPage('login')} onSignUp={() => setCurrentPage('signup')} />
      <main>
        <AnimatePresence mode="wait">
          {currentPage === 'home' ? (
            <HomePage key="home" onAction={() => setCurrentPage('dashboard')} />
          ) : currentPage === 'dashboard' ? (
            <DashboardPage 
              key="dashboard" 
              onSelectCandidate={handleSelectCandidate} 
              context={companyContext}
              onUpdateContext={setCompanyContext}
            />
          ) : currentPage === 'candidate-profile' ? (
            <CandidateProfilePage key="profile" candidate={selectedCandidate} onBack={handleBackToDashboard} />
          ) : currentPage === 'login' ? (
            <LoginPage key="login" onSignUp={() => setCurrentPage('signup')} onLogin={() => setCurrentPage('dashboard')} />
          ) : currentPage === 'signup' ? (
            <SignUpPage key="signup" onLogin={() => setCurrentPage('login')} onComplete={() => setCurrentPage('company-onboarding')} />
          ) : currentPage === 'company-onboarding' ? (
            <CompanyContextOnboarding 
              key="onboarding" 
              context={companyContext} 
              onUpdate={setCompanyContext} 
              onComplete={() => setCurrentPage('dashboard')} 
            />
          ) : currentPage === 'api' ? (
            <APIPage key="api" />
          ) : currentPage === 'pricing' ? (
            <PricingPage key="pricing" />
          ) : currentPage === 'how-it-works' ? (
            <HowItWorksPage key="how-it-works" />
          ) : (
            <FeaturesPage key="features" />
          )}
        </AnimatePresence>
      </main>
      {currentPage !== 'login' && currentPage !== 'signup' && <Footer />}
    </div>
  );
}
