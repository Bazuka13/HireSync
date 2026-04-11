import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  FileText, Search, Kanban, Sparkles, UserCheck,
  Bell, Upload, TrendingUp, ArrowRight, Zap,
  ThumbsUp, ThumbsDown, CheckCircle2, Clock,
  Gavel, BarChart3, PieChart, Settings2, MessageSquare
} from "lucide-react";

const DashboardPage = ({ onSelectCandidate, currentUser, onUpdateContext }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);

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
          <p className="text-muted text-base">
            Welcome back, {currentUser?.full_name?.split(' ')[0] || 'Guest'}. Here's your talent intelligence overview.
          </p>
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
              className="bg-background nm-inset rounded-full py-3 pl-12 pr-6 text-sm focus:outline-none focus:shadow-inset-deep w-48 lg:w-72 transition-all placeholder:text-muted/50"
            />
          </div>
          <button 
              onClick={() => onUpdateContext()}
              className="flex items-center gap-2 px-5 py-2.5 nm-button text-sm text-foreground bg-background/50 backdrop-blur-sm shadow-nm-card border border-white/40"
              title="Edit Company Context"
            >
              <Settings2 className="w-4 h-4 text-accent" />
              <span className="hidden lg:block">Context</span>
            </button>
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
          <button 
            onClick={() => setShowUploadModal(true)}
            className="nm-button-primary flex items-center gap-2 group"
          >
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

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-20">
        {/* Recent Job Postings */}
        <div className="lg:col-span-2 nm-card p-10">
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-2xl font-black text-foreground flex items-center gap-3">
              Recent Job Postings
              <span className="px-3 py-1 nm-inset text-accent-secondary rounded text-[10px] font-black uppercase tracking-tighter">Live View</span>
            </h2>
            <button className="text-accent text-sm font-bold hover:text-accent-light transition-colors">View All</button>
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
          
          {/* Resume Sources Widget */}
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

    {/* Quick Upload Widget - Modal Triggered */}
    <AnimatePresence>
      {showUploadModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowUploadModal(false)}
            className="absolute inset-0 bg-background/60 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-[480px] nm-card p-10 overflow-hidden"
          >
            <div className="flex items-center justify-between mb-10">
              <h3 className="font-black text-foreground text-lg uppercase tracking-widest">Quick Ingest</h3>
              <button 
                onClick={() => setShowUploadModal(false)}
                className="w-10 h-10 flex items-center justify-center nm-button !p-0 rounded-xl text-muted hover:text-accent transition-all"
              >
                <Settings2 className="w-5 h-5 rotate-45" />
              </button>
            </div>
            <div className="nm-well rounded-[2rem] p-16 flex flex-col items-center justify-center gap-6 hover:shadow-inset-deep transition-all cursor-pointer group border-2 border-dashed border-accent/20">
              <Upload className="w-16 h-16 text-muted group-hover:text-accent transition-all duration-500 group-hover:-translate-y-2" />
              <div className="text-center">
                <p className="text-lg font-bold text-foreground">Drag & drop resumes</p>
                <p className="text-xs text-muted font-medium mt-2">PDF, DOCX, TXT (Max 50MB)</p>
              </div>
            </div>
            <div className="mt-12 flex items-center justify-between">
              <div className="flex gap-3">
                <div className="w-3 h-3 rounded-full nm-well bg-accent shadow-[0_0_10px_rgba(108,99,255,0.4)]"></div>
                <div className="w-3 h-3 rounded-full nm-well bg-background"></div>
                <div className="w-3 h-3 rounded-full nm-well bg-background"></div>
              </div>
              <div className="flex gap-4">
                <button 
                  onClick={() => setShowUploadModal(false)}
                  className="px-8 py-4 nm-button text-xs font-black uppercase tracking-widest text-muted hover:text-foreground"
                >
                  Cancel
                </button>
                <button className="nm-button-primary !px-10 !py-4 !text-sm uppercase tracking-widest font-black">
                  Parse Now
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  </motion.div>
  );
};

export default DashboardPage;
