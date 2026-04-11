import { motion } from "motion/react";
import { Cpu, Layers, Check } from "lucide-react";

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

export default TechEcosystem;
