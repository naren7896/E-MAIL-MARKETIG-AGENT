import React from 'react';
import { motion } from 'motion/react';
import { 
  Send, 
  Trash2, 
  Plus, 
  Calendar, 
  ChevronRight, 
  TrendingUp, 
  X,
  Mail,
  Loader2,
  Clock,
  ExternalLink,
  ChevronLeft,
  Sparkles,
  Sparkle,
  CheckCircle
} from 'lucide-react';
import { Campaign, SmtpConfig, EmailContact } from '../types';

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

interface CampaignsProps {
  campaigns: Campaign[];
  contacts: EmailContact[];
  smtpConfig: SmtpConfig | null;
  onDeleteCampaign: (id: string) => void;
  onSendCampaign: (id: string) => void;
  onNavigate: (tab: string) => void;
  onEditCampaign: (campaign: Campaign) => void;
  onSaveCampaign: (campaign: Partial<Campaign>) => void;
}

export default function Campaigns({ 
  campaigns, 
  contacts, 
  smtpConfig, 
  onDeleteCampaign, 
  onSendCampaign,
  onNavigate,
  onEditCampaign,
  onSaveCampaign
}: CampaignsProps) {
  const [selectedCampaign, setSelectedCampaign] = React.useState<Campaign | null>(null);
  const [searchQuery, setSearchQuery] = React.useState('');

  // AI Campaign Generator state
  const [isGeneratorOpen, setIsGeneratorOpen] = React.useState(false);
  const [aiName, setAiName] = React.useState('');
  const [aiPrompt, setAiPrompt] = React.useState('');
  const [aiGoal, setAiGoal] = React.useState('Drive Conversion / Sales');
  const [aiTone, setAiTone] = React.useState('Urgent & High Energy');
  const [isABTestToggle, setIsABTestToggle] = React.useState(false);
  const [aiLoading, setAiLoading] = React.useState(false);
  const [aiStage, setAiStage] = React.useState('');
  const [aiError, setAiError] = React.useState('');
  const [successMsg, setSuccessMsg] = React.useState('');

  const compileBlocksToHtml = (blocksList: any[]): string => {
    let html = `<div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #ffffff; border-radius: 8px; border: 1px solid #f1f5f9;">`;
    
    blocksList.forEach(b => {
      const align = b.style?.align || 'left';
      const color = b.style?.color || '#0f172a';
      const bgColor = b.style?.backgroundColor || '#3b82f6';
      const fontSize = b.style?.fontSize || '16px';
      const padding = b.style?.padding || '8px 12px';

      if (b.type === 'header') {
        html += `<h2 style="text-align: ${align}; color: ${color}; font-size: ${fontSize}; font-weight: bold; margin-bottom: 16px; margin-top: 8px;">${b.content}</h2>`;
      } else if (b.type === 'text') {
        html += `<p style="text-align: ${align}; color: ${color}; font-size: ${fontSize}; line-height: 1.6; margin-bottom: 14px;">${b.content}</p>`;
      } else if (b.type === 'button') {
        html += `<div style="text-align: ${align}; margin: 20px 0;">
          <a href="#" style="display: inline-block; background-color: ${bgColor}; color: ${color}; font-weight: 500; font-size: 15px; text-decoration: none; padding: ${padding}; border-radius: 6px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">${b.content}</a>
        </div>`;
      } else if (b.type === 'divider') {
        html += `<hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />`;
      } else if (b.type === 'footer') {
        html += `<p style="text-align: ${align}; color: ${color}; font-size: ${fontSize}; line-height: 1.4; margin-top: 30px; border-top: 1px solid #f1f5f9; padding-top: 15px;">${b.content}</p>`;
      } else if (b.type === 'image') {
        html += `<div style="text-align: ${align}; margin: 15px 0;">
          <img src="${b.content || 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=400&q=80'}" style="max-width: 100%; height: auto; border-radius: 8px;" alt="Banner" />
        </div>`;
      }
    });

    html += `</div>`;
    return html;
  };

  const handleSparkCampaignGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) {
      setAiError('Please enter a description or prompt for the campaign.');
      return;
    }

    setAiLoading(true);
    setAiError('');
    setSuccessMsg('');
    setAiStage('Designing campaign blocks...');

    try {
      // 1. Generate core layout template
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'template',
          prompt: aiPrompt,
          campaignGoal: aiGoal,
          recipientTone: aiTone
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'AI campaign generation failed.');

      const cleanJsonString = (str: string) => {
        const trimmed = str.trim();
        if (trimmed.startsWith('```')) {
          return trimmed.replace(/^```(?:json)?\n?/i, '').replace(/\n?```$/, '').trim();
        }
        return trimmed;
      };
      const generated = JSON.parse(cleanJsonString(data.output));
      const formattedBlocks = (generated.blocks || []).map((b: any, index: number) => ({
        ...b,
        id: b.id || (index + 1).toString()
      }));

      const generatedBodyA = compileBlocksToHtml(formattedBlocks);
      const headerBlock = formattedBlocks.find((b: any) => b.type === 'header');
      const generatedSubjectA = headerBlock?.content || generated.name || 'Exclusive Special Offer';

      let campaignToSave: Partial<Campaign> = {
        name: aiName.trim() || generated.name || 'AI Generated Campaign',
        status: 'draft',
        subjectA: generatedSubjectA,
        bodyA: generatedBodyA,
        blocksA: formattedBlocks,
        isABTest: false
      };

      // 2. Generate A/B Testing if enabled
      if (isABTestToggle) {
        setAiStage('Drafting A/B split variants...');
        const varResponse = await fetch('/api/ai/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'variations',
            originalSubject: generatedSubjectA,
            originalBody: generatedBodyA
          })
        });

        const varData = await varResponse.json();
        if (!varResponse.ok) throw new Error(varData.error || 'A/B variations generation failed.');

        const cleanJsonString = (str: string) => {
          const trimmed = str.trim();
          if (trimmed.startsWith('```')) {
            return trimmed.replace(/^```(?:json)?\n?/i, '').replace(/\n?```$/, '').trim();
          }
          return trimmed;
        };
        const variations = JSON.parse(cleanJsonString(varData.output));
        campaignToSave = {
          ...campaignToSave,
          isABTest: true,
          subjectB: variations.subjectB || `${generatedSubjectA} (Alt)`,
          bodyB: variations.bodyB || generatedBodyA
        };
      }

      setAiStage('Saving campaign draft...');
      await onSaveCampaign(campaignToSave);

      setSuccessMsg(`Successfully generated "${campaignToSave.name}" as a draft campaign!`);
      setAiPrompt('');
      setAiName('');
      setTimeout(() => {
        setIsGeneratorOpen(false);
        setSuccessMsg('');
      }, 3000);

    } catch (err: any) {
      console.error(err);
      setAiError(err.message || 'Generation failed. Please verify API configuration settings.');
    } finally {
      setAiLoading(false);
      setAiStage('');
    }
  };

  const filteredCampaigns = campaigns.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.subjectA.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getSubscribedCount = () => contacts.filter(c => c.status === 'subscribed').length;

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex-1 overflow-y-auto p-6 md:p-8" 
      id="campaigns-container"
    >
      {/* If viewing campaign details */}
      {selectedCampaign ? (
        <div className="max-w-4xl mx-auto" id="campaign-details-view">
          {/* Details Header */}
          <button 
            onClick={() => setSelectedCampaign(null)}
            className="flex items-center gap-1.5 text-slate-500 hover:text-slate-800 text-sm font-semibold mb-6 transition-colors"
            id="back-to-campaigns-btn"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Back to Campaigns</span>
          </button>

          <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-100 shadow-sm mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6 mb-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider font-mono
                    ${selectedCampaign.status === 'completed' ? 'bg-emerald-50 text-emerald-700' : ''}
                    ${selectedCampaign.status === 'sending' ? 'bg-blue-50 text-blue-700 animate-pulse' : ''}
                    ${selectedCampaign.status === 'scheduled' ? 'bg-amber-50 text-amber-700' : ''}
                    ${selectedCampaign.status === 'draft' ? 'bg-slate-50 text-slate-600' : ''}
                    ${selectedCampaign.status === 'failed' ? 'bg-red-50 text-red-700' : ''}
                  `}>
                    {selectedCampaign.status}
                  </span>
                  {selectedCampaign.isABTest && (
                    <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-xs font-mono font-bold rounded-md">
                      A/B SPLIT TEST
                    </span>
                  )}
                </div>
                <h1 className="text-2xl font-display font-bold text-slate-900">{selectedCampaign.name}</h1>
                <p className="text-slate-500 text-sm mt-1">Created on {new Date(selectedCampaign.createdAt).toLocaleDateString()}</p>
              </div>

              <div className="flex gap-3">
                {selectedCampaign.status === 'draft' && (
                  <>
                    <button
                      id="edit-campaign-btn"
                      onClick={() => onEditCampaign(selectedCampaign)}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-sm rounded-xl transition-all"
                    >
                      Edit Campaign
                    </button>
                    <button
                      id="launch-campaign-btn"
                      onClick={() => {
                        onSendCampaign(selectedCampaign.id);
                        // Update state status locally to reflect transition
                        setSelectedCampaign({ ...selectedCampaign, status: 'sending' });
                      }}
                      disabled={getSubscribedCount() === 0 || !smtpConfig}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium text-sm rounded-xl shadow-md transition-all"
                    >
                      <Send className="h-4 w-4" />
                      <span>Send Campaign Now</span>
                    </button>
                  </>
                )}
                <button
                  id="delete-campaign-btn"
                  onClick={() => {
                    onDeleteCampaign(selectedCampaign.id);
                    setSelectedCampaign(null);
                  }}
                  className="p-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl transition-colors"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Warn user if no SMTP configuration is available */}
            {!smtpConfig && selectedCampaign.status === 'draft' && (
              <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 text-amber-800 text-sm" id="smtp-missing-warning">
                <Clock className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
                <div>
                  <span className="font-semibold">SMTP Settings are not configured!</span> You cannot dispatch emails until you configure your custom SMTP server in the <button onClick={() => onNavigate('settings')} className="underline font-bold hover:text-amber-950">SMTP Settings</button> page.
                </div>
              </div>
            )}

            {/* Stats Summary Bento Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <span className="text-xs text-slate-400 font-medium">Recipients</span>
                <span className="text-xl font-display font-bold text-slate-800 block mt-1">{selectedCampaign.totalContacts || 0}</span>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <span className="text-xs text-slate-400 font-medium">Delivered</span>
                <span className="text-xl font-display font-bold text-slate-800 block mt-1">{selectedCampaign.deliveredCount || 0}</span>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <span className="text-xs text-slate-400 font-medium">Opens / Rate</span>
                <span className="text-xl font-display font-bold text-slate-800 block mt-1">
                  {selectedCampaign.opensCount || 0}
                  <span className="text-xs text-slate-500 font-normal font-mono ml-1">
                    ({selectedCampaign.deliveredCount > 0 
                      ? ((selectedCampaign.opensCount / selectedCampaign.deliveredCount) * 100).toFixed(1) 
                      : '0.0'}%)
                  </span>
                </span>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <span className="text-xs text-slate-400 font-medium">Clicks / CTR</span>
                <span className="text-xl font-display font-bold text-slate-800 block mt-1">
                  {selectedCampaign.clicksCount || 0}
                  <span className="text-xs text-slate-500 font-normal font-mono ml-1">
                    ({selectedCampaign.deliveredCount > 0 
                      ? ((selectedCampaign.clicksCount / selectedCampaign.deliveredCount) * 100).toFixed(1) 
                      : '0.0'}%)
                  </span>
                </span>
              </div>
            </div>

            {/* A/B Test Specific details */}
            {selectedCampaign.isABTest && (
              <div className="mb-8 p-5 bg-indigo-50/50 border border-indigo-100 rounded-xl" id="ab-test-stats-panel">
                <h3 className="text-sm font-bold text-indigo-900 mb-3 uppercase tracking-wider font-mono">A/B Split Test Comparison</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                  <div className="bg-white p-4 rounded-lg border border-indigo-100">
                    <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 font-bold font-mono text-[10px] rounded-sm">VERSION A</span>
                    <span className="block font-semibold text-slate-800 mt-2 truncate">Subject: {selectedCampaign.subjectA}</span>
                    <span className="text-xs text-slate-500 block mt-1">Sent to odd indices (A version)</span>
                  </div>
                  <div className="bg-white p-4 rounded-lg border border-indigo-100">
                    <span className="px-2 py-0.5 bg-purple-100 text-purple-800 font-bold font-mono text-[10px] rounded-sm">VERSION B</span>
                    <span className="block font-semibold text-slate-800 mt-2 truncate">Subject: {selectedCampaign.subjectB || 'Same subject'}</span>
                    <span className="text-xs text-slate-500 block mt-1">Sent to even indices (B version)</span>
                  </div>
                </div>
              </div>
            )}

            {/* Campaign content preview */}
            <div className="border border-slate-100 rounded-xl overflow-hidden mb-8" id="email-body-preview-block">
              <div className="bg-slate-50 px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest font-mono">Email Body Preview</span>
                <span className="text-xs font-mono text-slate-400">Personalization placeholder {{name}} supported</span>
              </div>
              <div className="p-6 bg-white overflow-y-auto max-h-96">
                <div className="text-slate-800 border-b border-slate-100 pb-3 mb-4">
                  <span className="text-xs font-semibold text-slate-400 block uppercase font-mono">Subject Line</span>
                  <span className="font-semibold text-sm text-slate-800">{selectedCampaign.subjectA}</span>
                </div>
                <div 
                  className="prose prose-sm max-w-none text-slate-700"
                  dangerouslySetInnerHTML={{ __html: selectedCampaign.bodyA }} 
                />
              </div>
            </div>

            {/* Campaign Log Timeline */}
            <div>
              <h3 className="text-lg font-display font-bold text-slate-900 mb-4">Real-time Activity Timeline</h3>
              {!selectedCampaign.logs || selectedCampaign.logs.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm border border-dashed border-slate-100 rounded-xl">
                  No activity tracked yet. Send this campaign to see live deliver, open, and click events.
                </div>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto pr-2" id="logs-timeline">
                  {selectedCampaign.logs.map((log, index) => (
                    <div key={index} className="flex gap-4 items-start text-sm border-l-2 border-slate-100 pl-4 relative pb-1">
                      <div className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-slate-300"></div>
                      <span className="text-xs font-mono text-slate-400 shrink-0 mt-0.5">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 text-[10px] font-mono font-semibold rounded-sm uppercase tracking-wider
                            ${log.event === 'open' ? 'bg-indigo-50 text-indigo-700' : ''}
                            ${log.event === 'click' ? 'bg-purple-50 text-purple-700' : ''}
                            ${log.event === 'sent' ? 'bg-emerald-50 text-emerald-700' : ''}
                            ${log.event === 'bounce' ? 'bg-red-50 text-red-700' : ''}
                            ${log.event === 'error' ? 'bg-red-50 text-red-700' : ''}
                          `}>
                            {log.event}
                          </span>
                          <span className="font-medium text-slate-800">{log.contactEmail}</span>
                        </div>
                        <span className="text-xs text-slate-500 block mt-0.5">{log.details}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        // Listing View
        <div id="campaign-list-view">
          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-display font-bold text-slate-900 tracking-tight">Campaigns</h1>
              <p className="text-slate-500 mt-1 text-sm">Design, schedule, and optimize your marketing outreach lists.</p>
            </div>
            <div className="flex flex-wrap gap-3 self-start sm:self-center">
              <button 
                id="toggle-ai-generator-btn"
                onClick={() => setIsGeneratorOpen(!isGeneratorOpen)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm border shadow-sm transition-all cursor-pointer
                  ${isGeneratorOpen 
                    ? 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100' 
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }
                `}
              >
                <Sparkles className="h-4 w-4 text-blue-500 animate-pulse" />
                <span>AI Spark Generator</span>
              </button>
              <button 
                id="create-campaign-btn"
                onClick={() => onNavigate('editor')}
                className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-xl shadow-md transition-all cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Create Campaign</span>
              </button>
            </div>
          </motion.div>

          {/* AI Spark Generator Panel */}
          {isGeneratorOpen && (
            <div 
              id="ai-spark-generator-panel"
              className="mb-8 p-6 bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl border border-indigo-900/40 shadow-xl animate-fadeIn flex flex-col gap-5"
            >
              <div className="flex items-center justify-between border-b border-indigo-900/40 pb-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-blue-400" />
                  <div>
                    <h3 className="font-display font-bold text-lg text-white">Gemini AI Spark Generator</h3>
                    <p className="text-xs text-indigo-200/80 mt-0.5">Describe your prompt and Gemini will structure, write, and design the campaign instantly.</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsGeneratorOpen(false)}
                  className="p-1.5 bg-indigo-900/30 hover:bg-indigo-900/60 rounded-lg text-indigo-300 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Spark Quick-Start Presets */}
              <div className="bg-indigo-950/40 p-4 rounded-xl border border-indigo-900/40">
                <span className="text-xs font-mono uppercase tracking-wider text-indigo-300/80 font-bold block mb-2.5">💡 Quick-Start Spark Ideas (Click to Auto-fill)</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
                  {[
                    {
                      title: "✨ Premium Black Card Invite",
                      name: "VIP Autumn Premiere",
                      prompt: "Special luxury invitation for premium members to preview our next-gen watch catalog. Enforce exquisite colors like dark slate and gold.",
                      goal: "Drive Conversion / Sales",
                      tone: "Professional & Informative"
                    },
                    {
                      title: "⚡ High-Energy Flash Sale",
                      name: "4-Hour Countdown Flash",
                      prompt: "A high-energy countdown email warning that only 4 hours remain to get a 50% discount on subscription plans. Use code FLASH50.",
                      goal: "Drive Conversion / Sales",
                      tone: "Urgent & High Energy"
                    },
                    {
                      title: "📝 Curated Weekly Newsletter",
                      name: "Weekly Curated Tech Intel",
                      prompt: "A weekly digest discussing recent AI advancements, latency reductions, and custom UI styling. Curated for engineers and builders.",
                      goal: "Drive Conversion / Sales",
                      tone: "Professional & Informative"
                    },
                    {
                      title: "💬 Product Feedback Check",
                      name: "Loyalty Survey & Reward",
                      prompt: "Request constructive feedback from active users about their checkout experience. Offer a 10% loyalty discount code.",
                      goal: "Collect Customer Feedback",
                      tone: "Warm & Conversational"
                    }
                  ].map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setAiName(preset.name);
                        setAiPrompt(preset.prompt);
                        setAiGoal(preset.goal);
                        setAiTone(preset.tone);
                      }}
                      className="text-left p-3 rounded-lg bg-indigo-950/80 hover:bg-indigo-900/70 border border-indigo-800/40 hover:border-blue-500/50 transition-all text-xs group cursor-pointer flex flex-col gap-1 hover:shadow-md"
                    >
                      <span className="font-bold text-white group-hover:text-blue-400 transition-colors">{preset.title}</span>
                      <span className="text-indigo-200/50 text-[10px] line-clamp-2 leading-normal">{preset.prompt}</span>
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleSparkCampaignGenerate} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-4">
                  {/* Campaign Name */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold tracking-wide text-indigo-200 font-mono uppercase">Campaign Name</label>
                    <input 
                      type="text"
                      placeholder="e.g. Summer Clearance Launch"
                      value={aiName}
                      onChange={(e) => setAiName(e.target.value)}
                      className="px-3.5 py-2 bg-indigo-950/50 border border-indigo-800/60 rounded-xl text-sm text-white focus:outline-hidden focus:border-blue-400 placeholder:text-indigo-300/40"
                    />
                  </div>

                  {/* Campaign Prompt */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold tracking-wide text-indigo-200 font-mono uppercase">Prompt / Campaign Topic</label>
                    <textarea 
                      placeholder="Describe what the email is about, any discounts, coupon codes, and call to action goals..."
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      rows={4}
                      required
                      className="px-3.5 py-2 bg-indigo-950/50 border border-indigo-800/60 rounded-xl text-sm text-white focus:outline-hidden focus:border-blue-400 placeholder:text-indigo-300/40 resize-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-4 justify-between">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Goal */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold tracking-wide text-indigo-200 font-mono uppercase">Campaign Goal</label>
                      <select
                        value={aiGoal}
                        onChange={(e) => setAiGoal(e.target.value)}
                        className="px-3.5 py-2 bg-indigo-950 border border-indigo-800/60 rounded-xl text-sm text-white focus:outline-hidden"
                      >
                        <option value="Drive Conversion / Sales">Drive Conversion / Sales</option>
                        <option value="User Onboarding / Warm Welcome">User Onboarding / Welcome</option>
                        <option value="Re-engage Cold Leads">Re-engage Cold Leads</option>
                        <option value="Collect Customer Feedback">Collect Customer Feedback</option>
                      </select>
                    </div>

                    {/* Tone */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold tracking-wide text-indigo-200 font-mono uppercase">Copywriting Tone</label>
                      <select
                        value={aiTone}
                        onChange={(e) => setAiTone(e.target.value)}
                        className="px-3.5 py-2 bg-indigo-950 border border-indigo-800/60 rounded-xl text-sm text-white focus:outline-hidden"
                      >
                        <option value="Urgent & High Energy">Urgent & High Energy</option>
                        <option value="Professional & Informative">Professional & Informative</option>
                        <option value="Casual & Humorous">Casual & Humorous</option>
                        <option value="Warm & Conversational">Warm & Conversational</option>
                      </select>
                    </div>
                  </div>

                  {/* A/B Test Option */}
                  <div className="bg-indigo-950/30 p-4 border border-indigo-900/40 rounded-xl flex items-center justify-between">
                    <div>
                      <span className="text-sm font-semibold block text-indigo-100">A/B Split Test Toggle</span>
                      <span className="text-xs text-indigo-200/60 font-medium">Generate 2 different subjects and copywriting angles</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={isABTestToggle}
                        onChange={(e) => setIsABTestToggle(e.target.checked)}
                        className="sr-only peer" 
                      />
                      <div className="w-11 h-6 bg-indigo-900/50 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-indigo-400 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                    </label>
                  </div>

                  {/* Submit buttons / feedback */}
                  <div className="flex flex-col gap-3 mt-4">
                    {/* Stage Loader */}
                    {aiLoading && (
                      <div className="flex items-center justify-center gap-2.5 py-2 bg-indigo-950/50 border border-indigo-900/30 rounded-xl" id="spark-loader">
                        <Loader2 className="h-4 w-4 text-blue-400 animate-spin" />
                        <span className="text-xs font-mono text-indigo-200">{aiStage}</span>
                      </div>
                    )}

                    {/* Error */}
                    {aiError && (
                      <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-300" id="spark-error">
                        {aiError}
                      </div>
                    )}

                    {/* Success */}
                    {successMsg && (
                      <div className="p-3 bg-emerald-500/15 border border-emerald-500/20 rounded-xl text-xs text-emerald-300 flex items-center gap-1.5" id="spark-success">
                        <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                        <span>{successMsg}</span>
                      </div>
                    )}

                    <div className="flex gap-3 justify-end">
                      <button 
                        type="button"
                        onClick={() => setIsGeneratorOpen(false)}
                        className="px-4 py-2 bg-indigo-950 hover:bg-indigo-900 text-indigo-200 font-semibold text-xs rounded-xl border border-indigo-800/40 transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit"
                        disabled={aiLoading}
                        className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-md transition-all cursor-pointer"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Spark-Generate Campaign</span>
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          )}

          {/* Search bar & info */}
          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center gap-4 mb-6">
            <input 
              type="text"
              id="search-campaigns-input"
              placeholder="Search campaigns by name or subject..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:max-w-md px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-500 text-sm text-slate-800"
            />
            <span className="text-xs font-mono text-slate-400 self-start sm:self-center">
              Total Audience Available: <span className="font-bold text-slate-700">{getSubscribedCount()}</span> subscribed contacts
            </span>
          </motion.div>

          {filteredCampaigns.length === 0 ? (
            <div className="text-center py-20 bg-white border border-slate-100 rounded-2xl shadow-sm" id="campaigns-empty-state">
              <Mail className="h-12 w-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-800">No campaigns found</h3>
              <p className="text-slate-400 text-sm mt-1 max-w-sm mx-auto">Create a new marketing template, customize it with your branding, and trigger your bulk send.</p>
              <button 
                id="empty-state-create-campaign-btn"
                onClick={() => onNavigate('editor')}
                className="mt-6 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-xl shadow-md shadow-blue-500/10 transition-colors"
              >
                Create Campaign
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="campaigns-grid">
              {filteredCampaigns.map((campaign) => {
                const campOpenRate = campaign.deliveredCount > 0 
                  ? ((campaign.opensCount / campaign.deliveredCount) * 100).toFixed(1) 
                  : '0.0';
                const campClickRate = campaign.deliveredCount > 0 
                  ? ((campaign.clicksCount / campaign.deliveredCount) * 100).toFixed(1) 
                  : '0.0';

                return (
                  <motion.div 
                    key={campaign.id} 
                    id={`campaign-card-${campaign.id}`}
                    variants={itemVariants}
                    className="bg-white rounded-2xl border border-slate-100 hover:border-blue-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-3">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider font-mono
                          ${campaign.status === 'completed' ? 'bg-emerald-50 text-emerald-700' : ''}
                          ${campaign.status === 'sending' ? 'bg-blue-50 text-blue-700 animate-pulse' : ''}
                          ${campaign.status === 'scheduled' ? 'bg-amber-50 text-amber-700' : ''}
                          ${campaign.status === 'draft' ? 'bg-slate-50 text-slate-600' : ''}
                          ${campaign.status === 'failed' ? 'bg-red-50 text-red-700' : ''}
                        `}>
                          {campaign.status}
                        </span>
                        {campaign.isABTest && (
                          <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-700 text-[9px] font-bold rounded-sm uppercase font-mono">
                            A/B Test
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-display font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                        {campaign.name}
                      </h3>
                      <p className="text-slate-400 text-xs mt-1 truncate">Subject: {campaign.subjectA}</p>

                      {/* Display small metrics */}
                      <div className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t border-slate-50 text-xs">
                        <div>
                          <span className="text-slate-400 block">Sent</span>
                          <span className="font-semibold text-slate-800 font-mono mt-0.5 block">{campaign.deliveredCount || 0}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Opens</span>
                          <span className="font-semibold text-slate-800 font-mono mt-0.5 block">{campOpenRate}%</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block">Clicks</span>
                          <span className="font-semibold text-slate-800 font-mono mt-0.5 block">{campClickRate}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-50/50 px-6 py-4 rounded-b-2xl border-t border-slate-50 flex items-center justify-between">
                      <span className="text-xs text-slate-400 font-mono">
                        {campaign.sentAt 
                          ? new Date(campaign.sentAt).toLocaleDateString() 
                          : 'Draft Mode'}
                      </span>
                      <button 
                        id={`view-details-btn-${campaign.id}`}
                        onClick={() => setSelectedCampaign(campaign)}
                        className="text-xs text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1.5 transition-all"
                      >
                        <span>View Insights</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
