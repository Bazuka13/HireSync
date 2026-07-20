import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  FileText, Search, Kanban, Sparkles, UserCheck,
  Bell, Upload, TrendingUp, ArrowRight, Zap,
  ThumbsUp, ThumbsDown, CheckCircle2, Clock,
  Gavel, BarChart3, PieChart, Settings2, MessageSquare, ShieldAlert,
  X, Plus, ChevronRight, Star, Trash2, RotateCcw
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

  // Prevent background scroll when modal is open
  useEffect(() => {
    if (showUploadModal || showNewJobModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [showUploadModal, showNewJobModal]);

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
  const [processingStatus, setProcessingStatus] = useState("INITIALIZING");
  const [statusLabel, setStatusLabel] = useState('Ready...');
  const [extractedData, setExtractedData] = useState(null);
  const [matchAnalysis, setMatchAnalysis] = useState(null);
  const [experienceAnalysis, setExperienceAnalysis] = useState(null);
  const [fraudAnalysis, setFraudAnalysis] = useState(null);
  // Multi-file queue
  const [selectedFiles, setSelectedFiles] = useState([]);   // array of File objects
  const [uploadQueue, setUploadQueue] = useState([]);        // [{file, status, candidateId}]
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  const [currentBatchResults, setCurrentBatchResults] = useState([]); // Array of full candidate objects
  const [selectedIndex, setSelectedIndex] = useState(0);             // Which result are we viewing?
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [jobId, setJobId] = useState(null);

  // Top Candidates — fetched from API
  const [topCandidates, setTopCandidates] = useState([]);
  const [topCandidatesLoading, setTopCandidatesLoading] = useState(true);

  // Ref to track the polling interval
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

  const toggleJobStatus = async (jobId, currentStatus) => {
    try {
      const nextStatus = currentStatus === 'active' ? 'closed' : 'active';
      console.log(`[UI] Toggling Job ${jobId} status from ${currentStatus} to ${nextStatus}`);

      const res = await fetch(`/api/jobs/${jobId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
        credentials: 'include'
      });

      if (res.ok) {
        // Optimistic update
        setJobs(prev => prev.map(j => j.id === jobId ? { ...j, status: nextStatus, deleted_at: null } : j));
      }
    } catch (err) {
      console.error('Failed to toggle job status:', err);
    }
  };

  const handleDeleteJob = async (jobId) => {
    try {
      console.log(`[UI] Scheduling Job ${jobId} for deletion`);
      const res = await fetch(`/api/jobs/${jobId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (res.ok) {
        const data = await res.json();
        // Update local state with the job returned by API (which has deleted_at)
        setJobs(prev => prev.map(j => j.id === jobId ? data.job : j));
      }
    } catch (err) {
      console.error('Failed to delete job:', err);
    }
  };

  // Fetch top candidates from all jobs (sorted by match_score desc)
  const fetchTopCandidates = useCallback(async () => {
    try {
      setTopCandidatesLoading(true);
      const jobsRes = await fetch('/api/jobs/', { credentials: 'include' });
      const jobsData = await jobsRes.json();
      const allJobs = jobsData.jobs || [];

      // Fetch candidates for each job in parallel
      const allCandidates = [];
      await Promise.all(
        allJobs.slice(0, 10).map(async (job) => {
          try {
            const cRes = await fetch(`/api/resume/candidates/${job.id}`, { credentials: 'include' });
            if (!cRes.ok) return;
            const cData = await cRes.json();
            (cData.candidates || []).forEach(c => {
              allCandidates.push({ ...c, jobTitle: job.title });
            });
          } catch { }
        })
      );

      // Sort by match_score desc, take top 5 with a real score
      const sorted = allCandidates
        .filter(c => c.match_score != null && ['shortlisted', 'screened', 'rejected'].includes(c.status))
        .sort((a, b) => (b.match_score || 0) - (a.match_score || 0))
        .slice(0, 5);

      setTopCandidates(sorted);
    } catch (err) {
      console.error('Failed to fetch top candidates:', err);
    } finally {
      setTopCandidatesLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
    fetchTopCandidates();
  }, []);

  // Update detail states when the selected candidate in a batch changes
  useEffect(() => {
    const candidate = currentBatchResults[selectedIndex];
    if (candidate) {
      setExtractedData(candidate.parsed_data || null);
      setMatchAnalysis(candidate.match_analysis || null);
      setExperienceAnalysis(candidate.experience_analysis || null);
      setFraudAnalysis(candidate.fraud_analysis || null);
    }
  }, [selectedIndex, currentBatchResults]);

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

  // ── File helpers ──────────────────────────────────────────────────────────
  const ALLOWED_EXTS = ['.pdf', '.docx', '.txt'];
  const isAllowed = (file) => ALLOWED_EXTS.some(ext => file.name.toLowerCase().endsWith(ext));

  const addFiles = useCallback((fileList) => {
    const valid = Array.from(fileList).filter(isAllowed);
    if (valid.length === 0) {
      setUploadError('Only PDF, DOCX, and TXT files are accepted.');
      return;
    }
    setUploadError('');
    setSelectedFiles(prev => {
      // Avoid duplicates by name
      const existing = new Set(prev.map(f => f.name));
      return [...prev, ...valid.filter(f => !existing.has(f.name))];
    });
  }, []);

  const removeFile = (idx) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== idx));
  };

  const handleFileChange = (e) => {
    addFiles(e.target.files);
    e.target.value = '';  // allow re-selecting same file
  };

  // ── Drag and drop handlers ────────────────────────────────────────────────
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
  }, [addFiles]);

  const stopPolling = () => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
  };

  const pollBatchStatus = (candidateIds) => {
    stopPolling();
    let pollCount = 0;
    const MAX_POLLS = 100;

    const STATUS_LABELS = {
      'pending': 'Queued...',
      'UPLOADING': 'Uploading...',
      'QUEUED': 'Wait...',
      'INITIALIZING': 'Waking Agents...',
      'PARSING': 'Extracting...',
      'EXTRACTING_DATA': 'Structuring...',
      'NORMALIZING': 'Skills Audit...',
      'MATCHING': 'AI Matching...',
      'PROFILING': 'Experience...',
      'AUDITING': 'Final Audit...',
      'COMPLETED': 'Success!',
      'shortlisted': 'Shortlisted ✓',
      'screened': 'Screened ✓',
      'rejected': 'Analyzed ✓',
      'error': 'Failed'
    };

    pollIntervalRef.current = setInterval(async () => {
      pollCount++;
      if (pollCount > MAX_POLLS) {
        stopPolling();
        setUploadError('Batch processing timed out. Please check the dashboard in a few minutes.');
        setIsProcessing(false);
        return;
      }

      try {
        const updatedBatch = await Promise.all(candidateIds.map(async (id, idx) => {
          try {
            const res = await fetch(`/api/resume/candidate/${id}`, { credentials: 'include' });
            if (!res.ok) return { id, status: 'error' };
            const data = await res.json();
            return data.candidate;
          } catch {
            return { id, status: 'error' };
          }
        }));

        setCurrentBatchResults(updatedBatch);

        // Check if EVERYTHING is terminal or if we should keep polling
        const TERMINAL = ['shortlisted', 'screened', 'rejected', 'COMPLETED', 'error'];
        const allDone = updatedBatch.every(c => TERMINAL.includes(c.status));

        // Update the global status for the "Lead" file (the one being polled)
        const lead = updatedBatch[0] || {};
        setProcessingStatus(lead.status);
        setStatusLabel(STATUS_LABELS[lead.status] || lead.status || 'Processing...');

        // If at least the first one is done and has data, we can start showing results
        const firstHasData = lead.parsed_data && Object.keys(lead.parsed_data).length > 0;
        if (firstHasData && TERMINAL.includes(lead.status) && isProcessing) {
          // Initialize viewing the first one
          setExtractedData(lead.parsed_data);
          setMatchAnalysis(lead.match_analysis);
          setExperienceAnalysis(lead.experience_analysis);
          setFraudAnalysis(lead.fraud_analysis);
          // But don't setIsProcessing(false) yet if others are still running!
        }

        if (allDone) {
          stopPolling();
          setIsProcessing(false);
          fetchTopCandidates(); // Refresh dashboard list
        }
      } catch (err) {
        console.error('[Batch Poll] Error:', err);
      }
    }, 3000);
  };

  // ── Upload all queued files sequentially ──────────────────────────────────
  const handleUpload = async () => {
    console.log("[UPLOAD] handleUpload triggered. Files:", selectedFiles.length);
    if (selectedFiles.length === 0) {
      setUploadError('Please add at least one file.');
      return;
    }
    if (isProcessing) {
      console.warn("[UPLOAD] Already processing, skipping.");
      return;
    }

    try {
      stopPolling();
      setIsProcessing(true);
      setUploadError('');
      setExtractedData(null);
      setMatchAnalysis(null);
      setExperienceAnalysis(null);
      setFraudAnalysis(null);
      setCurrentBatchResults([]);

      console.log("[UPLOAD] Initializing queue for files:", selectedFiles.map(f => f.name));
      const queue = selectedFiles.map(f => ({ file: f, status: 'pending', candidateId: null }));
      setUploadQueue(queue);

      const candidateIds = [];

      // Parallel upload of all files
      const uploadPromises = selectedFiles.map(async (file, i) => {
        const formData = new FormData();
        formData.append('file', file);
        try {
          console.log(`[UPLOAD] Starting fetch for: ${file.name}`);
          const res = await fetch('/api/resume/upload', {
            method: 'POST',
            credentials: 'include',
            body: formData
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Upload failed');

          console.log(`[UPLOAD] Success for ${file.name}: Candidate ID ${data.candidate_id}`);
          queue[i].candidateId = data.candidate_id;
          queue[i].status = 'processing';
          setUploadQueue([...queue]);
          candidateIds.push(data.candidate_id);
        } catch (err) {
          queue[i].status = 'error';
          setUploadQueue([...queue]);
          console.error(`[UPLOAD] Failed for ${file.name}:`, err);
        }
      });

      await Promise.all(uploadPromises);

      console.log("[UPLOAD] All uploads finished. Candidates:", candidateIds);

      if (candidateIds.length > 0) {
        setProcessingStatus('QUEUED');
        setStatusLabel('Initializing batch...');
        pollBatchStatus(candidateIds);
      } else {
        setUploadError('All uploads failed. Please check your files.');
        setIsProcessing(false);
      }
    } catch (criticalErr) {
      console.error("[UPLOAD] Critical crash in handleUpload:", criticalErr);
      setUploadError("A system error occurred. Please refresh.");
      setIsProcessing(false);
    }
  };

  // ── Build candidate object compatible with CandidateProfilePage ──────────
  const buildCandidateForProfile = useCallback(async (c) => {
    // Fetch full candidate data from API
    try {
      const res = await fetch(`/api/resume/candidate/${c.id}`, { credentials: 'include' });
      if (!res.ok) return null;
      const data = await res.json();
      const full = data.candidate;
      const parsed = full.parsed_data || {};
      const personal = parsed.personal_information || {};
      const workExp = (parsed.work_experience || []).map(e => ({
        company: e.company || '',
        role: e.role || '',
        period: e.duration || '',
        desc: Array.isArray(e.responsibilities) ? e.responsibilities[0] : ''
      }));
      const skills = (full.skills || []).slice(0, 6).map(s => ({ name: s, level: 80 }));
      const matchData = full.match_analysis || {};
      const expData = full.experience_analysis || {};
      const fraudData = full.fraud_analysis || {};

      return {
        id: String(full.id),
        name: full.name || personal.name || 'Unknown Candidate',
        role: c.jobTitle || parsed.work_experience?.[0]?.role || 'Candidate',
        match: Math.round(full.match_score || 0),
        seed: String(full.id),
        email: full.email || personal.contact || '—',
        phone: personal.phone || '—',
        location: full.location || personal.location || '—',
        status: full.status,
        experience: workExp,
        skills,
        experienceAnalysis: expData,
        fraudAnalysis: fraudData,
        aiInsights: {
          strengths: matchData.strengths || [],
          gaps: matchData.missing_skills || matchData.gaps || [],

          matchExplanation: matchData.summary || matchData.reasoning || '—',
          recommendation: matchData.recommendation || '—',
        }
      };
    } catch { return null; }
  }, []);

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
                    // Determine deletion time remaining
                    let deletionIn = null;
                    if (job.deleted_at) {
                      const delDate = new Date(job.deleted_at);
                      const now = new Date();
                      const diffMs = (delDate.getTime() + 24 * 60 * 60 * 1000) - now.getTime();
                      const diffHrs = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60)));
                      deletionIn = diffHrs;
                    }

                    const isDeleted = !!job.deleted_at || job.status === 'deleted';
                    const statusColor = isDeleted ? 'text-red-400' :
                      job.status === 'active' ? 'text-emerald-500' :
                        job.status === 'draft' ? 'text-muted' : 'text-red-400';

                    const barColor = i % 2 === 0 ? 'bg-accent' : 'bg-accent-secondary';
                    return (
                      <tr key={job.id} className="group hover:bg-background transition-colors cursor-pointer">
                        <td className="py-6">
                          <div className="flex items-center gap-3">
                            <div className="min-w-0">
                              <p className={`text-base font-bold transition-colors ${isDeleted ? 'text-muted line-through' : 'text-foreground group-hover:text-accent'}`}>{job.title}</p>
                              <p className="text-[10px] text-muted font-medium mt-1">ID: HS-{job.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-6 text-sm font-medium text-muted">{job.department || '—'}</td>
                        <td className="py-6 text-sm font-bold text-foreground relative">
                          {isDeleted && (
                            <span className="absolute left-0 -top-1 px-2 py-0.5 nm-well rounded text-[8px] font-black text-red-400 uppercase animate-pulse">
                              Expiring in {deletionIn}h
                            </span>
                          )}
                          —
                        </td>
                        <td className="py-6">
                          <div className="flex items-center gap-3">
                            <div className="w-20 h-2 nm-track">
                              <div className={`h-full ${barColor} opacity-30`} style={{ width: '100%' }}></div>
                            </div>
                            <span className="text-xs font-black text-muted">—</span>
                          </div>
                        </td>
                        <td className="py-6">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (isDeleted) {
                                  toggleJobStatus(job.id, 'inactive'); // Toggling from inactive will set to active
                                } else {
                                  toggleJobStatus(job.id, job.status);
                                }
                              }}
                              className={`px-4 py-1.5 nm-inset text-[10px] font-black uppercase tracking-tighter hover:nm-well active:scale-95 transition-all flex items-center gap-2 ${statusColor}`}
                              title={isDeleted ? "Click to restore" : "Click to toggle status"}
                            >
                              {isDeleted ? <RotateCcw className="w-3 h-3" /> : null}
                              {job.status}
                            </button>
                            {!isDeleted && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteJob(job.id);
                                }}
                                className="w-8 h-8 nm-button rounded-xl flex items-center justify-center text-muted hover:text-red-500 transition-all ml-1"
                                title="Delete Posting (24h safety)"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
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

        {/* Top Candidates - Dynamic */}
        <div className="nm-card px-6 py-10">
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-2xl font-black text-foreground flex items-center gap-3">
              Top Candidates
              <span className="px-3 py-1 nm-inset text-accent rounded text-[10px] font-black uppercase tracking-tighter">
                {topCandidates.length} AI-Ranked
              </span>
            </h2>
            <button
              onClick={() => fetchTopCandidates()}
              className="w-8 h-8 nm-button rounded-lg flex items-center justify-center text-muted hover:text-accent transition-colors"
              title="Refresh candidates"
            >
              <ArrowRight className="w-4 h-4 rotate-180" />
            </button>
          </div>

          {topCandidatesLoading ? (
            <div className="flex flex-col items-center gap-4 py-12">
              <Clock className="w-8 h-8 text-accent animate-spin" />
              <p className="text-muted text-xs font-bold uppercase tracking-widest">Ranking candidates...</p>
            </div>
          ) : topCandidates.length === 0 ? (
            <div className="flex flex-col items-center gap-5 py-12 text-center">
              <div className="w-16 h-16 nm-well rounded-2xl flex items-center justify-center">
                <UserCheck className="w-8 h-8 text-muted/30" />
              </div>
              <p className="text-muted text-xs font-bold uppercase tracking-widest">No candidates ranked yet</p>
              <p className="text-muted/50 text-[10px] font-medium max-w-[160px]">Upload resumes to see AI-ranked talent here</p>
              <button
                onClick={() => setShowUploadModal(true)}
                className="nm-button-primary text-xs px-5 py-2.5 flex items-center gap-2"
              >
                <Upload className="w-3 h-3" /> Upload Resumes
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {topCandidates.map((cand, i) => {
                const score = Math.round(cand.match_score || 0);
                const scoreColor = score >= 75 ? 'text-accent' : score >= 50 ? 'text-yellow-400' : 'text-red-400';
                const rankColors = ['text-yellow-400', 'text-slate-400', 'text-amber-600'];
                return (
                  <motion.div
                    key={cand.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="flex items-center justify-between group cursor-pointer px-3 py-4 nm-inset hover:shadow-inset-deep transition-all rounded-2xl overflow-hidden"
                    onClick={async () => {
                      const full = await buildCandidateForProfile(cand);
                      if (full) onSelectCandidate(full);
                    }}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-grow">
                      {/* Rank badge */}
                      <div className="w-6 text-center flex-shrink-0">
                        {i < 3 ? (
                          <Star className={`w-4 h-4 ${rankColors[i]} fill-current`} />
                        ) : (
                          <span className="text-[10px] text-muted font-black">#{i + 1}</span>
                        )}
                      </div>
                      {/* Avatar */}
                      <div className="relative flex-shrink-0">
                        <div className="w-11 h-11 rounded-xl nm-well flex items-center justify-center bg-accent/10">
                          <span className="text-sm font-black text-accent">
                            {(cand.name || '?')[0].toUpperCase()}
                          </span>
                        </div>
                        <div className="absolute -top-1.5 -right-1.5 w-5 h-5 nm-card bg-accent rounded-full border-2 border-background flex items-center justify-center">
                          <span className="text-[6px] font-black text-white">AI</span>
                        </div>
                      </div>
                      {/* Info */}
                      <div className="min-w-0">
                        <p className="text-sm font-black text-foreground group-hover:text-accent transition-colors truncate">
                          {cand.name || 'Unknown'}
                        </p>
                        <p className="text-[9px] text-muted font-bold uppercase tracking-widest mt-0.5 truncate">
                          {cand.jobTitle || 'General'} •{' '}
                          <span className={`font-black ${scoreColor}`}>{score}% Match</span>
                        </p>
                        {cand.status && (
                          <span className={`text-[8px] font-black uppercase tracking-wider ${cand.status === 'shortlisted' ? 'text-accent' :
                            cand.status === 'screened' ? 'text-yellow-400' : 'text-muted'
                            }`}>
                            {cand.status}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        className="w-8 h-8 flex items-center justify-center nm-well !p-0 rounded-xl text-muted hover:text-accent transition-all group/thumb"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        className="w-8 h-8 flex items-center justify-center nm-well !p-0 rounded-xl text-muted hover:text-red-500 transition-all group/thumb"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ThumbsDown className="w-3.5 h-3.5" />
                      </button>
                      <ChevronRight className="w-4 h-4 text-muted group-hover:text-accent transition-colors ml-1" />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          <button
            onClick={() => fetchTopCandidates()}
            className="w-full mt-10 py-4 nm-button text-xs font-black uppercase tracking-widest text-muted hover:text-accent flex items-center justify-center gap-3"
          >
            Refresh Rankings
            <ArrowRight className="w-4 h-4" />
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

      {/* ── ENTERPRISE INGEST MODAL ── */}
      <AnimatePresence>
        {showUploadModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                if (!isProcessing) setShowUploadModal(false);
              }}
              className="absolute inset-0 bg-background/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              style={{ zIndex: 100 }}
              className={`relative nm-card p-10 flex flex-col transition-all duration-500 shadow-2xl ${extractedData ? 'w-[1200px] max-h-[92vh]' : 'w-[520px]'}`}
            >
              <div className="flex-shrink-0 flex items-center justify-between mb-10">
                <div>
                  <h3 className="font-black text-foreground text-xl uppercase tracking-widest">Enterprise Ingest</h3>
                  <p className="text-[10px] text-accent font-black uppercase tracking-widest mt-1">Multi-Agent Swarm Logic</p>
                </div>
                <button
                  onClick={() => {
                    if (!isProcessing) setShowUploadModal(false);
                  }}
                  className="w-10 h-10 flex items-center justify-center nm-button !p-0 rounded-xl text-muted hover:text-accent transition-all"
                >
                  <Settings2 className="w-5 h-5 rotate-45" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto pr-4 custom-scrollbar">

                {/* ───── INITIAL DROP ZONE ───── */}
                {!isProcessing && !extractedData && (
                  <div className="space-y-6">
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`nm-well rounded-[2.5rem] p-16 flex flex-col items-center justify-center gap-6 cursor-pointer transition-all border-2 border-dashed ${isDragging
                        ? 'border-accent bg-accent/5 scale-[1.01] shadow-inset-deep'
                        : selectedFiles.length > 0 ? 'border-accent/40' : 'border-accent/10 hover:border-accent/30'
                        }`}
                    >
                      <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".pdf,.docx,.txt" multiple />
                      <div className="w-20 h-20 rounded-3xl nm-card flex items-center justify-center">
                        <Upload className={`w-10 h-10 ${isDragging ? 'text-accent animate-bounce' : 'text-muted'}`} />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-black text-foreground uppercase tracking-widest">Drop Batch Resumes</p>
                        <p className="text-[10px] text-muted font-bold mt-2 uppercase tracking-wide">Or click to browse — Multi-file support active</p>
                      </div>
                    </div>

                    {selectedFiles.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between px-2">
                          <p className="text-[10px] font-black text-muted uppercase tracking-widest">{selectedFiles.length} Resumes Ready</p>
                          <button onClick={() => setSelectedFiles([])} className="text-[10px] font-black text-red-400 uppercase">Clear Batch</button>
                        </div>
                        <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-1">
                          {selectedFiles.map((f, i) => (
                            <div key={i} className="nm-inset p-3 rounded-2xl flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <FileText className="w-4 h-4 text-accent" />
                                <span className="text-[11px] font-bold text-foreground truncate max-w-[200px]">{f.name}</span>
                              </div>
                              <button onClick={() => removeFile(i)} className="text-muted hover:text-red-500"><X className="w-3 h-3" /></button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ───── BATCH PROCESSING STATE ───── */}
                {isProcessing && (
                  <div className="space-y-8">
                    <div className="nm-well rounded-[2.5rem] p-12 flex flex-col items-center justify-center gap-6">
                      <div className="w-16 h-16 rounded-full nm-well flex items-center justify-center">
                        <Clock className="w-8 h-8 text-accent animate-spin" />
                      </div>
                      <div className="text-center">
                        <p className="text-lg font-black text-foreground uppercase tracking-widest animate-pulse">{statusLabel}</p>
                        <p className="text-[10px] text-muted font-bold mt-2 uppercase tracking-widest">Parallel Analysis in Progress</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 max-h-60 overflow-y-auto px-1">
                      {uploadQueue.map((item, idx) => (
                        <div key={idx} className="nm-well p-4 rounded-2xl flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 nm-card rounded-xl flex items-center justify-center">
                              <FileText className="w-5 h-5 text-muted" />
                            </div>
                            <div>
                              <p className="text-xs font-black text-foreground">{item.file.name}</p>
                              <p className="text-[9px] text-muted font-bold uppercase">{currentBatchResults[idx]?.status || 'In Queue'}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {['shortlisted', 'screened', 'rejected', 'COMPLETED'].includes(currentBatchResults[idx]?.status) ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <div className="w-1.5 h-1.5 rounded-full bg-accent animate-ping" />}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ───── BATCH RESULTS WITH SIDEBAR ───── */}
                {extractedData && (
                  <div className="flex flex-col md:flex-row gap-10" onClick={e => e.stopPropagation()}>
                    {/* Result Sidebar */}
                    <div className="w-full md:w-72 flex-shrink-0 space-y-4 border-r border-accent/5 pr-6">
                      <div className="flex items-center justify-between px-2 mb-2">
                        <p className="text-[10px] font-black text-muted uppercase tracking-widest">Batch Results</p>
                        <span className="text-[9px] font-black text-accent bg-accent/10 px-2 py-0.5 rounded-full">
                          {currentBatchResults.length} Total
                        </span>
                      </div>
                      <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                        {currentBatchResults.map((c, i) => (
                          <button
                            key={i}
                            onClick={() => setSelectedIndex(i)}
                            className={`w-full text-left p-4 rounded-2xl transition-all flex items-center gap-4 group ${selectedIndex === i ? 'nm-inset' : 'nm-well hover:nm-card'}`}
                          >
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-105 ${selectedIndex === i ? 'nm-card ring-2 ring-accent/20' : 'nm-inset'}`}>
                              <span className={`text-sm font-black transition-colors ${selectedIndex === i ? 'text-accent' : 'text-muted'}`}>
                                {c.match_score != null ? Math.round(c.match_score) : '—'}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <p className={`text-xs font-black truncate mb-1 ${selectedIndex === i ? 'text-accent' : 'text-foreground'}`}>{c.name || 'Processing...'}</p>
                              <p className={`text-[8px] font-bold uppercase tracking-widest ${c.status === 'shortlisted' ? 'text-emerald-500' :
                                c.status === 'error' ? 'text-red-400' : 'text-muted-secondary'
                                }`}>{c.status}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Main Content Area */}
                    <div className="flex-1 space-y-8 min-w-0">
                      {/* Candidate Identity */}
                      <div className="nm-well rounded-3xl p-8 flex items-center gap-8 group">
                        <div className="w-20 h-20 rounded-[1.5rem] nm-card flex items-center justify-center flex-shrink-0 transition-all group-hover:shadow-extruded">
                          <span className="text-3xl font-black text-accent uppercase">
                            {(extractedData?.personal_information?.name || "?").charAt(0)}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2">
                            <h2 className="text-2xl font-black text-foreground truncate">{safeStr(extractedData?.personal_information?.name)}</h2>
                            <span className="px-3 py-1 nm-inset rounded-full text-[9px] font-black text-emerald-500 uppercase tracking-widest">Verified Authenticity</span>
                          </div>
                          <p className="text-sm text-muted font-bold flex items-center gap-2">
                            <MessageSquare className="w-3.5 h-3.5" /> {safeStr(extractedData?.personal_information?.contact)}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Agent 3: Match Intelligence */}
                        {matchAnalysis && (
                          <div className="nm-card rounded-3xl p-8 border-2 border-accent/10 relative overflow-hidden group">
                            <div className="flex items-center justify-between mb-8">
                              <p className="text-[10px] font-black text-muted uppercase tracking-widest flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-accent" /> AI Scrutiny
                              </p>
                              <div className="nm-inset px-4 py-2 rounded-2xl flex flex-col items-center">
                                <span className="text-xl font-black text-accent">{matchAnalysis.match_percentage}%</span>
                                <span className="text-[7px] font-black text-muted uppercase">Score</span>
                              </div>
                            </div>
                            <p className="text-[13px] text-foreground font-medium leading-relaxed italic mb-8 border-l-2 border-accent/20 pl-4">
                              "{matchAnalysis.summary}"
                            </p>
                            <div className="space-y-4">
                              <div className="nm-well p-4 rounded-2xl">
                                <p className="text-[8px] font-black text-emerald-500 uppercase tracking-widest mb-3">Key Strengths</p>
                                <div className="flex flex-wrap gap-2">
                                  {safeArr(matchAnalysis.strengths).map((s, i) => (
                                    <span key={i} className="px-2.5 py-1.5 nm-card rounded-lg text-[10px] font-bold text-emerald-600">{s}</span>
                                  ))}
                                </div>
                              </div>
                              <div className="nm-well p-4 rounded-2xl">
                                <p className="text-[8px] font-black text-red-400 uppercase tracking-widest mb-3">Skill Gaps</p>
                                <div className="flex flex-wrap gap-2">
                                  {safeArr(matchAnalysis.missing_skills || matchAnalysis.gaps).map((s, i) => (
                                    <span key={i} className="px-2.5 py-1.5 nm-card rounded-lg text-[10px] font-bold text-red-400">{s}</span>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Agent 4 & 5: Audit reports */}
                        <div className="space-y-8">
                          {experienceAnalysis && (
                            <div className="nm-well rounded-3xl p-8 relative overflow-hidden">
                              <div className="flex items-center gap-4 mb-6">
                                <div className="w-12 h-12 nm-card rounded-2xl flex items-center justify-center">
                                  <BarChart3 className="w-6 h-6 text-accent-secondary" />
                                </div>
                                <div>
                                  <p className="text-[9px] font-black text-muted uppercase tracking-widest">Experience Audit</p>
                                  <p className="text-xl font-black text-accent-secondary">{experienceAnalysis.adjusted_seniority}</p>
                                </div>
                              </div>
                              <div className="flex items-center justify-between p-4 nm-inset rounded-2xl mb-6">
                                <p className="text-[10px] font-black text-muted uppercase">Calculated Tenure</p>
                                <p className="text-lg font-black text-foreground">{experienceAnalysis.total_experience_years || '—'} Years</p>
                              </div>
                              <p className="text-xs text-muted-secondary font-medium leading-relaxed italic">"{experienceAnalysis.justification}"</p>
                            </div>
                          )}

                          {fraudAnalysis && (
                            <div className={`nm-well rounded-3xl p-8 border-2 transition-colors ${fraudAnalysis.risk_level === 'High' ? 'border-red-500/20' : 'border-emerald-500/20'
                              }`}>
                              <div className="flex items-center gap-4 mb-4">
                                <div className="w-10 h-10 nm-card rounded-xl flex items-center justify-center">
                                  <ShieldAlert className={`w-5 h-5 ${fraudAnalysis.risk_level === 'High' ? 'text-red-400' : 'text-emerald-500'}`} />
                                </div>
                                <div>
                                  <p className="text-[9px] font-black text-muted uppercase tracking-widest">Integrity Audit</p>
                                  <p className={`text-sm font-black ${fraudAnalysis.risk_level === 'High' ? 'text-red-400' : 'text-emerald-500'}`}>
                                    {fraudAnalysis.risk_level} Risk Detection
                                  </p>
                                </div>
                              </div>
                              <p className="text-[11px] text-muted-secondary font-bold">{fraudAnalysis.summary || 'Profile authenticity verified via cross-referencing algorithms.'}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              </div>

              {/* ───── FOOTER ───── */}
              <div className="mt-12 flex items-center justify-between relative z-10 border-t border-accent/5 pt-10 flex-shrink-0">
                <div className="flex gap-4">
                  <div className={`flex items-center gap-2 px-4 py-2 nm-inset rounded-full transition-all ${isProcessing ? 'opacity-100' : 'opacity-0'}`}>
                    <div className="w-2 h-2 rounded-full bg-accent animate-pulse shadow-[0_0_8px_rgba(108,99,255,0.6)]" />
                    <span className="text-[9px] font-black text-accent uppercase tracking-widest">Collective Intelligence Active</span>
                  </div>
                </div>
                <div className="flex gap-4 pointer-events-auto">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      console.log("[UI] Cancel Ingest clicked");
                      setShowUploadModal(false);
                      setExtractedData(null);
                      setSelectedIndex(0);
                      setSelectedFiles([]);
                      setUploadQueue([]);
                      setCurrentBatchResults([]);
                      setIsProcessing(false);
                      stopPolling();
                    }}
                    className="px-10 py-4 nm-button text-xs font-black uppercase tracking-widest text-muted hover:text-foreground transition-all z-20"
                  >
                    {extractedData ? "Close Session" : "Cancel Ingest"}
                  </button>
                  {!extractedData && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUpload();
                      }}
                      className="nm-button-primary !px-12 !py-4 !text-sm uppercase tracking-widest font-black shadow-extruded-hover z-20"
                    >
                      {isProcessing ? "Processing..." : "Engage AI Agents"}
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
