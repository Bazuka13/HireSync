import { useState } from "react";
import { motion } from "motion/react";
import { Cpu, Eye, EyeOff, Loader2 } from "lucide-react";

const LoginPage = ({ onSignUp, onLogin }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ email, password })
        });
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Login failed');
        }
        
        if (onLogin) onLogin(data.user);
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

          {error && (
              <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-sm font-bold text-center">
                  {error}
              </div>
          )}

          <div className="space-y-8">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-muted uppercase tracking-widest ml-1">Email Address</label>
              <input 
                type="email" 
                value={email}
                onChange={e => setEmail(e.target.value)}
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
                  value={password}
                  onChange={e => setPassword(e.target.value)}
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
              onClick={handleLogin}
              disabled={loading || !email || !password}
              className="w-full py-5 nm-button-primary bg-accent text-white font-black rounded-2xl uppercase tracking-widest text-xs transition-all mt-4 disabled:opacity-50 flex items-center justify-center"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign In"}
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

export default LoginPage;
