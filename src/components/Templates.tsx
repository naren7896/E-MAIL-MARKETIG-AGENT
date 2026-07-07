import React from 'react';
import { motion } from 'motion/react';
import { 
  Trash2, 
  Sparkles, 
  ArrowRight,
  Eye,
  FileSpreadsheet,
  CheckCircle,
  AlertCircle,
  Loader2,
  Inbox,
  Clock,
  Sparkle,
  Zap,
  Star,
  Award,
  Layers
} from 'lucide-react';
import { EmailTemplate } from '../types';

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

interface TemplatesProps {
  templates: EmailTemplate[];
  onCreateCampaignFromTemplate: (template: EmailTemplate) => void;
  onDeleteTemplate: (id: string) => void;
  onSaveTemplate: (template: Omit<EmailTemplate, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

export default function Templates({ 
  templates, 
  onCreateCampaignFromTemplate, 
  onDeleteTemplate,
  onSaveTemplate
}: TemplatesProps) {
  const [selectedPreview, setSelectedPreview] = React.useState<EmailTemplate | null>(null);

  // AI Generator local state
  const [aiPrompt, setAiPrompt] = React.useState('');
  const [aiGoal, setAiGoal] = React.useState('Welcome subscribers');
  const [aiTone, setAiTone] = React.useState('Friendly and Conversational');
  const [aiLoading, setAiLoading] = React.useState(false);
  const [aiSeqLoading, setAiSeqLoading] = React.useState(false);
  const [aiError, setAiError] = React.useState('');
  const [successMsg, setSuccessMsg] = React.useState('');

  // Expanded base curated default templates
  const defaultTemplatesList: EmailTemplate[] = [
    {
      id: 'temp_newsletter',
      name: 'Monthly Tech Newsletter',
      description: 'Elegant, modern structure featuring a title, story paragraph, CTA button, and social footer.',
      blocks: [
        { id: '1', type: 'header', content: 'Our Monthly Tech Wrap-up', style: { align: 'center', fontSize: '24px', color: '#1e293b' } },
        { id: '2', type: 'image', content: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80', style: { align: 'center' } },
        { id: '3', type: 'text', content: 'Here is what we worked on this past month. We built several brand-new AI algorithms to speed up delivery rates by up to 40% across major networks.', style: { align: 'left', fontSize: '15px', color: '#475569' } },
        { id: '4', type: 'button', content: 'Read Our Full Tech Blog', style: { align: 'center', color: '#ffffff', backgroundColor: '#3b82f6', padding: '10px 20px' } },
        { id: '5', type: 'divider', content: '' },
        { id: '6', type: 'footer', content: 'Maileo AI Inc •  Cupertino, California', style: { align: 'center', fontSize: '11px', color: '#94a3b8' } }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'temp_product_drop',
      name: 'Product Launch & Promo',
      description: 'Designed for flash sales, new product drops, or customer acquisition deals.',
      blocks: [
        { id: '1', type: 'header', content: 'Introducing Maileo v2.0 is LIVE!', style: { align: 'center', fontSize: '26px', color: '#0f172a' } },
        { id: '2', type: 'image', content: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80', style: { align: 'center' } },
        { id: '3', type: 'text', content: 'We are officially lifting the curtains on Maileo v2! Upgrade your workflow with generative copywriting and live delivery logs.', style: { align: 'center', fontSize: '16px', color: '#334155' } },
        { id: '4', type: 'button', content: 'Get 30% Off Launch Deal', style: { align: 'center', color: '#ffffff', backgroundColor: '#ec4899', padding: '12px 24px' } },
        { id: '5', type: 'divider', content: '' },
        { id: '6', type: 'footer', content: 'Unsubscribe instantly if you prefer. Maileo Inc.', style: { align: 'center', fontSize: '11px', color: '#94a3b8' } }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'temp_welcome',
      name: 'Welcome Onboarding Flow',
      description: 'A warm greeting template for welcoming new subscribers and providing introductory steps.',
      blocks: [
        { id: '1', type: 'header', content: 'Welcome to the Family! 🎉', style: { align: 'center', fontSize: '26px', color: '#1e3a8a' } },
        { id: '2', type: 'text', content: 'We are absolutely thrilled to have you here. This community is dedicated to helping you scale your business, write better email copies, and skyrocket open rates.', style: { align: 'center', fontSize: '15px', color: '#475569' } },
        { id: '3', type: 'divider', content: '' },
        { id: '4', type: 'header', content: 'Here is what to do next:', style: { align: 'left', fontSize: '18px', color: '#1e293b' } },
        { id: '5', type: 'text', content: '1. Set up your custom sender SMTP parameters.\n2. Upload your existing contact audience lists.\n3. Create your first conversion-focused newsletter.', style: { align: 'left', fontSize: '14px', color: '#475569' } },
        { id: '6', type: 'button', content: 'Access Your Dashboard', style: { align: 'center', color: '#ffffff', backgroundColor: '#2563eb', padding: '10px 22px' } },
        { id: '7', type: 'footer', content: 'Maileo HQ, Cupertino CA • Copyright © 2026', style: { align: 'center', fontSize: '11px', color: '#64748b' } }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'temp_survey',
      name: 'Customer Feedback & Survey',
      description: 'Clean survey structure to request scores, reviews, or feedback from customers.',
      blocks: [
        { id: '1', type: 'header', content: 'How was your experience?', style: { align: 'center', fontSize: '24px', color: '#1e293b' } },
        { id: '2', type: 'text', content: 'We strive to deliver top-notch delivery tracking. Please spare 2 minutes of your time to share how we did, and help us serve you better in the future.', style: { align: 'center', fontSize: '15px', color: '#475569' } },
        { id: '3', type: 'button', content: 'Take Quick 2-Min Survey', style: { align: 'center', color: '#ffffff', backgroundColor: '#059669', padding: '11px 24px' } },
        { id: '4', type: 'divider', content: '' },
        { id: '5', type: 'footer', content: 'Your feedback remains private. Unsubscribe anytime.', style: { align: 'center', fontSize: '11px', color: '#94a3b8' } }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'temp_abandoned_cart',
      name: 'Abandoned Checkout Recovery',
      description: 'High-urgency template centered around cart recovery and incentives.',
      blocks: [
        { id: '1', type: 'header', content: 'Did you leave something behind?', style: { align: 'center', fontSize: '25px', color: '#7f1d1d' } },
        { id: '2', type: 'text', content: 'We noticed you left several premium upgrades in your checkout basket. To make your choice easier, we have unlocked a special 15% discount valid for the next 24 hours only.', style: { align: 'center', fontSize: '15px', color: '#334155' } },
        { id: '3', type: 'button', content: 'Complete My Purchase (15% Off)', style: { align: 'center', color: '#ffffff', backgroundColor: '#dc2626', padding: '12px 24px' } },
        { id: '4', type: 'divider', content: '' },
        { id: '5', type: 'footer', content: 'Discount code: RECOVER15. Maileo Systems Inc.', style: { align: 'center', fontSize: '11px', color: '#94a3b8' } }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'temp_vip_luxury',
      name: 'VVIP Premium Luxury Invite',
      description: 'Ultra-luxurious dark high-contrast gold layout designed for inner-circle webinars, gala previews, or special VIP drops.',
      blocks: [
        { id: '1', type: 'header', content: 'YOU ARE CORDIALLY INVITED ✨', style: { align: 'center', fontSize: '25px', color: '#d97706' } },
        { id: '2', type: 'image', content: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=600&q=80', style: { align: 'center' } },
        { id: '3', type: 'text', content: 'Join us for an exclusive private showcase of next-generation intelligence tools. Learn how modern digital creators use hyper-customization to scale conversion ratios by over 200%.', style: { align: 'center', fontSize: '15px', color: '#334155' } },
        { id: '4', type: 'button', content: 'Claim Your VIP Access Pass', style: { align: 'center', color: '#ffffff', backgroundColor: '#1e1b4b', padding: '12px 26px' } },
        { id: '5', type: 'divider', content: '' },
        { id: '6', type: 'footer', content: 'Invitation code: LUXE-990. Non-transferable VIP clearance.', style: { align: 'center', fontSize: '11px', color: '#64748b' } }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'temp_minimalist_digest',
      name: 'Sleek Minimalist Weekly Digest',
      description: 'Crisp layout featuring generous negative space, sophisticated lines, and high-legibility layout hierarchy.',
      blocks: [
        { id: '1', type: 'header', content: 'The Weekly Capsule.', style: { align: 'left', fontSize: '28px', color: '#0f172a' } },
        { id: '2', type: 'divider', content: '' },
        { id: '3', type: 'text', content: 'We believe details make the design. This week, we examine how Swiss typography rules have migrated into modern responsive user experiences. Read our curated stories on minimalism, space balance, and focus.', style: { align: 'left', fontSize: '14px', color: '#475569' } },
        { id: '4', type: 'button', content: 'Explore the Capsule', style: { align: 'left', color: '#ffffff', backgroundColor: '#0f172a', padding: '10px 20px' } },
        { id: '5', type: 'divider', content: '' },
        { id: '6', type: 'footer', content: 'Curated weekly with absolute discipline. © 2026 Capsule Media.', style: { align: 'left', fontSize: '11px', color: '#94a3b8' } }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'temp_masterclass_pass',
      name: 'Webinar & Live Masterclass Pass',
      description: 'Dynamic gradient feel featuring high conversion block setups for live streams, courses, and Q&A drops.',
      blocks: [
        { id: '1', type: 'header', content: 'Unlock the Copywriting Code 🔓', style: { align: 'center', fontSize: '26px', color: '#4f46e5' } },
        { id: '2', type: 'image', content: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80', style: { align: 'center' } },
        { id: '3', type: 'text', content: 'Stop writing boring emails that end up in the spam folder. During this live 90-minute masterclass, we will map out 5 high-converting copy models used by top 1% copywriters.', style: { align: 'center', fontSize: '15px', color: '#334155' } },
        { id: '4', type: 'button', content: 'Add to Calendar & RSVP', style: { align: 'center', color: '#ffffff', backgroundColor: '#4f46e5', padding: '12px 24px' } },
        { id: '5', type: 'divider', content: '' },
        { id: '6', type: 'footer', content: 'Live Event starting July 15. Hosted on Maileo Spaces.', style: { align: 'center', fontSize: '11px', color: '#94a3b8' } }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'temp_saas_release',
      name: 'Sleek Product Release Notes',
      description: 'Tech-forward layout with monospace accent markers, pristine checklists, and clear technical release updates.',
      blocks: [
        { id: '1', type: 'header', content: 'SYSTEM DEPLOYMENT: v2.4.0 🚀', style: { align: 'left', fontSize: '22px', color: '#0284c7' } },
        { id: '2', type: 'text', content: 'We have successfully deployed patch v2.4.0 to all cloud regions. This update speeds up template rendering times and resolves transient SMTP socket connections.', style: { align: 'left', fontSize: '14px', color: '#475569' } },
        { id: '3', type: 'divider', content: '' },
        { id: '4', type: 'header', content: 'Key Patch Enhancements:', style: { align: 'left', fontSize: '16px', color: '#0f172a' } },
        { id: '5', type: 'text', content: '⚡ Over 40% reduction in average Gemini-Flash rendering latency.\n🛠️ Full integration support for secure client-side database modules.\n🎨 Gorgeous design overhaul for all dynamic responsive tables.', style: { align: 'left', fontSize: '14px', color: '#475569' } },
        { id: '6', type: 'button', content: 'View Full Technical Changelog', style: { align: 'left', color: '#ffffff', backgroundColor: '#0284c7', padding: '10px 22px' } },
        { id: '7', type: 'footer', content: 'System updates logged globally. Maileo Core DevOps.', style: { align: 'left', fontSize: '11px', color: '#94a3b8' } }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  // Combine custom templates with default templates
  const activeTemplates = [...templates, ...defaultTemplatesList];

  // AI Template Generation Handler
  const handleAiTemplateGenerate = async () => {
    if (!aiPrompt.trim()) {
      setAiError('Please describe the template you want to generate.');
      return;
    }

    setAiLoading(true);
    setAiError('');
    setSuccessMsg('');

    try {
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
      if (!response.ok) {
        throw new Error(data.error || 'AI Template Generation failed.');
      }

      // Parse the output
      const cleanJsonString = (str: string) => {
        const trimmed = str.trim();
        if (trimmed.startsWith('```')) {
          return trimmed.replace(/^```(?:json)?\n?/i, '').replace(/\n?```$/, '').trim();
        }
        return trimmed;
      };
      const generated = JSON.parse(cleanJsonString(data.output));
      
      // Ensure generated output has proper sequential block IDs
      const formattedBlocks = (generated.blocks || []).map((b: any, index: number) => ({
        ...b,
        id: b.id || (index + 1).toString()
      }));

      // Call parent handleSaveTemplate
      onSaveTemplate({
        name: generated.name || 'AI Generated Template',
        description: generated.description || `Generated template targeting: ${aiGoal}`,
        blocks: formattedBlocks
      });

      setSuccessMsg(`Successfully generated and saved "${generated.name}"!`);
      setAiPrompt('');
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || 'Failed to generate custom template. Ensure your API key is configured correctly.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAiSequenceGenerate = async () => {
    if (!aiPrompt.trim()) {
      setAiError('Please describe the theme, product or campaign topic to generate a 3-page sequence.');
      return;
    }

    setAiSeqLoading(true);
    setAiError('');
    setSuccessMsg('');

    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'sequence',
          prompt: aiPrompt,
          campaignGoal: aiGoal,
          recipientTone: aiTone
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'AI 3-Page Sequence Generation failed.');
      }

      // Parse output sequence array
      const cleanJsonString = (str: string) => {
        const trimmed = str.trim();
        if (trimmed.startsWith('```')) {
          return trimmed.replace(/^```(?:json)?\n?/i, '').replace(/\n?```$/, '').trim();
        }
        return trimmed;
      };
      const sequenceList = JSON.parse(cleanJsonString(data.output));
      if (!Array.isArray(sequenceList) || sequenceList.length === 0) {
        throw new Error('AI response did not return a valid 3-page template list.');
      }

      // Save each template step
      for (const item of sequenceList) {
        const formattedBlocks = (item.blocks || []).map((b: any, index: number) => ({
          ...b,
          id: b.id || (index + 1).toString()
        }));

        await onSaveTemplate({
          name: item.name || 'AI Generated Funnel Step',
          description: item.description || `Part of sequence: ${aiGoal}`,
          blocks: formattedBlocks
        });
      }

      setSuccessMsg(`Successfully generated and saved a cohesive 3-Page Campaign Sequence! All 3 templates have been added to your Layout Collection below.`);
      setAiPrompt('');
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || 'Failed to generate 3-page sequence. Ensure your API key is configured correctly.');
    } finally {
      setAiSeqLoading(false);
    }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex-1 overflow-y-auto p-6 md:p-8" 
      id="templates-container"
    >
      
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900 tracking-tight">Email Templates</h1>
          <p className="text-slate-500 mt-1 text-sm">Select conversion-optimized layouts or use Gemini to co-create responsive structures instantly.</p>
        </div>
      </motion.div>

      {/* Gemini AI Template Generator Panel */}
      <motion.div variants={itemVariants} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-10 shadow-lg text-white relative overflow-hidden" id="ai-template-generator-box">
        {/* Decorative background glow */}
        <div className="absolute right-0 top-0 w-80 h-80 bg-blue-500/10 rounded-full blur-[80px] pointer-events-none" />
        
        <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-3">
          <Sparkles className="h-5 w-5 text-blue-400" />
          <h2 className="text-lg font-display font-bold text-slate-100">AI Template Co-Pilot</h2>
          <span className="ml-2 bg-blue-500/15 text-blue-400 text-[10px] font-mono uppercase px-2 py-0.5 rounded-md font-semibold">Gemini Flash</span>
        </div>

        <p className="text-xs text-slate-400 mb-5 leading-relaxed">
          Describe the theme, design vibe, or sector (e.g., "Cozy coffee shop event", "Gym wear clearance with urgent countdown style", "B2B SaaS product release notes"). Gemini will construct custom layout blocks, select appropriate text copy, CTA actions, and save them as a draft template.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="md:col-span-2 flex flex-col gap-1.5">
            <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Describe Vibe & Content</label>
            <input 
              type="text"
              id="ai-template-prompt-input"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="e.g. Elegant Black Friday coupon with dark themes and gold action buttons..."
              className="px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-blue-500 w-full"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Template Goal</label>
              <select
                value={aiGoal}
                onChange={(e) => setAiGoal(e.target.value)}
                className="px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200"
              >
                <option value="Welcome subscribers">Welcome Pack</option>
                <option value="Sell products / Discount">Promo Sales</option>
                <option value="Event Invitation">Event Invitation</option>
                <option value="SaaS Release notes">Product Updates</option>
                <option value="Survey feedback">Feedback Survey</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Brand Tone</label>
              <select
                value={aiTone}
                onChange={(e) => setAiTone(e.target.value)}
                className="px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200"
              >
                <option value="Friendly and Conversational">Conversational</option>
                <option value="Professional and Trustworthy">Professional</option>
                <option value="Urgent and Bold">Urgent / Bold</option>
                <option value="Minimal and Sleek">Minimal</option>
              </select>
            </div>
          </div>
        </div>

        {/* Action Trigger */}
        <div className="flex items-center justify-between gap-4 mt-6 border-t border-slate-800/60 pt-4 flex-wrap">
          <div className="flex flex-col gap-2 text-xs">
            <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 font-bold">Recommended Presets:</span>
            <div className="flex flex-wrap gap-2">
              <button 
                type="button"
                onClick={() => {
                  setAiPrompt('Summer weekend outdoor camping coupon');
                  setAiGoal('Sell products / Discount');
                  setAiTone('Urgent and Bold');
                }} 
                className="px-2.5 py-1 text-[10px] font-medium bg-slate-950 hover:bg-slate-800 border border-slate-800/80 hover:border-blue-500/50 rounded-lg text-slate-300 transition-all cursor-pointer"
              >
                ⛺ Camping Coupon
              </button>
              <button 
                type="button"
                onClick={() => {
                  setAiPrompt('E-learning masterclass introductory guide');
                  setAiGoal('Welcome subscribers');
                  setAiTone('Friendly and Conversational');
                }} 
                className="px-2.5 py-1 text-[10px] font-medium bg-slate-950 hover:bg-slate-800 border border-slate-800/80 hover:border-blue-500/50 rounded-lg text-slate-300 transition-all cursor-pointer"
              >
                🎓 Masterclass Guide
              </button>
              <button 
                type="button"
                onClick={() => {
                  setAiPrompt('Sleek software startup beta enrollment invitation');
                  setAiGoal('SaaS Release notes');
                  setAiTone('Minimal and Sleek');
                }} 
                className="px-2.5 py-1 text-[10px] font-medium bg-slate-950 hover:bg-slate-800 border border-slate-800/80 hover:border-blue-500/50 rounded-lg text-slate-300 transition-all cursor-pointer"
              >
                🚀 Beta Invite
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleAiTemplateGenerate}
              disabled={aiLoading || aiSeqLoading}
              id="ai-template-gen-submit-btn"
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-md active:scale-95 cursor-pointer"
            >
              {aiLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Generating Page...</span>
                </>
              ) : (
                <>
                  <Sparkle className="h-3.5 w-3.5 text-blue-400" />
                  <span>Generate Single Page</span>
                </>
              )}
            </button>

            <button
              onClick={handleAiSequenceGenerate}
              disabled={aiLoading || aiSeqLoading}
              id="ai-sequence-gen-submit-btn"
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-md shadow-blue-500/10 active:scale-95 cursor-pointer"
            >
              {aiSeqLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Generating 3-Page Sequence...</span>
                </>
              ) : (
                <>
                  <Layers className="h-3.5 w-3.5" />
                  <span>Generate 3-Page Sequence</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* AI Progress / Notifications */}
        {aiError && (
          <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex gap-2 text-xs text-red-400" id="ai-template-error">
            <AlertCircle className="h-4 w-4 text-red-400 mt-0.5" />
            <span>{aiError}</span>
          </div>
        )}

        {successMsg && (
          <div className="mt-4 p-3 bg-emerald-500/15 border border-emerald-500/20 rounded-xl flex gap-2 text-xs text-emerald-400" id="ai-template-success">
            <CheckCircle className="h-4 w-4 text-emerald-400 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}
      </motion.div>

      {/* Grid Subheading */}
      <motion.div variants={itemVariants} className="mb-6">
        <h2 className="text-xl font-display font-bold text-slate-800">Layout Collection</h2>
        <p className="text-xs text-slate-400 mt-0.5">Explore standard layouts and your saved custom-generated templates.</p>
      </motion.div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="templates-grid">
        {activeTemplates.map((temp) => {
          const isCustom = !temp.id.startsWith('temp_');
          
          return (
            <motion.div 
              key={temp.id}
              id={`template-card-${temp.id}`}
              variants={itemVariants}
              className="bg-white rounded-2xl border border-slate-100 hover:border-blue-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between relative group"
            >
              {/* Badge for custom generated templates */}
              {isCustom && (
                <span className="absolute top-4 right-4 bg-indigo-50 text-indigo-600 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border border-indigo-100">
                  Custom AI
                </span>
              )}

              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-2 rounded-xl w-10 h-10 flex items-center justify-center ${isCustom ? 'bg-indigo-50 text-indigo-600' : 'bg-blue-50 text-blue-600'}`}>
                    {isCustom ? (
                      <Zap className="h-5 w-5 text-indigo-600 animate-pulse" />
                    ) : (
                      <FileSpreadsheet className="h-5 w-5 text-blue-600" />
                    )}
                  </div>
                  
                  {/* Miniature block blueprint visualizer */}
                  <div className="flex gap-1 bg-slate-50 p-1.5 rounded-lg border border-slate-100/80" title="Block elements structure">
                    {(temp.blocks || []).slice(0, 7).map((b, i) => {
                      let color = 'bg-slate-300';
                      if (b.type === 'header') color = 'bg-blue-500';
                      if (b.type === 'text') color = 'bg-slate-400';
                      if (b.type === 'button') color = 'bg-emerald-500';
                      if (b.type === 'image') color = 'bg-indigo-400';
                      if (b.type === 'divider') color = 'bg-slate-200';
                      if (b.type === 'footer') color = 'bg-slate-300';
                      return (
                        <span 
                          key={i} 
                          className={`w-2.5 h-1.5 rounded-full ${color}`} 
                          style={{
                            opacity: b.type === 'divider' ? 0.3 : 1
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
                <h3 className="text-lg font-display font-bold text-slate-900 pr-12 line-clamp-1">{temp.name}</h3>
                <p className="text-slate-500 text-sm mt-2 leading-relaxed line-clamp-3">{temp.description}</p>
              </div>

              <div className="bg-slate-50/50 px-6 py-4 rounded-b-2xl border-t border-slate-100 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <button
                    id={`preview-temp-btn-${temp.id}`}
                    onClick={() => setSelectedPreview(temp)}
                    className="text-xs text-slate-500 hover:text-slate-800 font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Eye className="h-4 w-4" />
                    <span>Quick View</span>
                  </button>

                  {/* Allow deleting custom templates */}
                  {isCustom && (
                    <button
                      id={`delete-temp-btn-${temp.id}`}
                      onClick={() => onDeleteTemplate(temp.id)}
                      className="text-xs text-slate-400 hover:text-red-500 font-semibold flex items-center gap-1 transition-colors"
                      title="Delete Template"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                
                <button 
                  id={`use-temp-btn-${temp.id}`}
                  onClick={() => onCreateCampaignFromTemplate(temp)}
                  className="text-xs text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1.5 transition-colors"
                >
                  <span>Draft Campaign</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Preview Modal Overlay */}
      {selectedPreview && (
        <div 
          onClick={() => setSelectedPreview(null)}
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn"
          id="template-preview-overlay"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-slate-100 shadow-xl max-w-lg w-full max-h-[85vh] flex flex-col justify-between overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-slate-800 text-lg">{selectedPreview.name}</h3>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5 uppercase">Responsive Block Elements Preview</p>
              </div>
              <button 
                onClick={() => setSelectedPreview(null)}
                className="text-xs text-slate-400 hover:text-slate-600 font-semibold uppercase tracking-wider font-mono"
              >
                Close
              </button>
            </div>

            {/* Simulated Live Frame body */}
            <div className="p-6 overflow-y-auto bg-slate-50 flex-1 flex justify-center">
              <div className="w-full max-w-md bg-white p-6 rounded-xl border border-slate-200 text-sm shadow-sm">
                {(selectedPreview.blocks || []).map((b) => (
                  <div key={b.id} className="mb-4">
                    {b.type === 'header' && (
                      <h3 className="font-bold text-slate-800" style={{ textAlign: b.style?.align || 'center', fontSize: b.style?.fontSize || '18px', color: b.style?.color || '#1e293b' }}>
                        {b.content}
                      </h3>
                    )}
                    {b.type === 'text' && (
                      <p className="text-slate-600 leading-relaxed text-xs mt-1 whitespace-pre-wrap" style={{ textAlign: b.style?.align || 'left', fontSize: b.style?.fontSize || '13px', color: b.style?.color || '#475569' }}>
                        {b.content}
                      </p>
                    )}
                    {b.type === 'button' && (
                      <div className="py-1" style={{ textAlign: b.style?.align || 'center' }}>
                        <span className="inline-block text-xs font-semibold rounded-md text-white px-4 py-2" style={{ backgroundColor: b.style?.backgroundColor || '#2563eb', color: b.style?.color || '#ffffff' }}>
                          {b.content}
                        </span>
                      </div>
                    )}
                    {b.type === 'image' && (
                      <img src={b.content || 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=400&q=80'} className="w-full rounded-lg h-32 object-cover my-2" alt="Banner" />
                    )}
                    {b.type === 'divider' && <div className="border-t border-slate-200 my-3"></div>}
                    {b.type === 'footer' && (
                      <p className="text-[10px] text-slate-400 mt-4 text-center border-t border-slate-100 pt-2" style={{ textAlign: b.style?.align || 'center', fontSize: b.style?.fontSize || '10px', color: b.style?.color || '#94a3b8' }}>
                        {b.content}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 text-right">
              <button 
                id="modal-use-template-btn"
                onClick={() => {
                  onCreateCampaignFromTemplate(selectedPreview);
                  setSelectedPreview(null);
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-md transition-colors"
              >
                Use this Template
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
