import { motion } from "motion/react";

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

export default CTA;
