import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  FileText, Search, Kanban, Sparkles, UserCheck,
  Bell, Upload, TrendingUp, ArrowRight, Zap,
  ThumbsUp, ThumbsDown, CheckCircle2, Clock,
  Gavel, BarChart3, PieChart, Settings2, MessageSquare
} from "lucide-react";


// Safely convert any LLM-returned value to a renderable string.
// The LLM sometimes returns objects or arrays instead of plain strings.
const safeStr = (val) => {
  if (val === null || val === undefined) return '—';
  if (typeof val === 'string') return val || '—';
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  if (Array.isArray(val)) return val.map(safeStr).join(', ') || '—';
  if (typeof val === 'object') {
    // Try common keys first
    const v = val.value || val.name || val.description || val.text || val.label;
    if (v) return safeStr(v);
    return JSON.stringify(val);
  }
  return String(val);
};

const safeArr = (val) => {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') return val.split(',').map(s => s.trim()).filter(Boolean);
  return [];
};

const DashboardPage = ({ onSelectCandidate, currentUser, onUpdateContext }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showNewJobModal, setShowNewJobModal] = useState(false);

  // Jobs state
  const [jobs, setJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [newJobForm, setNewJobForm] = useState({
    title: '', department: '', description: '', requirements: '', status: 'draft'
  });
  const [jdFile, setJdFile] = useState(null);
  const [jobFormError, setJobFormError] = useState('');
  const [jobFormLoading, setJobFormLoading] = useState(false);
  const jdFileRef = useRef(null);
  
  // Processing States
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState("INITIALIZING"); // raw DB status for logic
  const [statusLabel, setStatusLabel] = useState('Ready...');               // friendly display label  
  const [extractedData, setExtractedData] = useState(null);
  const [matchAnalysis, setMatchAnalysis] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadError, setUploadError] = useState("");
  const [jobId, setJobId] = useState(null);

  // Ref to track the polling interval — this survives re-renders and ensures
  // we NEVER leak intervals even during Vite HMR hot reloads.
  const pollIntervalRef = useRef(null);
  const fileInputRef = useRef(null);

  // Cleanup interval on component unmount (critical for HMR / navigation)
  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
    };
  }, []);

  // Fetch jobs from API
  const fetchJobs = async () => {
    try {
      setJobsLoading(true);
      const res = await fetch('/api/jobs/', { credentials: 'include' });
      const data = await res.json();
      if (data.jobs) setJobs(data.jobs);
    } catch (err) {
      console.error('Failed to fetch jobs:', err);
    } finally {
      setJobsLoading(false);
    }
  };

  // Fetch a job ID on mount
  useEffect(() => {
    fetchJobs();
  }, []);

  const handleCreateJob = async (e) => {
    e.preventDefault();
    if (!newJobForm.title.trim()) { setJobFormError('Job title is required.'); return; }
    setJobFormLoading(true);
    setJobFormError('');
    try {
      // Use FormData so we can attach a file alongside text fields
      const formData = new FormData();
      formData.append('title', newJobForm.title);
      formData.append('department', newJobForm.department);
      formData.append('description', newJobForm.description);
      formData.append('requirements', newJobForm.requirements);
      formData.append('status', newJobForm.status);
      if (jdFile) formData.append('jd_file', jdFile);

      const res = await fetch('/api/jobs/', {
        method: 'POST',
        credentials: 'include',
        // Do NOT set Content-Type — browser sets it with boundary for multipart
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create job');
      await fetchJobs();
      setShowNewJobModal(false);
      setNewJobForm({ title: '', department: '', description: '', requirements: '', status: 'draft' });
      setJdFile(null);
    } catch (err) {
      setJobFormError(err.message);
    } finally {
      setJobFormLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setUploadError("");
    }
  };

  const stopPolling = () => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
  };

  const pollStatus = (candidateId) => {
    // Always clear any existing interval first — prevents double-polling on HMR
    stopPolling();

    let pollCount = 0;
    const MAX_POLLS = 90; // 3 minutes safety timeout

    const STATUS_LABELS = {
      'pending':        'Queued...',
      'INITIALIZING':   'Initializing Agents...',
      'PARSING':        'Extracting Text...',
      'EXTRACTING_DATA':'Structuring Content...',
      'NORMALIZING':    'Normalizing Skills...',
      'MATCHING':       'AI Match & Gap Analysis...',
      'MATCHING_READY': 'Finalizing Match...',
      'COMPLETED':      'Complete!',
      'shortlisted':    'Shortlisted ✓',
      'screened':       'Screened ✓',
      'rejected':       'Analyzed ✓',
    };

    pollIntervalRef.current = setInterval(async () => {
      pollCount++;

      // Safety: stop after 3 minutes
      if (pollCount > MAX_POLLS) {
        stopPolling();
        setUploadError('Processing timed out. The AI agents may be overloaded — please try again.');
        setIsProcessing(false);
        return;
      }

      try {
        const res = await fetch(`/api/resume/candidate/${candidateId}`, {
          credentials: 'include'
        });

        if (!res.ok) {
          console.error('[Poll] HTTP error:', res.status);
          stopPolling();
          setUploadError('Server error while checking status. Please refresh and try again.');
          setIsProcessing(false);
          return;
        }

        const data = await res.json();
        const candidate = data.candidate;
        const rawStatus = candidate?.status;
        const hasMatch = Boolean(candidate?.match_analysis);
        console.log(`[Poll #${pollCount}] Raw Status: ${rawStatus}`, hasMatch ? '✓ Match Analysis present' : '— No match yet');

        // Update display
        setProcessingStatus(rawStatus);
        setStatusLabel(STATUS_LABELS[rawStatus] || rawStatus || 'Processing...');

        const TERMINAL = ['shortlisted', 'screened', 'rejected', 'COMPLETED'];
        const hasData = candidate?.parsed_data && Object.keys(candidate.parsed_data).length > 0;

        if (TERMINAL.includes(rawStatus) && hasData) {
          // ✅ Happy path: pipeline completed with data
          stopPolling();
          setExtractedData(candidate.parsed_data);
          if (candidate.match_analysis) {
            console.log('[Poll] ✓ Match Analysis received:', JSON.stringify(candidate.match_analysis).slice(0, 120) + '...');
            setMatchAnalysis(candidate.match_analysis);
          } else {
            console.warn('[Poll] ⚠ Terminal status but no match_analysis — may still appear if score exists');
          }
          setIsProcessing(false);

        } else if (rawStatus === 'error' || rawStatus === 'FAILED_AT_PARSING') {
          // ❌ Pipeline error — stop and show message
          stopPolling();
          setUploadError('Processing failed. Please check the file and try again.');
          setIsProcessing(false);

        } else if (hasData && !TERMINAL.includes(rawStatus) && rawStatus !== 'MATCHING' && rawStatus !== 'NORMALIZING' && rawStatus !== 'EXTRACTING_DATA') {
          // ⚠ Unexpected non-terminal status but data exists — show it anyway
          stopPolling();
          setExtractedData(candidate.parsed_data);
          if (candidate.match_analysis) setMatchAnalysis(candidate.match_analysis);
          setIsProcessing(false);
        }
        // else: INITIALIZING/PARSING/EXTRACTING_DATA/NORMALIZING/MATCHING → keep polling

      } catch (err) {
        console.error('[Poll] Network error:', err);
        stopPolling();
        setUploadError('Lost connection to server. Please refresh and try again.');
        setIsProcessing(false);
      }
    }, 2500); // poll every 2.5s — gives backend more breathing room
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setUploadError('Please select a file first.');
      return;
    }
    // Guard: prevent double-upload if already processing
    if (isProcessing) return;

    // Reset state for fresh upload
    stopPolling();
    setIsProcessing(true);
    setUploadError('');
    setExtractedData(null);
    setMatchAnalysis(null);
    setProcessingStatus('UPLOADING');
    setStatusLabel('Uploading file...');

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const res = await fetch('/api/resume/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      console.log(`[Upload] Candidate created: ${data.candidate_id}. Starting poll...`);
      setProcessingStatus('QUEUED');
      setStatusLabel('Queued for processing...');
      pollStatus(data.candidate_id);
    } catch (err) {
      setUploadError(err.message);
      setIsProcessing(false);
    }
  };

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
                        <div className="flex-1 min-w-0">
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
            <button 
              onClick={() => setShowNewJobModal(true)}
              className="nm-button-primary flex items-center gap-2 text-sm"
            >
              <span className="text-lg leading-none">+</span> New Job
            </button>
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
                {jobsLoading ? (
                  <tr><td colSpan="5" className="py-12 text-center text-muted text-xs font-bold uppercase tracking-widest">
                    <Clock className="w-5 h-5 animate-spin inline mr-2 text-accent" />Loading jobs...
                  </td></tr>
                ) : jobs.length === 0 ? (
                  <tr><td colSpan="5" className="py-12 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <Kanban className="w-10 h-10 text-muted/30" />
                      <p className="text-muted text-xs font-bold uppercase tracking-widest">No job postings yet</p>
                      <button onClick={() => setShowNewJobModal(true)} className="nm-button-primary text-xs px-6 py-3">Create First Job</button>
                    </div>
                  </td></tr>
                ) : (
                  jobs.slice(0, 5).map((job, i) => {
                    const statusColor = job.status === 'active' ? 'text-accent' : job.status === 'draft' ? 'text-muted' : 'text-red-400';
                    const barColor = i % 2 === 0 ? 'bg-accent' : 'bg-accent-secondary';
                    return (
                      <tr key={job.id} className="group hover:bg-background transition-colors cursor-pointer">
                        <td className="py-6">
                          <p className="text-base font-bold text-foreground group-hover:text-accent transition-colors">{job.title}</p>
                          <p className="text-[10px] text-muted font-medium mt-1">ID: HS-{job.id}</p>
                        </td>
                        <td className="py-6 text-sm font-medium text-muted">{job.department || '—'}</td>
                        <td className="py-6 text-sm font-bold text-foreground">—</td>
                        <td className="py-6">
                          <div className="flex items-center gap-3">
                            <div className="w-20 h-2 nm-track">
                              <div className={`h-full ${barColor} opacity-30`} style={{ width: '100%' }}></div>
                            </div>
                            <span className="text-xs font-black text-muted">—</span>
                          </div>
                        </td>
                        <td className="py-6">
                          <span className={`px-4 py-1.5 nm-inset text-[10px] font-black uppercase tracking-tighter ${statusColor}`}>
                            {job.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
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
            className={`relative nm-card p-10 overflow-hidden transition-all duration-500 ${extractedData ? 'w-[760px] max-h-[90vh] overflow-y-auto' : 'w-[480px]'}`}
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
            <div 
              onClick={() => !isProcessing && fileInputRef.current?.click()}
              className={`nm-well rounded-[2rem] p-16 flex flex-col items-center justify-center gap-6 hover:shadow-inset-deep transition-all cursor-pointer group border-2 border-dashed ${selectedFile ? 'border-accent' : 'border-accent/20'} ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept=".pdf,.docx,.txt"
              />
              {isProcessing ? (
                <div className="flex flex-col items-center gap-6">
                  <div className="w-20 h-20 rounded-full nm-well flex items-center justify-center">
                    <Clock className="w-10 h-10 text-accent animate-spin" />
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-black text-foreground uppercase tracking-widest animate-pulse">{statusLabel}</p>
                    <p className="text-xs text-muted font-bold mt-2">Agent Swarm is orchestrating data...</p>
                  </div>
                </div>
              ) : extractedData ? (
                <div className="w-full space-y-6" onClick={(e) => e.stopPropagation()}>
                  {/* Header Banner */}
                  <div className="nm-well rounded-3xl p-6 flex items-center gap-6">
                    <div className="w-16 h-16 rounded-2xl nm-card flex items-center justify-center flex-shrink-0">
                      <span className="text-2xl font-black text-accent">
                        {(extractedData?.personal_information?.name || "?").charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xl font-black text-foreground truncate">
                        {safeStr(extractedData?.personal_information?.name)}
                      </p>
                      <p className="text-xs text-muted font-bold truncate mt-1">
                        {safeStr(extractedData?.personal_information?.contact)}
                      </p>
                      {extractedData?.personal_information?.location && (
                        <p className="text-[10px] text-accent-secondary font-black uppercase tracking-widest mt-1">
                          {safeStr(extractedData.personal_information.location)}
                        </p>
                      )}
                    </div>
                    <div className="flex-shrink-0 nm-inset px-4 py-2 rounded-full">
                      <span className="text-[10px] font-black text-accent uppercase tracking-widest">✓ Parsed</span>
                    </div>
                  </div>

                  {/* ── AGENT 3: HIGH-VISIBILITY MATCH ANALYSIS ── */}
                  {matchAnalysis && (
                    <div className="nm-card rounded-3xl p-6 border-2 border-accent/20 bg-accent/[0.02] relative overflow-hidden">
                      {/* Intelligence Source Badge */}
                      <div className="absolute top-0 right-0 p-3">
                         <div className="flex items-center gap-2 px-3 py-1 bg-accent/10 border border-accent/20 rounded-bl-2xl rounded-tr-xl">
                            <Zap className="w-2.5 h-2.5 text-accent animate-pulse" />
                            <span className="text-[8px] font-black text-accent uppercase tracking-widest whitespace-nowrap">
                              Recruiter Intelligence Active
                            </span>
                         </div>
                      </div>

                      <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-6 flex items-center gap-2">
                        <Sparkles className="w-3 h-3 text-accent" /> AI Match Analysis
                      </p>

                      <div className="flex flex-col md:flex-row gap-8 mb-6">
                        {/* Score Ring */}
                        <div className="relative flex-shrink-0 w-24 h-24">
                          <svg viewBox="0 0 80 80" className="w-full h-full -rotate-90">
                            <circle cx="40" cy="40" r="32" fill="none" stroke="currentColor" strokeWidth="8" className="text-background opacity-40" />
                            <circle
                              cx="40" cy="40" r="32" fill="none" stroke="currentColor" strokeWidth="8"
                              className="text-accent"
                              strokeDasharray={`${2 * Math.PI * 32}`}
                              strokeDashoffset={`${2 * Math.PI * 32 * (1 - (matchAnalysis?.match_percentage || 0) / 100)}`}
                              strokeLinecap="round"
                            />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-lg font-black text-accent">{matchAnalysis?.match_percentage || 0}%</span>
                            <span className="text-[8px] font-black text-muted uppercase">Fit Score</span>
                          </div>
                        </div>

                        {/* Summary + Badge */}
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            {matchAnalysis?.recommendation && (
                              <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                                matchAnalysis.recommendation === 'STRONG_YES' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                                matchAnalysis.recommendation === 'YES' ? 'bg-accent/10 text-accent border border-accent/20' :
                                matchAnalysis.recommendation === 'MAYBE' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                                'bg-red-500/10 text-red-500 border border-red-500/20'
                              }`}>
                                {matchAnalysis.recommendation === 'STRONG_YES' ? '⚡ High Priority Fit' :
                                 matchAnalysis.recommendation === 'YES' ? '✓ Recommended' :
                                 matchAnalysis.recommendation === 'MAYBE' ? '◑ Potential Fit' : '✕ Not a Fit'}
                              </span>
                            )}
                            <span className="text-[9px] font-bold text-muted-secondary italic">
                              Based on Company Context
                            </span>
                          </div>
                          <p className="text-[13px] text-foreground font-medium leading-relaxed italic">
                            "{matchAnalysis?.summary}"
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Strengths */}
                        {safeArr(matchAnalysis?.strengths).length > 0 && (
                          <div className="nm-well p-4 rounded-2xl">
                            <p className="text-[9px] font-black text-emerald-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                              <ThumbsUp className="w-3 h-3" /> Core Fit
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {safeArr(matchAnalysis.strengths).map((s, i) => (
                                <span key={i} className="px-3 py-1.5 nm-card rounded-lg text-[10px] font-bold text-emerald-600">{safeStr(s)}</span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Skill Gaps */}
                        {safeArr(matchAnalysis?.missing_skills).length > 0 && (
                          <div className="nm-well p-4 rounded-2xl">
                            <p className="text-[9px] font-black text-red-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                              <Gavel className="w-3 h-3" /> Growth Areas
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {safeArr(matchAnalysis.missing_skills).map((s, i) => (
                                <span key={i} className="px-3 py-1.5 nm-card rounded-lg text-[10px] font-bold text-red-400">{safeStr(s)}</span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Recruiter Reasoning (The 'Why') */}
                      {matchAnalysis?.reasoning && (
                        <div className="mt-6 pt-6 border-t border-accent/10">
                          <p className="text-[9px] font-black text-muted uppercase tracking-widest mb-3">AI Recruiter Reasoning</p>
                          <p className="text-[11px] text-muted font-medium leading-relaxed bg-background/40 p-3 rounded-xl border border-accent/5">
                            {matchAnalysis.reasoning}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Skills */}
                  {extractedData?.skills && (
                    <div className="nm-card rounded-3xl p-6">
                      <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-4 flex items-center gap-2">
                        <Zap className="w-3 h-3 text-accent" /> Technical Skills
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {safeArr(extractedData.skills?.technical).map((s, i) => (
                          <span key={i} className="px-3 py-1.5 nm-inset rounded-full text-[10px] font-black text-accent uppercase tracking-wider">{safeStr(s)}</span>
                        ))}
                      </div>
                      {safeArr(extractedData.skills?.soft).length > 0 && (
                        <>
                          <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-3 mt-5 flex items-center gap-2">
                            <UserCheck className="w-3 h-3 text-accent-secondary" /> Soft Skills
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {safeArr(extractedData.skills.soft).map((s, i) => (
                              <span key={i} className="px-3 py-1.5 nm-inset rounded-full text-[10px] font-black text-accent-secondary uppercase tracking-wider">{safeStr(s)}</span>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* Two column: Experience + Education */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Work Experience */}
                    {(extractedData?.work_experience || []).length > 0 && (
                      <div className="nm-card rounded-3xl p-6">
                        <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-5 flex items-center gap-2">
                          <BarChart3 className="w-3 h-3 text-accent" /> Experience
                        </p>
                        <div className="space-y-5">
                          {safeArr(extractedData.work_experience).slice(0, 3).map((exp, i) => (
                            <div key={i} className="pl-4 border-l-2 border-accent/20">
                              <p className="text-xs font-black text-foreground">{safeStr(exp?.role)}</p>
                              <p className="text-[10px] text-accent font-bold mt-0.5">{safeStr(exp?.company)}</p>
                              <p className="text-[10px] text-muted mt-0.5">{safeStr(exp?.duration)}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Education */}
                    {(extractedData?.education || []).length > 0 && (
                      <div className="nm-card rounded-3xl p-6">
                        <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-5 flex items-center gap-2">
                          <Sparkles className="w-3 h-3 text-accent-secondary" /> Education
                        </p>
                        <div className="space-y-5">
                          {safeArr(extractedData.education).slice(0, 3).map((edu, i) => (
                            <div key={i} className="pl-4 border-l-2 border-accent-secondary/20">
                              <p className="text-xs font-black text-foreground">{safeStr(edu?.degree)}{edu?.field ? ` in ${safeStr(edu.field)}` : ""}</p>
                              <p className="text-[10px] text-accent-secondary font-bold mt-0.5">{safeStr(edu?.institution)}</p>
                              <p className="text-[10px] text-muted mt-0.5">{safeStr(edu?.year)}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Certifications & Projects */}
                  {((extractedData?.certifications || []).length > 0 || (extractedData?.projects || []).length > 0) && (
                    <div className="nm-card rounded-3xl p-6">
                      {(extractedData?.certifications || []).length > 0 && (
                        <>
                          <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-3 flex items-center gap-2">
                            <CheckCircle2 className="w-3 h-3 text-accent" /> Certifications
                          </p>
                          <div className="flex flex-wrap gap-2 mb-5">
                            {safeArr(extractedData.certifications).map((c, i) => (
                              <span key={i} className="px-3 py-1.5 nm-inset rounded-full text-[10px] font-bold text-foreground">{safeStr(c)}</span>
                            ))}
                          </div>
                        </>
                      )}
                      {(extractedData?.projects || []).length > 0 && (
                        <>
                          <p className="text-[10px] font-black text-muted uppercase tracking-widest mb-3 flex items-center gap-2">
                            <TrendingUp className="w-3 h-3 text-accent-secondary" /> Projects
                          </p>
                          <div className="space-y-2">
                            {safeArr(extractedData.projects).slice(0, 3).map((p, i) => (
                              <p key={i} className="text-[10px] text-muted font-bold pl-3 border-l border-accent/20">{safeStr(p)}</p>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Upload className={`w-16 h-16 ${selectedFile ? 'text-accent' : 'text-muted'} group-hover:text-accent transition-all duration-500 group-hover:-translate-y-2`} />
                  <div className="text-center">
                    <p className="text-lg font-bold text-foreground">
                      {selectedFile ? selectedFile.name : "Drag & drop resumes"}
                    </p>
                    <p className="text-xs text-muted font-medium mt-2">
                      {selectedFile ? `${(selectedFile.size / 1024).toFixed(1)} KB` : "PDF, DOCX, TXT (Max 50MB)"}
                    </p>
                  </div>
                </>
              )}
            </div>
            
            {uploadError && (
              <div className="mt-6 p-4 nm-inset rounded-2xl bg-red-500/5 border border-red-500/10 text-red-500 text-[10px] font-black uppercase tracking-widest text-center">
                {uploadError}
              </div>
            )}

            <div className="mt-12 flex items-center justify-between">
              <div className="flex gap-3">
                <div className={`w-3 h-3 rounded-full nm-well transition-all duration-500 ${processingStatus === 'INITIALIZING' || processingStatus === 'UPLOADING' ? 'bg-accent shadow-[0_0_10px_rgba(108,99,255,0.4)]' : 'bg-background'}`}></div>
                <div className={`w-3 h-3 rounded-full nm-well transition-all duration-500 ${processingStatus === 'PARSING' || processingStatus === 'EXTRACTING_DATA' ? 'bg-accent shadow-[0_0_10px_rgba(108,99,255,0.4)]' : 'bg-background'}`}></div>
                <div className={`w-3 h-3 rounded-full nm-well transition-all duration-500 ${processingStatus === 'NORMALIZING' || processingStatus === 'MATCHING_READY' ? 'bg-accent shadow-[0_0_10px_rgba(108,99,255,0.4)]' : 'bg-background'}`}></div>
                <div className={`w-3 h-3 rounded-full nm-well transition-all duration-500 ${processingStatus === 'MATCHING' || ['shortlisted','screened','rejected'].includes(processingStatus) ? 'bg-accent shadow-[0_0_10px_rgba(108,99,255,0.4)]' : 'bg-background'}`}></div>
              </div>
              <div className="flex gap-4">
                <button 
                  onClick={() => {
                    setShowUploadModal(false);
                    setExtractedData(null);
                    setMatchAnalysis(null);
                    setSelectedFile(null);
                    setIsProcessing(false);
                  }}
                  className="px-8 py-4 nm-button text-xs font-black uppercase tracking-widest text-muted hover:text-foreground"
                >
                  {extractedData ? "Close" : "Cancel"}
                </button>
                {!extractedData && (
                  <button 
                    onClick={handleUpload}
                    disabled={!selectedFile || isProcessing}
                    className="nm-button-primary !px-10 !py-4 !text-sm uppercase tracking-widest font-black disabled:opacity-50"
                  >
                    {isProcessing ? "Processing..." : "Parse Now"}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>

    {/* New Job Posting Modal */}
    <AnimatePresence>
      {showNewJobModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setShowNewJobModal(false)}
            className="absolute inset-0 bg-background/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 24 }}
            className="relative w-[560px] nm-card p-10 overflow-hidden"
          >
            <div className="flex items-center justify-between mb-10">
              <div>
                <h3 className="font-black text-foreground text-xl uppercase tracking-widest">New Job Posting</h3>
                <p className="text-xs text-muted font-bold mt-1">Saved to database · Used by AI agents</p>
              </div>
              <button onClick={() => setShowNewJobModal(false)} className="w-10 h-10 flex items-center justify-center nm-button !p-0 rounded-xl text-muted hover:text-accent transition-all">
                <Settings2 className="w-5 h-5 rotate-45" />
              </button>
            </div>

            <form onSubmit={handleCreateJob} className="space-y-5">
              <div>
                <label className="text-[10px] font-black text-muted uppercase tracking-widest block mb-2">Job Title *</label>
                <input type="text" placeholder="e.g. Senior Backend Engineer" value={newJobForm.title}
                  onChange={(e) => setNewJobForm(p => ({ ...p, title: e.target.value }))}
                  className="w-full nm-inset bg-background rounded-2xl py-4 px-6 text-sm text-foreground focus:outline-none placeholder:text-muted/40"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-muted uppercase tracking-widest block mb-2">Department</label>
                  <input type="text" placeholder="e.g. Engineering" value={newJobForm.department}
                    onChange={(e) => setNewJobForm(p => ({ ...p, department: e.target.value }))}
                    className="w-full nm-inset bg-background rounded-2xl py-4 px-6 text-sm text-foreground focus:outline-none placeholder:text-muted/40"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-muted uppercase tracking-widest block mb-2">Status</label>
                  <select value={newJobForm.status} onChange={(e) => setNewJobForm(p => ({ ...p, status: e.target.value }))}
                    className="w-full nm-inset bg-background rounded-2xl py-4 px-6 text-sm text-foreground focus:outline-none appearance-none cursor-pointer"
                  >
                    <option value="draft">Draft</option>
                    <option value="active">Active</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-muted uppercase tracking-widest block mb-2">Job Description</label>
                <textarea rows={4} placeholder="Describe the role, responsibilities, and ideal candidate..." value={newJobForm.description}
                  onChange={(e) => setNewJobForm(p => ({ ...p, description: e.target.value }))}
                  className="w-full nm-inset bg-background rounded-2xl py-4 px-6 text-sm text-foreground focus:outline-none placeholder:text-muted/40 resize-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-muted uppercase tracking-widest block mb-2">
                  Required Skills <span className="text-muted/50 normal-case font-medium">(comma-separated)</span>
                </label>
                <input type="text" placeholder="e.g. Python, React, PostgreSQL" value={newJobForm.requirements}
                  onChange={(e) => setNewJobForm(p => ({ ...p, requirements: e.target.value }))}
                  className="w-full nm-inset bg-background rounded-2xl py-4 px-6 text-sm text-foreground focus:outline-none placeholder:text-muted/40"
                />
                {newJobForm.requirements && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {newJobForm.requirements.split(',').map(r => r.trim()).filter(Boolean).map((r, i) => (
                      <span key={i} className="px-3 py-1 nm-inset rounded-full text-[10px] font-black text-accent uppercase tracking-wider">{r}</span>
                    ))}
                  </div>
                )}
              </div>

              {/* JD Document Upload */}
              <div>
                <label className="text-[10px] font-black text-muted uppercase tracking-widest block mb-2">
                  JD Document <span className="text-muted/50 normal-case font-medium">(PDF or DOCX — optional)</span>
                </label>
                <input
                  ref={jdFileRef}
                  type="file"
                  accept=".pdf,.docx"
                  className="hidden"
                  onChange={(e) => setJdFile(e.target.files[0] || null)}
                />
                {!jdFile ? (
                  <button
                    type="button"
                    onClick={() => jdFileRef.current?.click()}
                    className="w-full nm-inset rounded-2xl py-5 px-6 flex items-center justify-center gap-3 text-sm text-muted hover:text-accent transition-all group cursor-pointer"
                  >
                    <Upload className="w-4 h-4 group-hover:scale-110 transition-transform" />
                    <span className="font-bold">Click to upload JD file</span>
                  </button>
                ) : (
                  <div className="w-full nm-inset rounded-2xl py-4 px-6 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-accent flex-shrink-0" />
                      <span className="text-sm font-bold text-foreground truncate max-w-[280px]">{jdFile.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setJdFile(null); if (jdFileRef.current) jdFileRef.current.value = ''; }}
                      className="text-[10px] font-black text-muted hover:text-red-400 uppercase tracking-widest transition-colors flex-shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              {jobFormError && (
                <div className="p-4 nm-inset rounded-2xl bg-red-500/5 border border-red-500/10 text-red-500 text-[10px] font-black uppercase tracking-widest text-center">
                  {jobFormError}
                </div>
              )}

              <div className="flex justify-end gap-4 pt-4">
                <button type="button" onClick={() => setShowNewJobModal(false)}
                  className="px-8 py-4 nm-button text-xs font-black uppercase tracking-widest text-muted hover:text-foreground">
                  Cancel
                </button>
                <button type="submit" disabled={jobFormLoading}
                  className="nm-button-primary px-10 py-4 text-sm uppercase tracking-widest font-black disabled:opacity-50 flex items-center gap-2">
                  {jobFormLoading ? <Clock className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  {jobFormLoading ? 'Saving...' : 'Save Job'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  </motion.div>
  );
};

export default DashboardPage;
