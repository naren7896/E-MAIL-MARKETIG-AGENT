import React from 'react';
import { motion } from 'motion/react';
import { 
  Settings as SettingsIcon, 
  Server, 
  User, 
  CheckCircle, 
  AlertCircle, 
  Loader2, 
  HelpCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import { SmtpConfig } from '../types';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.02
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: {
      type: "spring",
      stiffness: 110,
      damping: 15
    }
  }
};

interface SettingsProps {
  smtpConfig: SmtpConfig | null;
  onSaveSmtpConfig: (config: SmtpConfig) => void;
}

export default function Settings({ smtpConfig, onSaveSmtpConfig }: SettingsProps) {
  // Config States
  const [host, setHost] = React.useState(smtpConfig?.host || 'smtp.gmail.com');
  const [port, setPort] = React.useState(smtpConfig?.port || 465);
  const [secure, setSecure] = React.useState(smtpConfig?.secure !== undefined ? smtpConfig.secure : true);
  const [user, setUser] = React.useState(smtpConfig?.user || '');
  const [pass, setPass] = React.useState(smtpConfig?.pass || '');
  const [fromName, setFromName] = React.useState(smtpConfig?.fromName || 'Maileo Marketing');
  const [fromEmail, setFromEmail] = React.useState(smtpConfig?.fromEmail || '');

  const [showPassword, setShowPassword] = React.useState(false);
  const [saveStatus, setSaveStatus] = React.useState('');
  
  // SMTP Live Verification States
  const [testLoading, setTestLoading] = React.useState(false);
  const [testSuccess, setTestSuccess] = React.useState(false);
  const [testError, setTestError] = React.useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!host || !port || !user || !pass || !fromName || !fromEmail) {
      alert('Please fill out all SMTP details to save configuration.');
      return;
    }

    onSaveSmtpConfig({
      host,
      port: Number(port),
      secure: Boolean(secure),
      user,
      pass,
      fromName,
      fromEmail
    });

    setSaveStatus('Credentials saved successfully in secure database.');
    setTimeout(() => setSaveStatus(''), 4000);
  };

  const handleVerifySMTP = async () => {
    if (!host || !port || !user || !pass) {
      setTestError('Provide Host, Port, User, and Passwords to run validation.');
      return;
    }

    setTestLoading(true);
    setTestSuccess(false);
    setTestError('');

    try {
      const response = await fetch('/api/smtp/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ host, port, secure, user, pass })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'SMTP Connection refused.');
      }

      setTestSuccess(true);
    } catch (err: any) {
      console.error('SMTP test failure:', err);
      setTestError(err.message || 'SMTP Socket connection failed. Double-check ports and SSL toggles.');
    } finally {
      setTestLoading(false);
    }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex-1 overflow-y-auto p-6 md:p-8" 
      id="settings-container"
    >
      
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900 tracking-tight">SMTP Settings</h1>
          <p className="text-slate-500 mt-1 text-sm">Configure your outgoing mail server. Connect Gmail, AWS SES, Mailgun, or any private SMTP host.</p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8" id="settings-layout-grid">
        
        {/* Main form settings columns */}
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <form onSubmit={handleSave} className="bg-white p-6 md:p-8 rounded-2xl border border-slate-100 shadow-sm flex flex-col gap-6" id="smtp-setup-form">
            
            {/* Outgoing Mail Server Block */}
            <div>
              <h2 className="text-md font-display font-bold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-50 pb-2">
                <Server className="h-4.5 w-4.5 text-blue-600" />
                <span>SMTP Server Setup</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div className="sm:col-span-2 flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-500">SMTP Host Outgoing Address</label>
                  <input 
                    type="text"
                    value={host}
                    onChange={(e) => setHost(e.target.value)}
                    placeholder="smtp.gmail.com"
                    className="px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-500 text-slate-800"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-500">Host Port</label>
                  <input 
                    type="number"
                    value={port}
                    onChange={(e) => setPort(Number(e.target.value))}
                    placeholder="465"
                    className="px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-500 text-slate-800 font-mono"
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-slate-700">Use Secure Connection (SSL/TLS)</span>
                  <span className="text-[10px] text-slate-400 font-mono">Highly recommended for Gmail port 465</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={secure}
                    onChange={(e) => setSecure(e.target.checked)}
                    className="sr-only peer" 
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>

            {/* Authentication Credentials Block */}
            <div>
              <h2 className="text-md font-display font-bold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-50 pb-2">
                <User className="h-4.5 w-4.5 text-blue-600" />
                <span>Mailing Credentials</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-500">SMTP Username / Email</label>
                  <input 
                    type="text"
                    value={user}
                    onChange={(e) => setUser(e.target.value)}
                    placeholder="account@gmail.com"
                    className="px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-500 text-slate-800 font-mono"
                  />
                </div>
                <div className="flex flex-col gap-1.5 relative">
                  <label className="text-xs font-semibold text-slate-500">SMTP Password / App Secret</label>
                  <div className="relative">
                    <input 
                      type={showPassword ? 'text' : 'password'}
                      value={pass}
                      onChange={(e) => setPass(e.target.value)}
                      placeholder="••••••••••••••••"
                      className="w-full pl-3.5 pr-10 py-2 border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-500 text-slate-800 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Sender profile Block */}
            <div>
              <h2 className="text-md font-display font-bold text-slate-800 mb-4 flex items-center gap-2 border-b border-slate-50 pb-2">
                <SettingsIcon className="h-4.5 w-4.5 text-blue-600" />
                <span>Sender Profile Masking</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-500">Display "From" Name</label>
                  <input 
                    type="text"
                    value={fromName}
                    onChange={(e) => setFromName(e.target.value)}
                    placeholder="Maileo AI News"
                    className="px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-500 text-slate-800"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-500">Mask "From" Email</label>
                  <input 
                    type="email"
                    value={fromEmail}
                    onChange={(e) => setFromEmail(e.target.value)}
                    placeholder="newsletter@company.com"
                    className="px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-500 text-slate-800 font-mono"
                  />
                </div>
              </div>
            </div>

            {saveStatus && (
              <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center gap-2 text-emerald-700 text-xs font-medium" id="save-success-banner">
                <CheckCircle className="h-4 w-4" />
                <span>{saveStatus}</span>
              </div>
            )}

            <div className="flex gap-4 border-t border-slate-100 pt-6 mt-2">
              <button
                type="button"
                id="test-smtp-btn"
                onClick={handleVerifySMTP}
                disabled={testLoading}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-700 font-semibold text-sm rounded-xl border border-slate-200 transition-colors"
              >
                Test Connection
              </button>
              <button
                type="submit"
                id="save-smtp-btn"
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl shadow-md transition-colors"
              >
                Save Outgoing SMTP
              </button>
            </div>

          </form>
        </motion.div>

        {/* Verification feedback right panel */}
        <motion.div variants={itemVariants} className="flex flex-col gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm" id="verify-smtp-panel">
            <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-400 mb-4">SMTP Validation status</h3>
            
            {testLoading && (
              <div className="py-8 text-center flex flex-col items-center justify-center gap-3" id="smtp-loader">
                <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
                <span className="text-xs font-semibold text-slate-500">Pinging server socket ports...</span>
              </div>
            )}

            {!testLoading && !testSuccess && !testError && (
              <div className="py-8 text-center text-slate-400 text-xs flex flex-col items-center gap-2" id="smtp-empty-state">
                <HelpCircle className="h-10 w-10 text-slate-200" />
                <span>Click "Test Connection" to check if ports are open and credentials match.</span>
              </div>
            )}

            {testSuccess && (
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex flex-col items-center text-center gap-3 text-emerald-800 animate-fadeIn" id="smtp-success-state">
                <CheckCircle className="h-10 w-10 text-emerald-600" />
                <div className="text-xs">
                  <span className="font-bold block text-sm">SMTP Server Verified!</span>
                  <span className="text-slate-500 block mt-1">Socket is open, credentials validated. You are ready to start launching campaigns.</span>
                </div>
              </div>
            )}

            {testError && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-xl flex flex-col items-center text-center gap-3 text-red-800 animate-fadeIn" id="smtp-error-state">
                <AlertCircle className="h-10 w-10 text-red-500" />
                <div className="text-xs">
                  <span className="font-bold block text-sm">Verification Failed</span>
                  <p className="text-slate-500 mt-1 font-mono text-[10px] break-all bg-white p-2 rounded-lg border border-red-100/50">{testError}</p>
                </div>
              </div>
            )}
          </div>

          <div className="bg-slate-900 p-6 rounded-2xl text-white border border-slate-800" id="smtp-help-card">
            <h4 className="text-xs font-mono uppercase tracking-wider text-blue-400 font-bold mb-3">Gmail Setup Instructions</h4>
            <ul className="text-xs text-slate-400 space-y-2 list-disc pl-4 leading-relaxed">
              <li>Use host: <code className="text-white font-mono bg-slate-800 px-1 py-0.5 rounded">smtp.gmail.com</code></li>
              <li>Use secure port: <code className="text-white font-mono bg-slate-800 px-1 py-0.5 rounded">465</code> with secure SSL checked.</li>
              <li>You <strong className="text-slate-200">MUST</strong> use an <strong className="text-slate-200">App Password</strong> from Google Accounts rather than your regular account password.</li>
              <li>Enable 2-Step Verification first to generate an App Password.</li>
            </ul>
          </div>
        </motion.div>

      </div>

    </motion.div>
  );
}
