import React from 'react';
import { motion } from 'motion/react';
import { 
  Sparkles, 
  Plus, 
  Trash2, 
  Layout, 
  Type, 
  ExternalLink, 
  Maximize2, 
  CheckCircle, 
  AlertCircle,
  HelpCircle,
  Clock,
  ArrowRight,
  Sparkle,
  Loader2
} from 'lucide-react';
import { Campaign, DragDropBlock, EmailTemplate } from '../types';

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

interface CampaignEditorProps {
  editingCampaign: Campaign | null;
  onSaveCampaign: (campaign: Partial<Campaign>) => void;
  onCancel: () => void;
  templates: EmailTemplate[];
}

export default function CampaignEditor({ 
  editingCampaign, 
  onSaveCampaign, 
  onCancel,
  templates
}: CampaignEditorProps) {
  // Campaign Metadata State
  const [name, setName] = React.useState(editingCampaign?.name || '');
  const [subjectA, setSubjectA] = React.useState(editingCampaign?.subjectA || '');
  const [bodyA, setBodyA] = React.useState(editingCampaign?.bodyA || '');
  
  // A/B Testing state
  const [isABTest, setIsABTest] = React.useState(editingCampaign?.isABTest || false);
  const [subjectB, setSubjectB] = React.useState(editingCampaign?.subjectB || '');
  const [bodyB, setBodyB] = React.useState(editingCampaign?.bodyB || '');
  
  // Scheduling State
  const [isScheduled, setIsScheduled] = React.useState(!!editingCampaign?.scheduledAt);
  const [scheduledDate, setScheduledDate] = React.useState(() => {
    if (editingCampaign?.scheduledAt) {
      return new Date(editingCampaign.scheduledAt).toISOString().split('T')[0];
    }
    return '';
  });
  const [scheduledTime, setScheduledTime] = React.useState(() => {
    if (editingCampaign?.scheduledAt) {
      const parts = new Date(editingCampaign.scheduledAt).toTimeString().split(':');
      return `${parts[0]}:${parts[1]}`;
    }
    return '';
  });

  // Visual drag-and-drop / blocks state
  const defaultBlocks: DragDropBlock[] = [
    { id: '1', type: 'header', content: 'Welcome to Maileo AI!', style: { align: 'center', fontSize: '24px', color: '#1e293b' } },
    { id: '2', type: 'text', content: 'Thank you for connecting with us. We are thrilled to share our latest updates, personalized promotions, and bespoke marketing advice with you.', style: { align: 'left', fontSize: '15px', color: '#475569' } },
    { id: '3', type: 'button', content: 'Claim Your Special Offer', style: { align: 'center', color: '#ffffff', backgroundColor: '#2563eb', padding: '10px 20px' } },
    { id: '4', type: 'divider', content: '' },
    { id: '5', type: 'footer', content: 'You are receiving this email because you subscribed on our web forms. Unsubscribe instantly.', style: { align: 'center', fontSize: '12px', color: '#94a3b8' } }
  ];

  const [blocksA, setBlocksA] = React.useState<DragDropBlock[]>(() => {
    if (editingCampaign?.blocksA) return editingCampaign.blocksA;
    return defaultBlocks;
  });

  const [selectedBlockId, setSelectedBlockId] = React.useState<string | null>(null);

  // AI Prompt panel states
  const [aiPrompt, setAiPrompt] = React.useState('');
  const [aiGoal, setAiGoal] = React.useState('Increase sign-ups for my SaaS app');
  const [aiTone, setAiTone] = React.useState('Professional and trustworthy');
  const [aiLoading, setAiLoading] = React.useState(false);
  const [aiError, setAiError] = React.useState('');
  const [aiOutput, setAiOutput] = React.useState<any>(null); // For custom output responses
  const [aiSuggestions, setAiSuggestions] = React.useState<string[]>([]);

  // Update HTML body whenever blocks change
  React.useEffect(() => {
    const html = compileBlocksToHtml(blocksA);
    setBodyA(html);
  }, [blocksA]);

  // Compile DragDropBlocks to real styled HTML
  const compileBlocksToHtml = (blocksList: DragDropBlock[]): string => {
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
          <a href="https://example.com" style="display: inline-block; background-color: ${bgColor}; color: ${color}; font-weight: 500; font-size: 15px; text-decoration: none; padding: ${padding}; border-radius: 6px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">${b.content}</a>
        </div>`;
      } else if (b.type === 'divider') {
        html += `<hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;" />`;
      } else if (b.type === 'footer') {
        html += `<p style="text-align: ${align}; color: ${color}; font-size: ${fontSize}; line-height: 1.4; margin-top: 30px; border-t: 1px solid #f1f5f9; padding-top: 15px;">${b.content}</p>`;
      } else if (b.type === 'image') {
        html += `<div style="text-align: ${align}; margin: 15px 0;">
          <img src="${b.content || 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=400&q=80'}" style="max-width: 100%; height: auto; border-radius: 8px;" alt="Banner" />
        </div>`;
      }
    });

    html += `</div>`;
    return html;
  };

  // Block management
  const addBlock = (type: DragDropBlock['type']) => {
    const id = Date.now().toString();
    let newBlock: DragDropBlock = { id, type, content: '' };

    if (type === 'header') {
      newBlock = { id, type, content: 'Special Campaign Title', style: { align: 'center', fontSize: '22px', color: '#1e293b' } };
    } else if (type === 'text') {
      newBlock = { id, type, content: 'Your new promotional details or newsletter stories go here.', style: { align: 'left', fontSize: '15px', color: '#475569' } };
    } else if (type === 'button') {
      newBlock = { id, type, content: 'Click to Claim', style: { align: 'center', color: '#ffffff', backgroundColor: '#3b82f6', padding: '10px 20px' } };
    } else if (type === 'divider') {
      newBlock = { id, type, content: '' };
    } else if (type === 'footer') {
      newBlock = { id, type, content: 'Maileo Systems Ltd • 123 Infinite Loop, Cupertino CA', style: { align: 'center', fontSize: '11px', color: '#94a3b8' } };
    } else if (type === 'image') {
      newBlock = { id, type, content: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=400&q=80', style: { align: 'center' } };
    }

    setBlocksA([...blocksA, newBlock]);
    setSelectedBlockId(id);
  };

  const deleteBlock = (id: string) => {
    setBlocksA(blocksA.filter(b => b.id !== id));
    if (selectedBlockId === id) setSelectedBlockId(null);
  };

  const updateBlockContent = (id: string, content: string) => {
    setBlocksA(blocksA.map(b => b.id === id ? { ...b, content } : b));
  };

  const updateBlockStyle = (id: string, styleKey: string, val: any) => {
    setBlocksA(blocksA.map(b => {
      if (b.id === id) {
        return {
          ...b,
          style: {
            ...(b.style || {}),
            [styleKey]: val
          }
        };
      }
      return b;
    }));
  };

  // Gemini AI operations
  const handleAiGenerate = async (type: 'subject' | 'body' | 'variations' | 'suggestions') => {
    setAiLoading(true);
    setAiError('');
    setAiOutput(null);

    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          prompt: aiPrompt || 'Craft a welcome promotion for our loyalty program subscribers.',
          campaignGoal: aiGoal,
          recipientTone: aiTone,
          originalSubject: subjectA,
          originalBody: bodyA
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'AI generation failed');

      const textOutput = data.output;
      
      const cleanJsonString = (str: string) => {
        const trimmed = str.trim();
        if (trimmed.startsWith('```')) {
          return trimmed.replace(/^```(?:json)?\n?/i, '').replace(/\n?```$/, '').trim();
        }
        return trimmed;
      };

      if (type === 'subject') {
        const subjects = JSON.parse(cleanJsonString(textOutput));
        setAiOutput({ type: 'subjects', data: subjects });
      } else if (type === 'body') {
        // Set the body content blocks
        // For simplicity, let's inject a new text block representing the AI-generated HTML
        const newBlock: DragDropBlock = {
          id: Date.now().toString(),
          type: 'text',
          content: textOutput.replace(/<\/?[^>]+(>|$)/g, ""), // Strip tags for plain visual block, or compile it
          style: { align: 'left', fontSize: '15px', color: '#0f172a' }
        };
        // Update the main body A directly
        setBodyA(textOutput);
        // Create matching blocks representing the layout
        setBlocksA([
          { id: '1', type: 'header', content: 'AI Generated Campaign Draft', style: { align: 'center', fontSize: '24px', color: '#1e293b' } },
          { id: '2', type: 'text', content: textOutput, style: { align: 'left', fontSize: '15px', color: '#0f172a' } }
        ]);
      } else if (type === 'variations') {
        const parsed = JSON.parse(cleanJsonString(textOutput));
        setSubjectB(parsed.subjectB);
        setBodyB(parsed.bodyB);
        setIsABTest(true);
        setAiOutput({ type: 'variations', data: parsed });
      } else if (type === 'suggestions') {
        const suggestions = JSON.parse(cleanJsonString(textOutput));
        setAiSuggestions(suggestions);
      }
    } catch (err: any) {
      console.error('AI Error:', err);
      setAiError(err.message || 'Failed to connect to backend AI servers.');
    } finally {
      setAiLoading(false);
    }
  };

  // Submit and Save
  const handleSave = () => {
    if (!name) {
      alert('Please enter a Campaign Name');
      return;
    }
    if (!subjectA) {
      alert('Please enter an Email Subject Line');
      return;
    }

    let scheduledAt: string | undefined = undefined;
    if (isScheduled && scheduledDate && scheduledTime) {
      scheduledAt = new Date(`${scheduledDate}T${scheduledTime}`).toISOString();
    }

    onSaveCampaign({
      id: editingCampaign?.id,
      name,
      status: isScheduled ? 'scheduled' : 'draft',
      subjectA,
      bodyA,
      blocksA,
      isABTest,
      subjectB: isABTest ? subjectB : '',
      bodyB: isABTest ? bodyB : '',
      scheduledAt
    });
  };

  const selectedBlock = blocksA.find(b => b.id === selectedBlockId);

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex-1 flex flex-col md:flex-row overflow-hidden bg-slate-50" 
      id="campaign-editor-layout"
    >
      
      {/* LEFT PANEL: Metadata & Logistics Settings */}
      <motion.div variants={itemVariants} className="w-full md:w-80 bg-white border-r border-slate-200 overflow-y-auto p-6 flex flex-col justify-between" id="editor-left-sidebar">
        <div className="flex flex-col gap-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-display font-bold text-slate-900">Campaign Details</h2>
            <p className="text-xs text-slate-400 mt-1 uppercase font-mono tracking-wider">Configure setup</p>
          </div>

          {/* Name Input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Campaign Name</label>
            <input 
              type="text"
              id="campaign-name-input"
              placeholder="Summer Launch Newsletter"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-500 text-sm text-slate-800"
            />
          </div>

          {/* Subject A */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Email Subject Line</label>
            <input 
              type="text"
              id="campaign-subject-a-input"
              placeholder="Unlock 20% off your next purchase! 🚀"
              value={subjectA}
              onChange={(e) => setSubjectA(e.target.value)}
              className="px-3.5 py-2 border border-slate-200 rounded-xl focus:outline-hidden focus:border-blue-500 text-sm text-slate-800"
            />
          </div>

          {/* A/B Split Test Toggle */}
          <div className="border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-slate-800">A/B Split Test</span>
                <span className="text-xs text-slate-400">Alternate versions to measure CTR</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={isABTest}
                  onChange={(e) => setIsABTest(e.target.checked)}
                  className="sr-only peer" 
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {isABTest && (
              <div className="mt-4 p-4 bg-indigo-50/50 rounded-xl border border-indigo-100/60 flex flex-col gap-4 animate-fadeIn">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-indigo-900 font-mono">SUBJECT B (TEST VERSION)</label>
                  <input 
                    type="text"
                    placeholder="We noticed you looking... Here is 20% off!"
                    value={subjectB}
                    onChange={(e) => setSubjectB(e.target.value)}
                    className="px-3 py-1.5 bg-white border border-indigo-200 rounded-lg text-xs text-slate-800"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Schedule Toggle */}
          <div className="border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-slate-800">Schedule Send</span>
                <span className="text-xs text-slate-400">Queue campaign for later</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={isScheduled}
                  onChange={(e) => setIsScheduled(e.target.checked)}
                  className="sr-only peer" 
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {isScheduled && (
              <div className="mt-4 flex flex-col gap-3 p-4 bg-amber-50/50 rounded-xl border border-amber-100 flex-col animate-fadeIn">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-semibold text-amber-900 font-mono">DATE</label>
                  <input 
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="px-3 py-1.5 bg-white border border-amber-200 rounded-lg text-xs text-slate-800"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-semibold text-amber-900 font-mono">TIME</label>
                  <input 
                    type="time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="px-3 py-1.5 bg-white border border-amber-200 rounded-lg text-xs text-slate-800"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-3 border-t border-slate-100 pt-6 mt-6">
          <button 
            onClick={onCancel}
            className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button 
            id="editor-save-btn"
            onClick={handleSave}
            className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl shadow-md transition-colors"
          >
            Save Template
          </button>
        </div>
      </motion.div>

      {/* MIDDLE PANEL: Drag-and-Drop Interactive Canvas */}
      <motion.div variants={itemVariants} className="flex-1 flex flex-col overflow-hidden" id="editor-middle-canvas">
        {/* Toolbelt to add Blocks */}
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4 overflow-x-auto shrink-0" id="editor-canvas-toolbelt">
          <div className="flex items-center gap-2">
            <Layout className="h-4 w-4 text-slate-400" />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">Add Layout Blocks:</span>
          </div>
          <div className="flex items-center gap-2">
            <button 
              id="add-header-block-btn"
              onClick={() => addBlock('header')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-lg text-xs font-medium transition-all hover:scale-105"
            >
              <Type className="h-3.5 w-3.5" />
              <span>Header</span>
            </button>
            <button 
              id="add-text-block-btn"
              onClick={() => addBlock('text')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-lg text-xs font-medium transition-all hover:scale-105"
            >
              <Type className="h-3.5 w-3.5" />
              <span>Text</span>
            </button>
            <button 
              id="add-button-block-btn"
              onClick={() => addBlock('button')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-lg text-xs font-medium transition-all hover:scale-105"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>CTA Button</span>
            </button>
            <button 
              id="add-image-block-btn"
              onClick={() => addBlock('image')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-lg text-xs font-medium transition-all hover:scale-105"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Image</span>
            </button>
            <button 
              id="add-divider-block-btn"
              onClick={() => addBlock('divider')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-lg text-xs font-medium transition-all hover:scale-105"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Divider</span>
            </button>
            <button 
              id="add-footer-block-btn"
              onClick={() => addBlock('footer')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-lg text-xs font-medium transition-all hover:scale-105"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Footer</span>
            </button>
          </div>
        </div>

        {/* Visual Live Canvas */}
        <div className="flex-1 overflow-y-auto p-8 flex flex-col items-center gap-4" id="visual-editor-container">
          <div className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-sm p-8 min-h-[450px] relative transition-all">
            
            {/* Header outline indicator */}
            <div className="text-center pb-5 mb-5 border-b border-slate-100">
              <span className="text-[10px] font-mono text-slate-400 block uppercase">To: subscribers@audience-list.com</span>
              <span className="text-sm font-semibold text-slate-700 block mt-1">Subject: {subjectA || '(No Subject Line Written Yet)'}</span>
            </div>

            {/* Render block list with click-to-edit capabilities */}
            <div className="flex flex-col gap-4">
              {blocksA.map((b) => {
                const isSelected = selectedBlockId === b.id;
                const align = b.style?.align || 'left';
                const color = b.style?.color || '#0f172a';
                const fontSize = b.style?.fontSize || '16px';
                const bgColor = b.style?.backgroundColor || '#3b82f6';
                const padding = b.style?.padding || '10px 20px';

                return (
                  <div 
                    key={b.id}
                    id={`builder-block-${b.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedBlockId(b.id);
                    }}
                    className={`relative p-3.5 border rounded-xl cursor-pointer group transition-all duration-150
                      ${isSelected 
                        ? 'border-blue-500 bg-blue-50/20 ring-1 ring-blue-500' 
                        : 'border-slate-100 hover:border-slate-300 hover:bg-slate-50/50'
                      }
                    `}
                  >
                    {/* Delete block bubble */}
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteBlock(b.id);
                      }}
                      className="absolute -top-2.5 -right-2.5 p-1 bg-white hover:bg-red-50 text-slate-400 hover:text-red-500 border border-slate-100 rounded-full shadow-xs transition-all opacity-0 group-hover:opacity-100 z-10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>

                    {/* Rendering different elements based on block types */}
                    {b.type === 'header' && (
                      <h2 
                        className={`font-bold leading-tight`}
                        style={{ textAlign: align, color, fontSize }}
                      >
                        {b.content || 'Click to write header text...'}
                      </h2>
                    )}

                    {b.type === 'text' && (
                      <p 
                        className="leading-relaxed whitespace-pre-wrap"
                        style={{ textAlign: align, color, fontSize }}
                        dangerouslySetInnerHTML={{ __html: b.content || 'Click to write paragraph body...' }}
                      />
                    )}

                    {b.type === 'button' && (
                      <div className="py-2" style={{ textAlign: align }}>
                        <span 
                          className="inline-block font-semibold rounded-lg text-center shadow-inner cursor-pointer"
                          style={{ color, backgroundColor: bgColor, padding }}
                        >
                          {b.content || 'Click to style button CTA'}
                        </span>
                      </div>
                    )}

                    {b.type === 'image' && (
                      <div className="py-2" style={{ textAlign: align }}>
                        <img 
                          src={b.content || 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=400&q=80'} 
                          className="max-w-full h-auto rounded-lg inline-block" 
                          alt="Layout banner" 
                        />
                      </div>
                    )}

                    {b.type === 'divider' && (
                      <div className="my-2 border-t border-slate-200"></div>
                    )}

                    {b.type === 'footer' && (
                      <p 
                        className="leading-normal mt-2 border-t border-slate-100 pt-3"
                        style={{ textAlign: align, color, fontSize }}
                      >
                        {b.content || 'Click to write company footer rules...'}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Click blank space to reset */}
            <div className="mt-8 pt-4 border-t border-slate-100 text-center">
              <span className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">Visual Canvas Core</span>
            </div>
          </div>

          {/* Active Block Inspector/Editor Controls */}
          {selectedBlock && (
            <div className="w-full max-w-xl bg-white border border-slate-200 p-5 rounded-2xl shadow-xs" id="active-block-inspector">
              <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
                <span className="text-xs font-mono font-bold text-slate-500 uppercase">Block Editor ({selectedBlock.type})</span>
                <button onClick={() => setSelectedBlockId(null)} className="text-xs text-slate-400 hover:text-slate-600 font-semibold">Done</button>
              </div>

              <div className="flex flex-col gap-4 text-sm">
                {/* Content text-editor */}
                {selectedBlock.type !== 'divider' && (
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 uppercase">Text/Content</label>
                    {selectedBlock.type === 'text' ? (
                      <textarea
                        value={selectedBlock.content}
                        onChange={(e) => updateBlockContent(selectedBlock.id, e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-sans"
                        rows={4}
                      />
                    ) : (
                      <input
                        type="text"
                        value={selectedBlock.content}
                        onChange={(e) => updateBlockContent(selectedBlock.id, e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-sans text-slate-800"
                      />
                    )}
                  </div>
                )}

                {/* Styling Options */}
                {selectedBlock.type !== 'divider' && (
                  <div className="grid grid-cols-2 gap-4">
                    {/* Align */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">Alignment</label>
                      <select
                        value={selectedBlock.style?.align || 'left'}
                        onChange={(e) => updateBlockStyle(selectedBlock.id, 'align', e.target.value)}
                        className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                      >
                        <option value="left">Left</option>
                        <option value="center">Center</option>
                        <option value="right">Right</option>
                      </select>
                    </div>

                    {/* Font Size */}
                    {selectedBlock.type !== 'image' && (
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Font Size</label>
                        <select
                          value={selectedBlock.style?.fontSize || '16px'}
                          onChange={(e) => updateBlockStyle(selectedBlock.id, 'fontSize', e.target.value)}
                          className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                        >
                          <option value="12px">Small (12px)</option>
                          <option value="15px">Regular (15px)</option>
                          <option value="18px">Medium (18px)</option>
                          <option value="22px">Large (22px)</option>
                          <option value="26px">X-Large (26px)</option>
                        </select>
                      </div>
                    )}

                    {/* Color / background customization */}
                    {selectedBlock.type === 'button' && (
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Button Background</label>
                        <input
                          type="color"
                          value={selectedBlock.style?.backgroundColor || '#3b82f6'}
                          onChange={(e) => updateBlockStyle(selectedBlock.id, 'backgroundColor', e.target.value)}
                          className="h-8 w-full border border-slate-200 rounded-lg p-0 cursor-pointer"
                        />
                      </div>
                    )}

                    {selectedBlock.type !== 'image' && (
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Text Color</label>
                        <input
                          type="color"
                          value={selectedBlock.style?.color || '#000000'}
                          onChange={(e) => updateBlockStyle(selectedBlock.id, 'color', e.target.value)}
                          className="h-8 w-full border border-slate-200 rounded-lg p-0 cursor-pointer"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* RIGHT PANEL: Gemini AI Smart Copywriting Center */}
      <motion.div variants={itemVariants} className="w-full md:w-80 bg-slate-900 text-white border-l border-slate-800 p-6 overflow-y-auto flex flex-col gap-6" id="editor-right-ai-sidebar">
        <div className="border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-400" />
            <h2 className="text-lg font-display font-bold text-slate-100">AI Assistant</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1 uppercase font-mono tracking-wider">Gemini smart integrations</p>
        </div>

        {/* Campaign Settings context for AI */}
        <div className="flex flex-col gap-4 text-xs">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Campaign Goal</span>
            <input 
              type="text"
              value={aiGoal}
              onChange={(e) => setAiGoal(e.target.value)}
              className="px-3 py-2 bg-slate-850 border border-slate-800 rounded-xl focus:outline-hidden text-slate-200"
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Audience Tone</span>
            <select
              value={aiTone}
              onChange={(e) => setAiTone(e.target.value)}
              className="px-3 py-2 bg-slate-850 border border-slate-800 rounded-xl focus:outline-hidden text-slate-200"
            >
              <option value="Professional and Trustworthy">Professional</option>
              <option value="Friendly and Conversational">Conversational</option>
              <option value="Urgent and Exciting">High Urgency</option>
              <option value="Casual and Humorous">Casual</option>
            </select>
          </div>
        </div>

        {/* AI Action Panel */}
        <div className="flex flex-col gap-4 border-t border-slate-800 pt-5">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-slate-300">Describe what to generate:</span>
            <textarea
              placeholder="e.g. Write a 20% summer sale announcement with a Call to Action."
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-hidden focus:border-blue-500 font-sans"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              id="ai-generate-subject-btn"
              onClick={() => handleAiGenerate('subject')}
              disabled={aiLoading}
              className="py-2 px-3 bg-slate-800 hover:bg-slate-750 disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1"
            >
              <Sparkle className="h-3 w-3 text-blue-400" />
              <span>Subjects</span>
            </button>
            <button
              id="ai-generate-body-btn"
              onClick={() => handleAiGenerate('body')}
              disabled={aiLoading}
              className="py-2 px-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1 shadow-md shadow-blue-500/10"
            >
              <Sparkles className="h-3 w-3 text-white" />
              <span>Draft Email</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <button
              id="ai-generate-variations-btn"
              onClick={() => handleAiGenerate('variations')}
              disabled={aiLoading || !subjectA}
              className="py-2 px-3 bg-indigo-900/60 hover:bg-indigo-900 border border-indigo-800 disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
            >
              <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
              <span>Create A/B Split Variation</span>
            </button>
            <button
              id="ai-generate-suggestions-btn"
              onClick={() => handleAiGenerate('suggestions')}
              disabled={aiLoading || !subjectA}
              className="py-2 px-3 bg-slate-800 hover:bg-slate-750 border border-slate-800 disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
            >
              <Sparkle className="h-3.5 w-3.5 text-slate-400" />
              <span>Get Suggestions</span>
            </button>
          </div>
        </div>

        {/* AI Loading State */}
        {aiLoading && (
          <div className="flex items-center justify-center gap-2.5 py-4 border-t border-slate-800" id="ai-loading-indicator">
            <Loader2 className="h-4 w-4 text-blue-400 animate-spin" />
            <span className="text-xs text-slate-400 font-mono">Gemini thinking...</span>
          </div>
        )}

        {/* AI Error */}
        {aiError && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex gap-2 text-xs text-red-400" id="ai-error-block">
            <AlertCircle className="h-4.5 w-4.5 text-red-400 shrink-0 mt-0.5" />
            <span>{aiError}</span>
          </div>
        )}

        {/* AI Suggestions Review Output */}
        {aiSuggestions.length > 0 && (
          <div className="border-t border-slate-800 pt-5 flex flex-col gap-3" id="ai-suggestions-list">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-400">AI Quality Review Tips:</span>
            <div className="flex flex-col gap-2">
              {aiSuggestions.map((tip, index) => (
                <div key={index} className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs text-slate-300">
                  <span className="font-semibold text-slate-100 block mb-1">Tip #{index + 1}</span>
                  {tip}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI Main Output Displays (e.g., clickable subjects, split variations) */}
        {aiOutput && (
          <div className="border-t border-slate-800 pt-5 flex flex-col gap-3" id="ai-results-panel">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-400">Generated Results:</span>
            
            {/* Clickable subjects display */}
            {aiOutput.type === 'subjects' && (
              <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
                {aiOutput.data.map((subj: string, idx: number) => (
                  <button
                    key={idx}
                    id={`ai-subject-item-${idx}`}
                    onClick={() => setSubjectA(subj)}
                    className="text-left p-3 bg-slate-950 hover:bg-slate-850 hover:border-slate-700 border border-slate-800 rounded-xl text-xs text-slate-300 transition-all flex items-start gap-2 group"
                  >
                    <CheckCircle className="h-3.5 w-3.5 text-slate-500 group-hover:text-blue-400 mt-0.5 shrink-0 transition-colors" />
                    <span>{subj}</span>
                  </button>
                ))}
              </div>
            )}

            {/* A/B Test Variant Creation Display */}
            {aiOutput.type === 'variations' && (
              <div className="p-3 bg-indigo-900/10 border border-indigo-500/20 rounded-xl text-xs flex flex-col gap-2">
                <div className="flex items-center gap-1 text-indigo-400 font-bold font-mono text-[10px]">
                  <CheckCircle className="h-3.5 w-3.5 text-indigo-400" />
                  <span>SPLIT VARIATION CREATED</span>
                </div>
                <span className="text-slate-300">Version B subject has been automatically populated inside the left details tab.</span>
                <span className="font-semibold text-white block mt-1">Subject B: {aiOutput.data.subjectB}</span>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
