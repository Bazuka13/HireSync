import { motion } from "motion/react";
import { 
  Zap, Sparkles, CheckCircle2, MessageSquare,
  Infinity as InfinityIcon
} from "lucide-react";

const PricingPage = () => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="pt-40 pb-20 max-w-7xl mx-auto px-8 bg-background min-h-screen"
  >
    <section className="text-center mb-32 relative">
      <div className="inline-block px-6 py-2 mb-8 nm-inset text-accent-secondary text-[10px] font-black tracking-widest uppercase">
        Pricing Plans
      </div>
      <h1 className="text-7xl md:text-8xl font-black text-foreground tracking-tight mb-8">
        Scalable <span className="text-accent">Intelligence</span>
      </h1>
      <p className="text-xl text-muted max-w-2xl mx-auto leading-relaxed font-medium">
        Choose the plan that fits your recruitment scale. From agile startups to global enterprises.
      </p>
    </section>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-40">
      {[
        {
          name: "Starter",
          price: "$49",
          period: "/mo",
          desc: "Perfect for small teams and startups.",
          features: ["100 Resumes / mo", "Basic Parsing", "Email Support", "Standard API Access"],
          icon: Zap,
          color: "text-muted"
        },
        {
          name: "Professional",
          price: "$199",
          period: "/mo",
          desc: "Advanced intelligence for growing teams.",
          features: ["1,000 Resumes / mo", "Full Agent Orchestration", "Priority Support", "Custom Webhooks", "Bias Detection"],
          icon: Sparkles,
          color: "text-accent",
          popular: true
        },
        {
          name: "Enterprise",
          price: "Custom",
          period: "",
          desc: "Unlimited power for global organizations.",
          features: ["Unlimited Resumes", "Custom Taxonomy Training", "Dedicated Account Manager", "SLA Guarantees", "On-premise Options"],
          icon: InfinityIcon,
          color: "text-accent-secondary"
        }
      ].map((plan, i) => (
        <div 
          key={i} 
          className={`nm-card p-12 flex flex-col relative transition-all duration-500 scale-100 hover:scale-105 ${plan.popular ? "nm-card shadow-extruded-hover z-10" : ""}`}
        >
          {plan.popular && (
            <div className="absolute -top-5 left-1/2 -translate-x-1/2 px-6 py-2 bg-accent shadow-lg text-white text-[10px] font-black uppercase tracking-widest rounded-full z-20">
              Most Popular
            </div>
          )}
          <div className={`w-16 h-16 rounded-2xl nm-well flex items-center justify-center mb-10 ${plan.color}`}>
            <plan.icon className="w-8 h-8" />
          </div>
          <h3 className="text-3xl font-black text-foreground mb-3">{plan.name}</h3>
          <p className="text-sm text-muted mb-10 font-medium leading-relaxed">{plan.desc}</p>
          <div className="mb-10">
            <span className="text-6xl font-black text-foreground tracking-tighter">{plan.price}</span>
            <span className="text-muted font-black uppercase tracking-widest text-[10px] ml-2">{plan.period}</span>
          </div>
          <ul className="space-y-5 mb-12 flex-grow">
            {plan.features.map((feat, j) => (
              <li key={j} className="flex items-center gap-4 text-sm text-muted font-bold">
                <div className="w-5 h-5 rounded-full nm-well flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="text-accent w-3 h-3" />
                </div>
                {feat}
              </li>
            ))}
          </ul>
          <button className={`w-full py-5 font-black uppercase tracking-widest text-xs transition-all ${
            plan.popular 
            ? "nm-button-primary bg-accent" 
            : "nm-button text-muted hover:text-foreground"
          }`}>
            Get Started
          </button>
        </div>
      ))}
    </div>

    <section className="max-w-4xl mx-auto text-center p-16 nm-well rounded-[3rem]">
      <h2 className="text-3xl font-black text-foreground mb-6">Need a custom solution?</h2>
      <p className="text-muted text-lg mb-12 font-medium">We offer tailored packages for high-volume users and specific industry requirements.</p>
      <button className="flex items-center gap-3 mx-auto nm-button px-10 py-4 text-accent font-black uppercase tracking-widest text-xs">
        <MessageSquare className="w-5 h-5" />
        Contact Sales Team
      </button>
    </section>
  </motion.div>
);

export default PricingPage;
