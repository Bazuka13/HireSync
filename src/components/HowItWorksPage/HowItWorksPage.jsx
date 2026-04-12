import { motion } from "motion/react";
import { Upload, Database, Workflow, CheckCircle2 } from "lucide-react";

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
            desc: "Specialized validation agents debate candidate viability. One focuses on technical fit, another on seniority, and a third ensures integrity audit.",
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

export default HowItWorksPage;
