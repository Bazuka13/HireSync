import { Cpu, Terminal, Code, Github } from "lucide-react";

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

export default Footer;
