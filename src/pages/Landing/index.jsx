import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Bot, ShieldCheck, Check, Sparkles, FileText, CheckCircle2, Zap } from 'lucide-react';

export const Landing = () => {
  const navigate = useNavigate();

  const features = [
    {
      title: '5x Multi-Agent AI Pipeline',
      desc: 'Five specialized agents audit your invoice sequentially: from raw Gemini OCR parsing to GST registry validation, calculation checking, narrative generation, and threat assessments.',
      icon: Bot,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10'
    },
    {
      title: 'Instant GSTIN Registry Validation',
      desc: 'Direct mock checks against government GST registries to verify supplier/buyer legality, tax bracket compliance, active standings, and company registration matching.',
      icon: ShieldCheck,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10'
    },
    {
      title: 'Discrepancy & Fraud Profiling',
      desc: 'Detect tax calculation errors, incorrect HSN classifications, double billing attempts, shell corporations, and duplicate invoices before they reach your ledger.',
      icon: Zap,
      color: 'text-amber-500',
      bg: 'bg-amber-500/10'
    },
    {
      title: 'Trust Score & AI Explanations',
      desc: 'Receive a calculated 0-100 Trust Score representing compliance rating, accompanied by a natural-language report summarizing what you purchased and warning factors.',
      icon: FileText,
      color: 'text-purple-500',
      bg: 'bg-purple-500/10'
    }
  ];

  const pipeline = [
    { step: '01', name: 'Gemini OCR Extraction', role: 'Extracts line items, values, and entities.' },
    { step: '02', name: 'Identity Validation', role: 'Verifies active registrations in the registry.' },
    { step: '03', name: 'Arithmetic Audit', role: 'Recalculates GST rates to find tax leakage.' },
    { step: '04', name: 'Semantic Explanation', role: 'Generates client-friendly text summary.' },
    { step: '05', name: 'Threat Vector Score', role: 'Formulates fraud risk indicators and trust rating.' }
  ];

  return (
    <div className="w-full relative">
      {/* HERO SECTION */}
      <section className="relative py-24 px-6 md:px-12 max-w-7xl mx-auto flex flex-col items-center justify-center text-center">
        {/* Glow orb */}
        <div className="absolute w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[100px] top-10 left-1/2 -translate-x-1/2 -z-10" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/5 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-6"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Autonomous Multi-Agent Framework
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-tight max-w-4xl"
        >
          AI-Powered <span className="gradient-text">GST Invoice Verification</span> Pipeline
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-gray-400 text-base sm:text-lg max-w-2xl mt-6 leading-relaxed"
        >
          Audit invoices, check calculations accuracy, and identify fraud vectors automatically using a sequential pipeline of 5 specialized AI agents.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center gap-4 mt-10 w-full sm:w-auto"
        >
          <button
            onClick={() => navigate('/signup')}
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-500 text-white font-bold px-8 py-4 rounded-xl shadow-xl shadow-blue-500/25 transition-all hover:scale-[1.02] flex items-center justify-center gap-2 cursor-pointer"
          >
            Get Started Free
            <ArrowRight className="w-5 h-5" />
          </button>
          <a
            href="#features"
            className="w-full sm:w-auto bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold px-8 py-4 rounded-xl transition-all hover:scale-[1.02] flex items-center justify-center cursor-pointer"
          >
            Learn More
          </a>
        </motion.div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-20 px-6 md:px-12 max-w-7xl mx-auto border-t border-white/5 scroll-mt-20">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-white text-3xl sm:text-4xl font-bold tracking-tight">
            Comprehensive Verification Features
          </h2>
          <p className="text-gray-400 text-sm mt-3 leading-relaxed">
            Standard scanners miss discrepancies. Our multi-agent environment performs deep audits on every field, HSN lookup, and arithmetic consistency.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {features.map((feat, index) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="glass-panel p-8 rounded-3xl relative overflow-hidden group hover:border-blue-500/35 transition-all duration-300"
              >
                {/* Accent line */}
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-blue-500/0 via-blue-500/30 to-blue-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                <div className="flex gap-5">
                  <div className={`p-4 rounded-2xl ${feat.bg} ${feat.color} shrink-0`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-white text-lg font-bold tracking-tight mb-2 group-hover:text-blue-400 transition-colors">
                      {feat.title}
                    </h3>
                    <p className="text-gray-400 text-xs sm:text-sm leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* HOW IT WORKS SECTION (PIPELINE) */}
      <section id="pipeline" className="py-20 px-6 md:px-12 bg-black/15 border-t border-white/5 scroll-mt-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-white text-3xl sm:text-4xl font-bold tracking-tight">
              Sequential Multi-Agent Pipeline
            </h2>
            <p className="text-gray-400 text-sm mt-3 leading-relaxed">
              When an invoice is submitted, it routes automatically through five independent verification agents.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {pipeline.map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="glass-panel p-6 rounded-2xl relative overflow-hidden text-left"
              >
                <span className="text-3xl font-extrabold text-blue-500/20 block leading-none mb-4">
                  {item.step}
                </span>
                <h4 className="text-white text-sm font-bold tracking-tight mb-1">
                  {item.name}
                </h4>
                <p className="text-gray-500 text-[11px] leading-relaxed">
                  {item.role}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING SECTION */}
      <section id="pricing" className="py-20 px-6 md:px-12 max-w-7xl mx-auto border-t border-white/5 scroll-mt-20">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-white text-3xl sm:text-4xl font-bold tracking-tight">
            Flexible Enterprise Pricing
          </h2>
          <p className="text-gray-400 text-sm mt-3 leading-relaxed">
            Scale compliance verification for operations of any volume.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Tier 1 */}
          <div className="glass-panel p-8 rounded-3xl flex flex-col justify-between text-left relative">
            <div>
              <h3 className="text-white text-lg font-bold">Standard</h3>
              <p className="text-gray-500 text-xs mt-1">For single audits & freelancers</p>
              <div className="text-3xl font-bold text-white mt-6">
                $0 <span className="text-xs text-gray-500 font-semibold">/ month</span>
              </div>
              <ul className="mt-8 space-y-3 text-xs text-gray-400">
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-emerald-400 shrink-0" /> 10 manual uploads/mo</li>
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-emerald-400 shrink-0" /> Standard Gemini OCR Extraction</li>
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-emerald-400 shrink-0" /> GSTIN Registry Verification</li>
              </ul>
            </div>
            <button 
              onClick={() => navigate('/signup')}
              className="mt-8 w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-bold py-3 rounded-xl transition-all cursor-pointer"
            >
              Get Started Free
            </button>
          </div>

          {/* Tier 2 (Highlighted) */}
          <div className="glass-panel-glow p-8 rounded-3xl flex flex-col justify-between text-left relative ring-1 ring-blue-500/40">
            <div className="absolute top-0 right-6 -translate-y-1/2 bg-blue-600 border border-blue-500/30 text-white font-bold text-[9px] uppercase tracking-wider px-3 py-1 rounded-full shadow-lg">
              Popular Choice
            </div>
            <div>
              <h3 className="text-white text-lg font-bold">Auditor Pro</h3>
              <p className="text-gray-400 text-xs mt-1">For corporate accounting departments</p>
              <div className="text-3xl font-bold text-white mt-6">
                $79 <span className="text-xs text-gray-500 font-semibold">/ month</span>
              </div>
              <ul className="mt-8 space-y-3 text-xs text-gray-300">
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-blue-400 shrink-0" /> Unlimited manual uploads</li>
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-blue-400 shrink-0" /> Arithmetic Calculation Checks</li>
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-blue-400 shrink-0" /> Custom trust score parameter weightings</li>
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-blue-400 shrink-0" /> Export verification reports (JSON, PDF)</li>
              </ul>
            </div>
            <button 
              onClick={() => navigate('/signup')}
              className="mt-8 w-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold py-3 rounded-xl transition-all shadow-md shadow-blue-600/10 cursor-pointer"
            >
              Start 14-Day Trial
            </button>
          </div>

          {/* Tier 3 */}
          <div className="glass-panel p-8 rounded-3xl flex flex-col justify-between text-left relative">
            <div>
              <h3 className="text-white text-lg font-bold">Enterprise</h3>
              <p className="text-gray-500 text-xs mt-1">For high-throughput systems</p>
              <div className="text-3xl font-bold text-white mt-6">
                Custom <span className="text-xs text-gray-500 font-semibold">pricing</span>
              </div>
              <ul className="mt-8 space-y-3 text-xs text-gray-400">
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-emerald-400 shrink-0" /> API integration endpoints</li>
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-emerald-400 shrink-0" /> Dedicated FastAPI support</li>
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-emerald-400 shrink-0" /> Bulk spreadsheet audits</li>
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-emerald-400 shrink-0" /> Single Sign On (SAML/SSO)</li>
              </ul>
            </div>
            <button 
              onClick={() => navigate('/signup')}
              className="mt-8 w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-bold py-3 rounded-xl transition-all cursor-pointer"
            >
              Contact Sales
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
