import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Loader2 } from "lucide-react";

const SignUpPage = ({ onLogin, onComplete }) => {
  const [tab, setTab] = useState('company');
  const [companySize, setCompanySize] = useState('1-10');
  const [industry, setIndustry] = useState('Technology');
  const [primaryUseCase, setPrimaryUseCase] = useState('Job Search');
  
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    // Explicitly mapping all payload elements rigorously
    const payload = {
        email,
        password,
        role: tab,
        full_name: fullName || companyName, // satisfy backend strict schema
        ...(tab === 'company' && {
            company_name: companyName,
            company_size: companySize,
            company_industry: industry
        }),
        ...(tab === 'developer' && {
            primary_use_case: primaryUseCase
        })
    };

    try {
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(payload)
        });
        const data = await response.json();
        
        if (!response.ok) {
            console.error("Registration validation failed:", data.details || data.error);
            // If it's a validation error, try to extract the specific field error
            let msg = data.error || 'Registration failed';
            if (data.details) {
               const firstField = Object.keys(data.details)[0];
               const firstError = data.details[firstField][0];
               msg = `${firstField}: ${firstError}`;
            }
            throw new Error(msg);
        }
        
        if (onComplete) onComplete(data.user);
    } catch (err) {
        setError(err.message);
    } finally {
        setLoading(false);
    }
  };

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
              onClick={() => { setTab('company'); setError(''); }}
              className={`px-10 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${tab === 'company' ? 'nm-card text-accent' : 'text-muted hover:text-foreground'}`}
            >
              Companies
            </button>
            <button 
              onClick={() => { setTab('developer'); setError(''); }}
              className={`px-10 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${tab === 'developer' ? 'nm-card text-accent' : 'text-muted hover:text-foreground'}`}
            >
              Developers
            </button>
          </div>
        </div>

        {error && (
            <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-sm font-bold text-center">
                {error}
            </div>
        )}

        {tab === 'company' ? (
          <div className="space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Company Name</label>
                <input type="text" value={companyName} onChange={e => setCompanyName(e.target.value)} placeholder="Acme Inc." className="w-full nm-inset-deep bg-background rounded-xl px-5 py-4 text-foreground font-bold focus:outline-none transition-all" />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Representative Name</label>
                <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Jane Doe" className="w-full nm-inset-deep bg-background rounded-xl px-5 py-4 text-foreground font-bold focus:outline-none transition-all" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Work Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="hr@acme.com" className="w-full nm-inset-deep bg-background rounded-xl px-5 py-4 text-foreground font-bold focus:outline-none transition-all" />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Password</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="w-full nm-inset-deep bg-background rounded-xl px-5 py-4 text-foreground font-bold focus:outline-none transition-all" />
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
                <select value={industry} onChange={e => setIndustry(e.target.value)} className="w-full nm-inset-deep bg-background rounded-xl px-5 py-4 text-foreground font-bold focus:outline-none appearance-none">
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
              onClick={handleSubmit} 
              disabled={loading || !companyName || !email || !password}
              className="w-full py-6 nm-button-primary bg-accent text-white font-black rounded-2xl uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Create Company Account <ArrowRight className="w-5 h-5 font-black" /></>}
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
              <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} placeholder="John Doe" className="w-full nm-inset-deep bg-background rounded-xl px-5 py-4 text-foreground font-bold focus:outline-none transition-all" />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Email Address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="john@example.com" className="w-full nm-inset-deep bg-background rounded-xl px-5 py-4 text-foreground font-bold focus:outline-none transition-all" />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="w-full nm-inset-deep bg-background rounded-xl px-5 py-4 text-foreground font-bold focus:outline-none transition-all" />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Primary Use Case</label>
              <div className="relative">
                <select value={primaryUseCase} onChange={e => setPrimaryUseCase(e.target.value)} className="w-full nm-inset-deep bg-background rounded-xl px-5 py-4 text-foreground font-bold focus:outline-none appearance-none">
                  <option>Job Search</option>
                  <option>Freelancing</option>
                  <option>Open Source</option>
                  <option>Networking</option>
                </select>
                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-muted">
                  <ArrowRight className="w-4 h-4 rotate-90" />
                </div>
              </div>
            </div>

            <button 
              onClick={handleSubmit} 
              disabled={loading || !fullName || !email || !password}
              className="w-full py-6 nm-button-primary bg-accent text-white font-black rounded-2xl uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Create Developer Account <ArrowRight className="w-5 h-5 font-black" /></>}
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

export default SignUpPage;
