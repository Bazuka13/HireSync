import { motion } from "motion/react";
import { Search, FileText, History, TrendingUp, Webhook } from "lucide-react";

const FeaturesSummary = () => {
  const features = [
    {
      title: "Autonomous Sourcing",
      desc: "Agent scours professional networks to identify passive talent matching your exact technical requirements.",
      icon: Search
    },
    {
      title: "Skill Verification",
      desc: "Automated technical assessments that adapt in real-time based on candidate responses.",
      icon: FileText
    },
    {
      title: "Seamless Sync",
      desc: "Coordinated interviews across multiple time zones automatically. Without back-and-forth emails.",
      icon: Search
    },
    {
      title: "Experience Audit",
      desc: "Logic-driven seniority adjustment that filters for real-world impact over simple tenure metrics.",
      icon: History
    },
    {
      title: "Velocity Insights",
      desc: "Real-time tracking of time to hire and cost-per-candidate across all departments.",
      icon: TrendingUp
    },
    {
      title: "Deep Integration",
      desc: "Connects instantly with your existing stack: Slack, Jira, Notion, and Greenhouse.",
      icon: Webhook
    }
  ];

  return (
    <section className="max-w-7xl mx-auto px-8 py-32 bg-background overflow-hidden">
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        className="text-center mb-20"
      >
        <h2 className="text-3xl md:text-4xl font-black text-foreground mb-4">
          Precision Engineered Features
        </h2>
        <p className="text-muted text-sm font-medium max-w-2xl mx-auto">
          Our multi-agent system handles the heavy lifting so your team can focus on the human side of hiring.
        </p>
      </motion.div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {features.map((f, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ y: -4, scale: 1.02 }}
            className="nm-card p-10 flex flex-col h-full group bg-[#FAFCFF] transition-all"
          >
            <div className="w-12 h-12 rounded-xl nm-well flex items-center justify-center mb-8 border border-white/50 bg-[#F0F5FA]">
              <f.icon className="text-accent w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-foreground mb-3">{f.title}</h3>
            <p className="text-muted text-xs leading-relaxed font-medium">
              {f.desc}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default FeaturesSummary;
