import { Cpu } from "lucide-react";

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

export default Navbar;
