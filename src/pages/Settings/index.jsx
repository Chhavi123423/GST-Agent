import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { 
  User, 
  Sliders, 
  Key, 
  Bell, 
  Copy, 
  Check, 
  RefreshCw, 
  ShieldAlert,
  Save
} from 'lucide-react';
import { Slider, Switch, message } from 'antd';

export const Settings = () => {
  const { user } = useAuth();
  const [copiedKey, setCopiedKey] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('');

  // Agent parameters weighting configurations
  const [weights, setWeights] = useState(() => {
    const saved = localStorage.getItem('agent_weights');
    return saved ? JSON.parse(saved) : {
      geminiOcr: 15,
      registryVerify: 25,
      arithmeticAuditor: 25,
      semanticExplainer: 10,
      fraudRiskAnalyzer: 25,
    };
  });

  // Settings switches
  const [notifications, setNotifications] = useState({
    emailOnFailure: true,
    slackWebhook: true,
    weeklyDigest: false,
    discrepancyAlerts: true
  });

  const handleCopyKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopiedKey(true);
    message.success('API key copied to clipboard.');
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleRegenerateKey = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let newKey = 'sk_live_';
    for (let i = 0; i < 32; i++) {
      newKey += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setApiKey(newKey);
    message.info('API Gateway Key regenerated successfully.');
  };

  const handleSaveWeights = () => {
    const sum = weights.geminiOcr + weights.registryVerify + weights.arithmeticAuditor + weights.semanticExplainer + weights.fraudRiskAnalyzer;
    if (sum !== 100) {
      message.error(`Configuration Error: Weights must sum to 100%. Currently: ${sum}%`);
      return;
    }
    localStorage.setItem('agent_weights', JSON.stringify(weights));
    message.success('Framework parameters saved successfully.');
  };

  const handleWeightChange = (key, val) => {
    setWeights(prev => ({
      ...prev,
      [key]: val
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <div className="text-left border-b border-white/5 pb-5">
        <h2 className="text-white text-2xl font-bold tracking-tight">Agent Framework Parameters</h2>
        <p className="text-gray-400 text-xs mt-1">Configure weighting models, API credentials, and notification triggers.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* LEFT COLUMN: PARAMETER WEIGHTINGS & NOTIFICATIONS */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Agent weightings */}
          <div className="glass-panel p-6 rounded-3xl text-left space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex items-center gap-2.5 text-blue-400">
                <Sliders className="w-5 h-5" />
                <h3 className="text-white text-base font-bold tracking-tight">Calculations Score Weights</h3>
              </div>
              <button 
                onClick={handleSaveWeights}
                className="bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold uppercase tracking-wider px-3.5 py-2 rounded-lg shadow transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Save Weighting
              </button>
            </div>

            <div className="space-y-6">
              {/* Agent 1 */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-white">Agent 1: Gemini OCR Data Integrity</span>
                  <span className="text-blue-400">{weights.geminiOcr}%</span>
                </div>
                <Slider 
                  min={0} max={50} 
                  value={weights.geminiOcr} 
                  onChange={(val) => handleWeightChange('geminiOcr', val)} 
                />
              </div>

              {/* Agent 2 */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-white">Agent 2: Entity GSTIN Registry Lookup</span>
                  <span className="text-blue-400">{weights.registryVerify}%</span>
                </div>
                <Slider 
                  min={0} max={50} 
                  value={weights.registryVerify} 
                  onChange={(val) => handleWeightChange('registryVerify', val)} 
                />
              </div>

              {/* Agent 3 */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-white">Agent 3: Tax Rates Arithmetic Compliance</span>
                  <span className="text-blue-400">{weights.arithmeticAuditor}%</span>
                </div>
                <Slider 
                  min={0} max={50} 
                  value={weights.arithmeticAuditor} 
                  onChange={(val) => handleWeightChange('arithmeticAuditor', val)} 
                />
              </div>

              {/* Agent 4 */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-white">Agent 4: Natural Language Narrative Flow</span>
                  <span className="text-blue-400">{weights.semanticExplainer}%</span>
                </div>
                <Slider 
                  min={0} max={30} 
                  value={weights.semanticExplainer} 
                  onChange={(val) => handleWeightChange('semanticExplainer', val)} 
                />
              </div>

              {/* Agent 5 */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-white">Agent 5: Threat Profile Analyzer</span>
                  <span className="text-blue-400">{weights.fraudRiskAnalyzer}%</span>
                </div>
                <Slider 
                  min={0} max={50} 
                  value={weights.fraudRiskAnalyzer} 
                  onChange={(val) => handleWeightChange('fraudRiskAnalyzer', val)} 
                />
              </div>

              <div className="p-3 bg-white/5 border border-white/5 text-[10px] text-gray-500 rounded-xl leading-relaxed flex items-center justify-between">
                <span>Sum total must align exact to 100%:</span>
                <span className={`font-bold font-mono ${
                  (weights.geminiOcr + weights.registryVerify + weights.arithmeticAuditor + weights.semanticExplainer + weights.fraudRiskAnalyzer) === 100 
                    ? 'text-green-500' 
                    : 'text-red-500'
                }`}>
                  {weights.geminiOcr + weights.registryVerify + weights.arithmeticAuditor + weights.semanticExplainer + weights.fraudRiskAnalyzer}%
                </span>
              </div>
            </div>
          </div>

          {/* App notifications toggle checks */}
          <div className="glass-panel p-6 rounded-3xl text-left space-y-5">
            <div className="flex items-center gap-2.5 border-b border-white/5 pb-4 text-emerald-400">
              <Bell className="w-5 h-5" />
              <h3 className="text-white text-base font-bold tracking-tight">Audit Alerts & Triggers</h3>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors">
                <div>
                  <h4 className="text-white text-xs font-semibold">Email Registry Discrepancy Alerts</h4>
                  <p className="text-[10px] text-gray-500 mt-0.5">Alerts when entity active verification failures are recorded.</p>
                </div>
                <Switch 
                  checked={notifications.emailOnFailure} 
                  onChange={(checked) => setNotifications(p => ({ ...p, emailOnFailure: checked }))} 
                />
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors">
                <div>
                  <h4 className="text-white text-xs font-semibold">Slack Webhook Discrepancy Dispatch</h4>
                  <p className="text-[10px] text-gray-500 mt-0.5">Push calculation errors automatically to dev team.</p>
                </div>
                <Switch 
                  checked={notifications.slackWebhook} 
                  onChange={(checked) => setNotifications(p => ({ ...p, slackWebhook: checked }))} 
                />
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors">
                <div>
                  <h4 className="text-white text-xs font-semibold">Calculation Discrepancy Notifications</h4>
                  <p className="text-[10px] text-gray-500 mt-0.5">Toggle browser popup alerts on math variances.</p>
                </div>
                <Switch 
                  checked={notifications.discrepancyAlerts} 
                  onChange={(checked) => setNotifications(p => ({ ...p, discrepancyAlerts: checked }))} 
                />
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: PROFILE & API DEVELOPER KEY */}
        <div className="space-y-6">
          
          {/* Officer profile card */}
          {user && (
            <div className="glass-panel p-6 rounded-3xl text-left space-y-4 relative overflow-hidden group">
              {/* Background accent glow */}
              <div className="absolute right-[-20px] bottom-[-20px] w-24 h-24 bg-blue-500/5 rounded-full blur-xl" />
              
              <div className="flex items-center gap-3 pb-4 border-b border-white/5">
                <img 
                  src={user.avatar} 
                  alt={user.name} 
                  className="w-12 h-12 rounded-xl bg-blue-500/20 border border-blue-500/30"
                />
                <div>
                  <h3 className="text-white text-base font-bold tracking-tight">{user.name}</h3>
                  <span className="text-[10px] text-blue-400 font-semibold uppercase tracking-wider">{user.role}</span>
                </div>
              </div>

              <div className="space-y-3.5 text-xs">
                <div>
                  <span className="text-gray-500 uppercase tracking-widest font-extrabold text-[8px] block">Email Register</span>
                  <span className="text-gray-300 font-medium">{user.email}</span>
                </div>
                <div>
                  <span className="text-gray-500 uppercase tracking-widest font-extrabold text-[8px] block">Corporate Client</span>
                  <span className="text-gray-300 font-medium">{user.company}</span>
                </div>
                <div>
                  <span className="text-gray-500 uppercase tracking-widest font-extrabold text-[8px] block">Encryption Credentials</span>
                  <span className="text-gray-300 font-medium">Active SHA-256 Protocol</span>
                </div>
              </div>
            </div>
          )}

          {/* Developer API Key Gateway */}
          <div className="glass-panel p-6 rounded-3xl text-left space-y-4">
            <div className="flex items-center gap-2.5 border-b border-white/5 pb-4 text-blue-400">
              <Key className="w-5 h-5" />
              <h3 className="text-white text-base font-bold tracking-tight">API Developer Access</h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-[9px] text-gray-500 uppercase tracking-widest font-extrabold block mb-1.5">
                  Secure Access Key
                </label>
                <div className="relative">
                  <input
                    type="password"
                    value={apiKey}
                    readOnly
                    className="glass-input pl-3.5 pr-16 py-2.5 w-full text-xs font-mono text-gray-400 bg-black/35 select-all border border-white/5 rounded-xl"
                  />
                  <div className="absolute right-1 top-1/2 -translate-y-1/2 flex gap-1">
                    <button
                      onClick={handleCopyKey}
                      className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer"
                    >
                      {copiedKey ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={handleRegenerateKey}
                      className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[9px] text-gray-500 uppercase tracking-widest font-extrabold block mb-1.5">
                  Slack Webhook Target URL
                </label>
                <input
                  type="text"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  className="glass-input px-3.5 py-2.5 w-full text-[10px] font-mono text-gray-400 bg-black/35 border border-white/5 rounded-xl"
                />
              </div>

              <div className="p-3 bg-blue-500/5 border border-blue-500/10 rounded-xl text-[10px] text-gray-500 leading-normal flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span>
                  Store sk_live tokens confidentially. These authorize external script executions to call the FastAPI upload pipeline.
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </motion.div>
  );
};

export default Settings;
