import React from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Campaigns from './components/Campaigns';
import CampaignEditor from './components/CampaignEditor';
import Contacts from './components/Contacts';
import Templates from './components/Templates';
import Settings from './components/Settings';
import Auth from './components/Auth';
import { db, auth } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { 
  collection, 
  getDocs, 
  addDoc, 
  doc, 
  setDoc, 
  deleteDoc, 
  getDoc, 
  query, 
  orderBy,
  writeBatch
} from 'firebase/firestore';
import { Campaign, EmailContact, EmailTemplate, SmtpConfig } from './types';
import { AnimatePresence, motion } from 'motion/react';
import { Loader2 } from 'lucide-react';

export default function App() {
  // Session State
  const [userEmail, setUserEmail] = React.useState<string | null>(null);
  const [authChecking, setAuthChecking] = React.useState(true);

  // Layout Routing State
  const [currentTab, setCurrentTab] = React.useState<string>('dashboard');

  // Core Data State
  const [campaigns, setCampaigns] = React.useState<Campaign[]>([]);
  const [contacts, setContacts] = React.useState<EmailContact[]>([]);
  const [templates, setTemplates] = React.useState<EmailTemplate[]>([]);
  const [smtpConfig, setSmtpConfig] = React.useState<SmtpConfig | null>(null);
  const [editingCampaign, setEditingCampaign] = React.useState<Campaign | null>(null);

  // UI state
  const [loading, setLoading] = React.useState(false);

  // 1. Session Auth Listener
  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user && user.email) {
        setUserEmail(user.email);
        fetchCoreData(user.uid);
      } else {
        setUserEmail(null);
        setCampaigns([]);
        setContacts([]);
        setSmtpConfig(null);
        setAuthChecking(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // 2. Fetch Core Database collections from Firestore
  const fetchCoreData = async (uid: string) => {
    setLoading(true);
    try {
      // Create user-specific path to isolate data
      const userDocRef = doc(db, 'users', uid);
      
      // Fetch SMTP Settings Config
      const smtpDocSnap = await getDoc(doc(db, `users/${uid}/settings`, 'smtpConfig'));
      if (smtpDocSnap.exists()) {
        setSmtpConfig(smtpDocSnap.data() as SmtpConfig);
      } else {
        setSmtpConfig(null);
      }

      // Fetch Contacts List
      const contactsSnap = await getDocs(collection(db, `users/${uid}/contacts`));
      const fetchedContacts: EmailContact[] = [];
      contactsSnap.forEach(doc => {
        fetchedContacts.push({ id: doc.id, ...doc.data() } as EmailContact);
      });
      setContacts(fetchedContacts);

      // Fetch Campaigns
      const campaignsQuery = query(
        collection(db, `users/${uid}/campaigns`), 
        orderBy('createdAt', 'desc')
      );
      const campaignsSnap = await getDocs(campaignsQuery);
      const fetchedCampaigns: Campaign[] = [];
      campaignsSnap.forEach(doc => {
        fetchedCampaigns.push({ id: doc.id, ...doc.data() } as Campaign);
      });
      setCampaigns(fetchedCampaigns);

      // Fetch Templates
      const templatesSnap = await getDocs(collection(db, `users/${uid}/templates`));
      const fetchedTemplates: EmailTemplate[] = [];
      templatesSnap.forEach(doc => {
        fetchedTemplates.push({ id: doc.id, ...doc.data() } as EmailTemplate);
      });
      setTemplates(fetchedTemplates);

      // Seed mock contacts if completely empty to give user a rich landing experience
      if (fetchedContacts.length === 0) {
        await seedInitialContacts(uid);
      }

      // Seed mock campaigns if completely empty
      if (fetchedCampaigns.length === 0) {
        await seedInitialCampaigns(uid);
      }

    } catch (err) {
      console.error('Failed to synchronize cloud data:', err);
    } finally {
      setLoading(false);
      setAuthChecking(false);
    }
  };

  const seedInitialCampaigns = async (uid: string) => {
    const compileBlocksToHtmlLocal = (blocksList: any[]): string => {
      let html = `<div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #ffffff; border-radius: 8px; border: 1px solid #f1f5f9;">`;
      blocksList.forEach(b => {
        const align = b.style?.align || 'left';
        const color = b.style?.color || '#0f172a';
        const bgColor = b.style?.backgroundColor || '#2563eb';
        const fontSize = b.style?.fontSize || '16px';
        const padding = b.style?.padding || '8px 12px';

        if (b.type === 'header') {
          html += `<h2 style="text-align: ${align}; color: ${color}; font-size: ${fontSize}; font-weight: bold; margin-bottom: 16px; margin-top: 8px;">${b.content}</h2>`;
        } else if (b.type === 'text') {
          html += `<p style="text-align: ${align}; color: ${color}; font-size: ${fontSize}; line-height: 1.6; margin-bottom: 14px;">${b.content.replace(/\n/g, '<br />')}</p>`;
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

    const blocks1_A = [
      { id: '1', type: 'header', content: 'SUMMER CLEARANCE LIVE ☀️', style: { align: 'center', fontSize: '26px', color: '#b45309' } },
      { id: '2', type: 'image', content: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80' },
      { id: '3', type: 'text', content: 'The hot temperatures are soaring, and so are the savings! We have slashed prices by up to 50% across our entire premium wear catalog.\nUse checkout code: SUMMER50.' },
      { id: '4', type: 'button', content: 'Shop the Clearance Sale', style: { align: 'center', color: '#ffffff', backgroundColor: '#b45309', padding: '12px 24px' } },
      { id: '5', type: 'divider', content: '' },
      { id: '6', type: 'footer', content: 'Offer valid until midnight. Exclusions apply.' }
    ];

    const blocks1_B = [
      { id: '1', type: 'header', content: 'SUN, STYLE & SAVINGS 🌴', style: { align: 'center', fontSize: '26px', color: '#0369a1' } },
      { id: '2', type: 'image', content: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80' },
      { id: '3', type: 'text', content: 'Tonight, treat yourself. Everything in our summer styling catalog is now 50% off. No gates, no minimum order required.\nCode: HOTSUMMER.' },
      { id: '4', type: 'button', content: 'Claim 50% Discount Now', style: { align: 'center', color: '#ffffff', backgroundColor: '#0369a1', padding: '12px 24px' } },
      { id: '5', type: 'divider', content: '' },
      { id: '6', type: 'footer', content: 'Promo code automatically active at checkout.' }
    ];

    const blocks2 = [
      { id: '1', type: 'header', content: 'RESERVE YOUR FREE SEAT 🔓', style: { align: 'center', fontSize: '25px', color: '#4f46e5' } },
      { id: '2', type: 'image', content: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80' },
      { id: '3', type: 'text', content: 'Writing high-converting copy doesn\'t have to be guesswork. In this live 90-minute workshop, we will map out the 5 exact copywriting models used by the top 1% brands.\nDate: July 15, 2026.' },
      { id: '4', type: 'button', content: 'Register for Live Masterclass', style: { align: 'center', color: '#ffffff', backgroundColor: '#4f46e5', padding: '12px 24px' } },
      { id: '5', type: 'divider', content: '' },
      { id: '6', type: 'footer', content: 'Hosted on Maileo Live. Replays sent to registered attendees.' }
    ];

    const blocks3 = [
      { id: '1', type: 'header', content: 'YOU ARE CORDIALLY INVITED ✨', style: { align: 'center', fontSize: '25px', color: '#d97706' } },
      { id: '2', type: 'image', content: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80' },
      { id: '3', type: 'text', content: 'Join us for an exclusive private showcase of next-generation digital intelligence tools. Learn how modern digital creators use hyper-customization to scale conversion ratios by over 200%.' },
      { id: '4', type: 'button', content: 'Claim VIP Entry Pass', style: { align: 'center', color: '#ffffff', backgroundColor: '#1e1b4b', padding: '12px 24px' } },
      { id: '5', type: 'divider', content: '' },
      { id: '6', type: 'footer', content: 'Invitation code: LUXE-990. Non-transferable VIP clearance.' }
    ];

    const demoCampaigns = [
      {
        name: 'Summer Clearance Mega Sale',
        status: 'completed',
        subjectA: '⚡ Flash Sale: 50% OFF summer outfits ends in 4 hours!',
        bodyA: compileBlocksToHtmlLocal(blocks1_A),
        blocksA: blocks1_A,
        isABTest: true,
        subjectB: '🌴 Hot Summer Steals: Save 50% on all styles tonight!',
        bodyB: compileBlocksToHtmlLocal(blocks1_B),
        blocksB: blocks1_B,
        totalContacts: 152,
        deliveredCount: 150,
        opensCount: 98,
        clicksCount: 42,
        bouncesCount: 2,
        sentAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 - 4 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        logs: [
          { timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), event: 'sent', contactEmail: 'sarah.jenkins@example.com', details: 'Delivered successfully via SMTP proxy' },
          { timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 15 * 60 * 1000).toISOString(), event: 'open', contactEmail: 'sarah.jenkins@example.com', details: 'Opened via mobile user-agent' },
          { timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 45 * 60 * 1000).toISOString(), event: 'click', contactEmail: 'sarah.jenkins@example.com', details: 'Clicked link: Shop the Clearance Sale' },
          { timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), event: 'sent', contactEmail: 'marcus@romanempire.com', details: 'Delivered successfully via SMTP proxy' },
          { timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 120 * 60 * 1000).toISOString(), event: 'open', contactEmail: 'marcus@romanempire.com', details: 'Opened via desktop browser' }
        ]
      },
      {
        name: 'Ultimate Copywriting Secrets Masterclass',
        status: 'completed',
        subjectA: '🔓 5 Copywriting models that double your sales conversions',
        bodyA: compileBlocksToHtmlLocal(blocks2),
        blocksA: blocks2,
        isABTest: false,
        totalContacts: 121,
        deliveredCount: 120,
        opensCount: 65,
        clicksCount: 28,
        bouncesCount: 1,
        sentAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000 - 2 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        logs: [
          { timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(), event: 'sent', contactEmail: 'sarah.jenkins@example.com', details: 'Delivered successfully via SMTP proxy' },
          { timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000 + 10 * 60 * 1000).toISOString(), event: 'open', contactEmail: 'sarah.jenkins@example.com', details: 'Opened via mobile user-agent' }
        ]
      },
      {
        name: 'VIP Invitation: Private Pre-Release Portal',
        status: 'draft',
        subjectA: '✨ Private Premium Invite: First-look at next-generation automation',
        bodyA: compileBlocksToHtmlLocal(blocks3),
        blocksA: blocks3,
        isABTest: false,
        totalContacts: 0,
        deliveredCount: 0,
        opensCount: 0,
        clicksCount: 0,
        bouncesCount: 0,
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        logs: []
      }
    ];

    try {
      const batch = writeBatch(db);
      demoCampaigns.forEach(camp => {
        const docRef = doc(collection(db, `users/${uid}/campaigns`));
        batch.set(docRef, camp);
      });
      await batch.commit();

      // Reload campaigns
      const campaignsQuery = query(
        collection(db, `users/${uid}/campaigns`), 
        orderBy('createdAt', 'desc')
      );
      const campaignsSnap = await getDocs(campaignsQuery);
      const fetchedCampaigns: Campaign[] = [];
      campaignsSnap.forEach(doc => {
        fetchedCampaigns.push({ id: doc.id, ...doc.data() } as Campaign);
      });
      setCampaigns(fetchedCampaigns);
    } catch (err) {
      console.error('Failed to seed demo campaigns:', err);
    }
  };

  const seedInitialContacts = async (uid: string) => {
    const demoLeads = [
      { name: 'Sarah Jenkins', email: 'sarah.jenkins@example.com', tags: ['lead', 'vip'], status: 'subscribed', createdAt: new Date().toISOString() },
      { name: 'Marcus Aurelius', email: 'marcus@romanempire.com', tags: ['executive', 'summer'], status: 'subscribed', createdAt: new Date().toISOString() },
      { name: 'Unsubscribed User', email: 'unsub@company.com', tags: ['churned'], status: 'unsubscribed', createdAt: new Date().toISOString() }
    ];

    try {
      const batch = writeBatch(db);
      demoLeads.forEach(lead => {
        const docRef = doc(collection(db, `users/${uid}/contacts`));
        batch.set(docRef, lead);
      });
      await batch.commit();
      
      // Reload contacts
      const contactsSnap = await getDocs(collection(db, `users/${uid}/contacts`));
      const fetchedContacts: EmailContact[] = [];
      contactsSnap.forEach(doc => {
        fetchedContacts.push({ id: doc.id, ...doc.data() } as EmailContact);
      });
      setContacts(fetchedContacts);
    } catch (err) {
      console.error('Failed to seed demo contacts:', err);
    }
  };

  // 3. CRUD actions syncing directly with Firestore
  const handleAddContact = async (newContact: Omit<EmailContact, 'id' | 'createdAt'>) => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;

    try {
      const contactData = {
        ...newContact,
        createdAt: new Date().toISOString()
      };
      const docRef = await addDoc(collection(db, `users/${uid}/contacts`), contactData);
      setContacts([{ id: docRef.id, ...contactData } as EmailContact, ...contacts]);
    } catch (err) {
      console.error('Add contact failed:', err);
    }
  };

  const handleBulkAddContacts = async (newContactsList: Omit<EmailContact, 'id' | 'createdAt'>[]) => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;

    try {
      const batch = writeBatch(db);
      const addedLocal: EmailContact[] = [];

      newContactsList.forEach(c => {
        const docRef = doc(collection(db, `users/${uid}/contacts`));
        const contactData = {
          ...c,
          createdAt: new Date().toISOString()
        };
        batch.set(docRef, contactData);
        addedLocal.push({ id: docRef.id, ...contactData } as EmailContact);
      });

      await batch.commit();
      setContacts([...addedLocal, ...contacts]);
    } catch (err) {
      console.error('Bulk upload failed:', err);
    }
  };

  const handleDeleteContact = async (id: string) => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;

    try {
      await deleteDoc(doc(db, `users/${uid}/contacts`, id));
      setContacts(contacts.filter(c => c.id !== id));
    } catch (err) {
      console.error('Delete contact failed:', err);
    }
  };

  const handleSaveCampaign = async (campaignData: Partial<Campaign>) => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;

    try {
      const campaignId = campaignData.id || doc(collection(db, `users/${uid}/campaigns`)).id;
      const isNew = !campaignData.id;

      const fullCampaign: Omit<Campaign, 'id'> = {
        name: campaignData.name || 'Untitled Campaign',
        status: campaignData.status || 'draft',
        subjectA: campaignData.subjectA || '',
        bodyA: campaignData.bodyA || '',
        blocksA: campaignData.blocksA || [],
        isABTest: campaignData.isABTest || false,
        subjectB: campaignData.subjectB || '',
        bodyB: campaignData.bodyB || '',
        scheduledAt: campaignData.scheduledAt || '',
        sentAt: campaignData.sentAt || '',
        totalContacts: contacts.filter(c => c.status === 'subscribed').length,
        deliveredCount: campaignData.deliveredCount || 0,
        opensCount: campaignData.opensCount || 0,
        clicksCount: campaignData.clicksCount || 0,
        bouncesCount: campaignData.bouncesCount || 0,
        logs: campaignData.logs || [],
        createdAt: campaignData.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await setDoc(doc(db, `users/${uid}/campaigns`, campaignId), fullCampaign);

      const campaignLocalObj: Campaign = { id: campaignId, ...fullCampaign };

      if (isNew) {
        setCampaigns([campaignLocalObj, ...campaigns]);
      } else {
        setCampaigns(campaigns.map(c => c.id === campaignId ? campaignLocalObj : c));
      }

      setEditingCampaign(null);
      setCurrentTab('campaigns');
    } catch (err) {
      console.error('Saving campaign failed:', err);
    }
  };

  const handleDeleteCampaign = async (id: string) => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;

    try {
      await deleteDoc(doc(db, `users/${uid}/campaigns`, id));
      setCampaigns(campaigns.filter(c => c.id !== id));
    } catch (err) {
      console.error('Delete campaign failed:', err);
    }
  };

  const handleSaveTemplate = async (templateData: Omit<EmailTemplate, 'id' | 'createdAt' | 'updatedAt'>) => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;

    try {
      const templateId = doc(collection(db, `users/${uid}/templates`)).id;
      const newTemplate: EmailTemplate = {
        id: templateId,
        ...templateData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await setDoc(doc(db, `users/${uid}/templates`, templateId), {
        name: newTemplate.name,
        description: newTemplate.description,
        blocks: newTemplate.blocks,
        createdAt: newTemplate.createdAt,
        updatedAt: newTemplate.updatedAt
      });

      setTemplates([newTemplate, ...templates]);
    } catch (err) {
      console.error('Saving template failed:', err);
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;

    try {
      await deleteDoc(doc(db, `users/${uid}/templates`, id));
      setTemplates(templates.filter(t => t.id !== id));
    } catch (err) {
      console.error('Delete template failed:', err);
    }
  };

  const handleSaveSmtpConfig = async (newConfig: SmtpConfig) => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;

    try {
      await setDoc(doc(db, `users/${uid}/settings`, 'smtpConfig'), newConfig);
      setSmtpConfig(newConfig);
    } catch (err) {
      console.error('Saving SMTP settings failed:', err);
    }
  };

  const handleCreateCampaignFromTemplate = (template: EmailTemplate) => {
    // Generate campaign outline preloaded with blocks
    const initialCampaignObj: Partial<Campaign> = {
      name: `Promo: ${template.name}`,
      subjectA: `Check out this ${template.name}!`,
      blocksA: template.blocks,
      isABTest: false,
      status: 'draft'
    };
    setEditingCampaign(initialCampaignObj as Campaign);
    setCurrentTab('editor');
  };

  const handleEditCampaign = (campaign: Campaign) => {
    setEditingCampaign(campaign);
    setCurrentTab('editor');
  };

  const handleSendCampaign = async (campaignId: string) => {
    const uid = auth.currentUser?.uid;
    if (!uid || !smtpConfig) return;

    try {
      // Trigger backend bulk delivery proxy
      const response = await fetch('/api/campaigns/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaignId,
          smtpConfig,
          contacts,
          appUrl: window.location.origin
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Server queue rejected campaigns dispatch.');
      
      // Reload stats/campaigns periodically to check progress
      setTimeout(() => fetchCoreData(uid), 3000);
    } catch (err) {
      console.error('Email queue trigger error:', err);
      alert('SMTP trigger dispatch error. Verify ports and connection credentials.');
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  // --- RENDERING ROUTER TAB SELECTOR ---
  const renderTabContent = () => {
    switch (currentTab) {
      case 'dashboard':
        return (
          <Dashboard 
            campaigns={campaigns} 
            contacts={contacts} 
            onNavigate={setCurrentTab} 
            onRefresh={() => auth.currentUser && fetchCoreData(auth.currentUser.uid)}
          />
        );
      case 'campaigns':
        return (
          <Campaigns 
            campaigns={campaigns} 
            contacts={contacts} 
            smtpConfig={smtpConfig}
            onDeleteCampaign={handleDeleteCampaign}
            onSendCampaign={handleSendCampaign}
            onNavigate={setCurrentTab}
            onEditCampaign={handleEditCampaign}
            onSaveCampaign={handleSaveCampaign}
          />
        );
      case 'editor':
        return (
          <CampaignEditor 
            editingCampaign={editingCampaign}
            onSaveCampaign={handleSaveCampaign}
            onCancel={() => {
              setEditingCampaign(null);
              setCurrentTab('campaigns');
            }}
            templates={templates}
          />
        );
      case 'contacts':
        return (
          <Contacts 
            contacts={contacts}
            onAddContact={handleAddContact}
            onBulkAddContacts={handleBulkAddContacts}
            onDeleteContact={handleDeleteContact}
          />
        );
      case 'templates':
        return (
          <Templates 
            templates={templates}
            onCreateCampaignFromTemplate={handleCreateCampaignFromTemplate}
            onDeleteTemplate={handleDeleteTemplate}
            onSaveTemplate={handleSaveTemplate}
          />
        );
      case 'settings':
        return (
          <Settings 
            smtpConfig={smtpConfig} 
            onSaveSmtpConfig={handleSaveSmtpConfig} 
          />
        );
      default:
        return <div className="p-8">Page Not Found</div>;
    }
  };

  // 1. Loader screen while checking sessions
  if (authChecking) {
    return (
      <div className="h-screen w-screen bg-slate-950 flex flex-col items-center justify-center text-white gap-3" id="auth-checking-loader">
        <Loader2 className="h-10 w-10 text-blue-500 animate-spin" />
        <span className="text-sm font-semibold tracking-wide font-display">Securing Marketing Console...</span>
      </div>
    );
  }

  // 2. Auth signup/login page if session is vacant
  if (!userEmail) {
    return <Auth onAuthSuccess={(email) => setUserEmail(email)} />;
  }

  // 3. Core Application Shell
  return (
    <div className="h-screen w-screen flex flex-col md:flex-row overflow-hidden bg-[#05050f] text-slate-200 relative" id="main-app-shell">
      {/* Background ambient glow circles */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[60%] bg-indigo-600/15 rounded-full blur-[120px] pointer-events-none z-0" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[60%] bg-purple-600/15 rounded-full blur-[120px] pointer-events-none z-0" />
      
      {/* Persistent App Sidebar */}
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={(tab) => {
          if (tab !== 'editor') setEditingCampaign(null);
          setCurrentTab(tab);
        }}
        userEmail={userEmail}
        onLogout={handleLogout}
      />

      {/* Main Panel Content Area with AnimatePresence route transition fades */}
      <main className="flex-1 flex flex-col overflow-hidden relative z-10">
        {loading && (
          <div className="absolute top-4 right-4 z-50 bg-white/10 backdrop-blur-md border border-white/10 p-2.5 rounded-xl shadow-lg flex items-center gap-2 text-xs font-semibold text-slate-200 animate-fadeIn">
            <Loader2 className="h-4 w-4 text-indigo-400 animate-spin" />
            <span>Syncing database...</span>
          </div>
        )}
        
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="flex-1 flex flex-col overflow-hidden"
          >
            {renderTabContent()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
