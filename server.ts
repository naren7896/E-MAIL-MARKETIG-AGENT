import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import nodemailer from 'nodemailer';
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  doc, 
  getDoc, 
  updateDoc, 
  arrayUnion, 
  increment 
} from 'firebase/firestore';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Firebase client SDK on the server using the exact config from firebase-applet-config.json
const firebaseConfig = {
  projectId: "ferrous-element-sdzmz",
  appId: "1:758910623389:web:a16fc5921e6a1958adfe74",
  apiKey: "AIzaSyDYnaP2Vgx_fSYhIhIlkQUzg368FpcS6s8",
  authDomain: "ferrous-element-sdzmz.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-2c7db519-0313-4b79-bede-ac6432a95562",
  storageBucket: "ferrous-element-sdzmz.firebasestorage.app",
  messagingSenderId: "758910623389",
  measurementId: ""
};

const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);

// Initialize Gemini API
const geminiApiKey = process.env.GEMINI_API_KEY || '';
const ai = new GoogleGenAI({ 
  apiKey: geminiApiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// --- API ROUTES ---

// 1. AI Content Generation Route
app.post('/api/ai/generate', async (req, res) => {
  try {
    const { type, prompt, campaignGoal, recipientTone, originalSubject, originalBody } = req.body;

    if (!geminiApiKey) {
      return res.status(400).json({ error: 'Gemini API key is not configured in environment secrets.' });
    }

    let systemInstruction = `You are an expert email marketer. Craft highly engaging, high-converting email content. Return ONLY the requested output without any conversational prefix or suffix.`;
    let userPrompt = '';

    if (type === 'subject') {
      userPrompt = `Generate 5 alternative, highly catchy, click-worthy email subject lines.
Goal of Campaign: ${campaignGoal}
Recipient Audience Tone: ${recipientTone}
Context/Prompt: ${prompt}
Format your response as a JSON array of strings, e.g. ["Subject 1", "Subject 2", ...]. Ensure it is valid JSON and nothing else.`;
    } else if (type === 'body') {
      userPrompt = `Write a high-converting HTML email body based on the following:
Goal of Campaign: ${campaignGoal}
Recipient Audience Tone: ${recipientTone}
Context/Prompt: ${prompt}
Include standard HTML tags like <p>, <strong>, <a href="#" style="background-color:#3b82f6;color:white;padding:10px 20px;text-decoration:none;border-radius:5px;display:inline-block;">CTA Button</a>, etc.
Do not wrap in <html> or <body> tags. Just return clean, inline-styled inner HTML.`;
    } else if (type === 'variations') {
      userPrompt = `Provide a personalized alternative variation of the following email subject and body for A/B testing:
Subject: ${originalSubject}
Body: ${originalBody}
Make this new version have a distinct style/angle (e.g., more urgency, curiosity, or value-driven).
Format your response as a JSON object:
{
  "subjectB": "The new subject",
  "bodyB": "The new HTML body with inline styles"
}
Ensure it is valid JSON and nothing else.`;
    } else if (type === 'suggestions') {
      userPrompt = `Analyze this email subject and body and provide 3 smart, actionable optimization suggestions for the campaign.
Subject: ${originalSubject}
Body: ${originalBody}
Format your response as a JSON array of strings, e.g. ["Suggestion 1", "Suggestion 2", "Suggestion 3"]. Ensure it is valid JSON and nothing else.`;
    } else if (type === 'template') {
      userPrompt = `Generate a highly optimized, exceptionally beautiful and modern email newsletter layout template based on this user description:
Description: "${prompt}"
Goal/Context: ${campaignGoal || 'General Marketing'}
Tone: ${recipientTone || 'Professional'}

The response MUST be a valid JSON object matching the following structure:
{
  "name": "An engaging, descriptive name for the template",
  "description": "A precise description of the style, layout, and purpose of this template.",
  "blocks": [
    {
      "type": "header",
      "content": "A compelling heading content",
      "style": { "align": "center", "fontSize": "24px", "color": "#1e293b" }
    },
    {
      "type": "image",
      "content": "A curated real-world Unsplash image URL from the allowed list below",
      "style": { "align": "center" }
    },
    {
      "type": "text",
      "content": "A beautifully drafted, persuasive message paragraph. Write realistic marketing content here.",
      "style": { "align": "left", "fontSize": "15px", "color": "#475569" }
    },
    {
      "type": "button",
      "content": "A strong CTA action button label",
      "style": { "align": "center", "color": "#ffffff", "backgroundColor": "#2563eb", "padding": "12px 24px" }
    },
    {
      "type": "divider",
      "content": ""
    },
    {
      "type": "footer",
      "content": "A footer text with placeholder company details or copyright",
      "style": { "align": "center", "fontSize": "11px", "color": "#94a3b8" }
    }
  ]
}

ALLOWED REAL-WORLD IMAGE URL LIST:
Select EXACTLY one of these real-world, high-quality Unsplash image URLs that best fits your generated layout theme (do not invent other URLs):
- For Tech, Coding, DevOps, Engineering, or AI:
  "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80" (Sleek dark neon developer workstation with code)
  "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80" (High-quality coding setup on Macbook)
  "https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=800&q=80" (Modern sleek technology circuits & device glow)
  "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80" (Abstract futuristic holographic global cloud network)
- For Marketing, Business, Analytics, Growth, Reports:
  "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80" (Macbook displaying clear analytics graphs and charts)
  "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=800&q=80" (Pristine modern table with charts, graphs, notes)
  "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80" (Modern design systems and high-converting SaaS wireframes)
- For E-Commerce, Product Launch, Electronics, Retail:
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80" (Premium minimalist noise-cancelling headphones)
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80" (Minimalist aesthetic white luxury watch product)
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80" (Gorgeous aesthetic boutique shop interior)
- For Masterclass, Webinars, Events, Q&As, Education:
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80" (Interactive digital masterclass on modern notebook screen)
  "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80" (Professional speaker presenting on scenic modern conference stage)
- For VIP Private Invites, Luxury Gala, Premium Deals:
  "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80" (Luxury crystal glasses and sophisticated event venue lights)
  "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80" (High-end executive private workspace presentation details)

Ensure:
1. Make the layouts EXTREMELY STYLISH. Use sophisticated and elegant color palettes. Instead of generic blues and purples, select highly custom colors: e.g. for premium/luxury themes use dark charcoal (#0f172a, #1e293b) with gold accents (#d97706, #b45309); for minimalist themes use crisp black/white (#0f172a with thin borders); for warm/cozy use warm amber/terracotta (#c2410c, #b45309); for high-tech use bright neon sky (#0284c7, #0369a1).
2. "blocks" is an array containing 4 to 8 blocks. Allowed block types: "header", "text", "button", "divider", "footer", "image". Each block must have a unique sequential string id or no id (which will be added by the client).
3. Style keys are optional, but when specified they must match: align ("left" | "center" | "right"), fontSize (e.g. "14px", "16px", "24px"), color (hex color code), backgroundColor (hex color code), padding (e.g. "10px 20px" or "12px 24px").
4. Make copywriting realistic, engaging, and professional. Avoid lazy placeholder text.
5. If you include an "image" block, you MUST use one of the allowed real-world high-quality image URLs provided in the list above matching the theme.
6. Do not include any HTML wrapping. Return ONLY the valid JSON structure and nothing else. No markdown formatting or enclosing backticks.`;
    } else if (type === 'sequence') {
      userPrompt = `Generate a high-converting, professional, and exceptionally stylish 3-page (3 distinct emails) campaign sequence based on this description:
Description: "${prompt}"
Goal/Context: ${campaignGoal || 'General Marketing Sequence'}
Tone: ${recipientTone || 'Friendly and professional'}

The response MUST be a valid JSON array containing EXACTLY 3 objects. Each object represents one email page/template in the sequence, in this specific sequential flow:
1. Email/Page 1: Onboarding/Welcome (Welcome subscriber, introduce value, set expectations)
2. Email/Page 2: Educational Value (Insightful/valuable post or story, building authority or teaching something helpful)
3. Email/Page 3: Product Promotion/Special Pitch (Introduce product or solution with a strong promotional offer or discount coupon)

Each of the 3 templates in the JSON array MUST strictly match the following JSON structure:
{
  "name": "Engaging descriptive name for this specific page/step (e.g., Email 1: Welcome to the Community)",
  "description": "Short explanation of the copywriting strategy for this step.",
  "blocks": [
    {
      "type": "header",
      "content": "Compelling subject line header",
      "style": { "align": "center", "fontSize": "24px", "color": "#1e293b" }
    },
    {
      "type": "image",
      "content": "A curated real-world Unsplash image URL from the allowed list below",
      "style": { "align": "center" }
    },
    {
      "type": "text",
      "content": "Fascinating, persuasive email copy. Use realistic, high-quality, long-form paragraph content matching this sequence step.",
      "style": { "align": "left", "fontSize": "15px", "color": "#475569" }
    },
    {
      "type": "button",
      "content": "Primary CTA button text label",
      "style": { "align": "center", "color": "#ffffff", "backgroundColor": "#2563eb", "padding": "12px 24px" }
    },
    {
      "type": "divider",
      "content": ""
    },
    {
      "type": "footer",
      "content": "Company physical address placeholder footer",
      "style": { "align": "center", "fontSize": "11px", "color": "#94a3b8" }
    }
  ]
}

ALLOWED REAL-WORLD IMAGE URL LIST:
Select EXACTLY one of these real-world, high-quality Unsplash image URLs that best fits your generated layout theme (do not invent other URLs):
- For Tech, Coding, DevOps, Engineering, or AI:
  "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80" (Sleek dark neon developer workstation with code)
  "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80" (High-quality coding setup on Macbook)
  "https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=800&q=80" (Modern sleek technology circuits & device glow)
  "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80" (Abstract futuristic holographic global cloud network)
- For Marketing, Business, Analytics, Growth, Reports:
  "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80" (Macbook displaying clear analytics graphs and charts)
  "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=800&q=80" (Pristine modern table with charts, graphs, notes)
  "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80" (Modern design systems and high-converting SaaS wireframes)
- For E-Commerce, Product Launch, Electronics, Retail:
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80" (Premium minimalist noise-cancelling headphones)
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80" (Minimalist aesthetic white luxury watch product)
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80" (Gorgeous aesthetic boutique shop interior)
- For Masterclass, Webinars, Events, Q&As, Education:
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80" (Interactive digital masterclass on modern notebook screen)
  "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80" (Professional speaker presenting on scenic modern conference stage)
- For VIP Private Invites, Luxury Gala, Premium Deals:
  "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80" (Luxury crystal glasses and sophisticated event venue lights)
  "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80" (High-end executive private workspace presentation details)

Ensure:
1. The root response is a valid JSON array containing EXACTLY 3 templates.
2. Select gorgeous, customized, premium color palettes (e.g., matching the theme/mood, avoiding generic colors. Use dark elegant colors, sleek terracotta, indigo, or emerald green appropriately).
3. Allowed block types: "header", "text", "button", "divider", "footer", "image". Keep 4 to 8 blocks per template.
4. If you include an "image" block, you MUST use one of the allowed real-world high-quality image URLs provided in the list above matching the theme.
5. Return ONLY the valid JSON array and nothing else. No enclosing markdown backticks.`;
    } else {
      userPrompt = prompt;
    }

    let response;
    let success = false;
    let lastError = null;
    const modelsToTry = ['gemini-3.5-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite'];

    for (const modelName of modelsToTry) {
      let retries = 2; // Try up to 3 times per model (initial + 2 retries)
      let backoffMs = 1000;
      
      while (retries >= 0) {
        try {
          response = await ai.models.generateContent({
            model: modelName,
            contents: userPrompt,
            config: {
              systemInstruction,
              responseMimeType: (type === 'subject' || type === 'variations' || type === 'suggestions' || type === 'template' || type === 'sequence') ? 'application/json' : 'text/plain'
            }
          });
          success = true;
          break;
        } catch (err: any) {
          console.warn(`Model ${modelName} call failed (Attempts remaining: ${retries}). Error:`, err.message || err);
          lastError = err;
          
          const errMsg = String(err.message || '');
          const isTransient = errMsg.includes('503') || errMsg.includes('429') || err.status === 503 || err.status === 429;
          
          if (isTransient && retries > 0) {
            console.log(`Transient error detected, retrying model ${modelName} after ${backoffMs}ms...`);
            await new Promise(resolve => setTimeout(resolve, backoffMs));
            backoffMs *= 2; // Exponential backoff
          } else {
            break;
          }
        }
        retries--;
      }
      
      if (success) {
        break;
      }
    }

    if (!success || !response) {
      throw lastError || new Error('All Gemini models are currently experiencing high demand. Please try again.');
    }

    let text = response.text || '';

    // Centrally clean up JSON responses if they are wrapped in markdown code blocks
    if (type === 'subject' || type === 'variations' || type === 'suggestions' || type === 'template' || type === 'sequence') {
      const trimmed = text.trim();
      if (trimmed.startsWith('```')) {
        text = trimmed
          .replace(/^```(?:json)?\n?/i, '')
          .replace(/\n?```$/, '')
          .trim();
      }
    }

    res.json({ output: text });
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    res.status(500).json({ error: error.message || 'Failed to generate AI content.' });
  }
});

// 2. SMTP Verification Route
app.post('/api/smtp/test', async (req, res) => {
  const { host, port, secure, user, pass } = req.body;
  try {
    const transporter = nodemailer.createTransport({
      host,
      port: Number(port),
      secure: Boolean(secure),
      auth: { user, pass },
      timeout: 5000 // 5 seconds timeout
    } as any);

    await transporter.verify();
    res.json({ success: true, message: 'SMTP credentials verified successfully.' });
  } catch (error: any) {
    console.error('SMTP test failed:', error);
    res.status(400).json({ success: false, error: error.message || 'SMTP Connection Failed' });
  }
});

// Helper: inject tracking pixel and link redirect tracking
function injectTracking(
  htmlBody: string, 
  campaignId: string, 
  email: string, 
  appUrl: string
): string {
  let trackedHtml = htmlBody;

  // 1. Inject Transparent Tracking Pixel before the closing div or footer
  const trackingPixel = `<img src="${appUrl}/api/tracking/open?campaignId=${campaignId}&email=${encodeURIComponent(email)}" width="1" height="1" style="display:none !important;" alt="" />`;
  trackedHtml += trackingPixel;

  // 2. Rewrite all absolute anchor links (href="http...") to go through redirect tracking
  // Pattern matches href="http..." or href='http...'
  const linkRegex = /href=["'](https?:\/\/[^"']+)["']/gi;
  trackedHtml = trackedHtml.replace(linkRegex, (match, p1) => {
    const trackedUrl = `${appUrl}/api/tracking/click?campaignId=${campaignId}&email=${encodeURIComponent(email)}&url=${encodeURIComponent(p1)}`;
    return `href="${trackedUrl}"`;
  });

  return trackedHtml;
}

// 3. Campaign Email Dispatch Route (Asynchronous Loop Queue)
app.post('/api/campaigns/send', async (req, res) => {
  const { campaignId, smtpConfig, contacts, appUrl } = req.body;

  if (!campaignId || !smtpConfig || !contacts || !Array.isArray(contacts)) {
    return res.status(400).json({ error: 'Missing campaign details, SMTP config, or contacts.' });
  }

  // Respond immediately to the frontend that sending has started
  res.json({ success: true, message: 'Campaign sending process started in background.' });

  // Background sending execution (Asynchronous, does not block Express thread response)
  (async () => {
    try {
      const campaignRef = doc(db, 'campaigns', campaignId);
      
      // Update campaign status to 'sending'
      await updateDoc(campaignRef, { 
        status: 'sending',
        updatedAt: new Date().toISOString()
      });

      // Get campaign content
      const campaignSnap = await getDoc(campaignRef);
      if (!campaignSnap.exists()) {
        console.error(`Campaign ${campaignId} not found`);
        return;
      }
      const campaignData = campaignSnap.data();
      const { subjectA, bodyA, isABTest, subjectB, bodyB } = campaignData;

      // Set up Nodemailer transporter
      const transporter = nodemailer.createTransport({
        host: smtpConfig.host,
        port: Number(smtpConfig.port),
        secure: Boolean(smtpConfig.secure),
        auth: {
          user: smtpConfig.user,
          pass: smtpConfig.pass,
        },
      } as any);

      let delivered = 0;
      let failed = 0;

      for (let i = 0; i < contacts.length; i++) {
        const contact = contacts[i];
        if (contact.status === 'unsubscribed') continue;

        try {
          // A/B test splits: Alternate A and B versions
          const useVersionB = isABTest && (i % 2 === 1);
          const activeSubject = useVersionB ? (subjectB || subjectA) : subjectA;
          const rawBody = useVersionB ? (bodyB || bodyA) : bodyA;

          // Personalization Replacement
          let personalizedBody = rawBody
            .replace(/\{\{name\}\}/gi, contact.name || 'Subscriber')
            .replace(/\{\{email\}\}/gi, contact.email);

          let personalizedSubject = activeSubject
            .replace(/\{\{name\}\}/gi, contact.name || 'Subscriber');

          // Inject tracking pixel and redirect link wrapping
          const trackedBody = injectTracking(personalizedBody, campaignId, contact.email, appUrl);

          // Send mail
          await transporter.sendMail({
            from: `"${smtpConfig.fromName}" <${smtpConfig.fromEmail}>`,
            to: contact.email,
            subject: personalizedSubject,
            html: trackedBody,
          });

          delivered++;

          // Log delivery success to Campaign
          await updateDoc(campaignRef, {
            deliveredCount: increment(1),
            logs: arrayUnion({
              timestamp: new Date().toISOString(),
              event: 'sent',
              contactEmail: contact.email,
              details: `Delivered Version ${useVersionB ? 'B' : 'A'}`
            })
          });

        } catch (err: any) {
          console.error(`Failed to send email to ${contact.email}:`, err);
          failed++;

          // Log failure
          await updateDoc(campaignRef, {
            bouncesCount: increment(1),
            logs: arrayUnion({
              timestamp: new Date().toISOString(),
              event: 'bounce',
              contactEmail: contact.email,
              details: err.message || 'SMTP delivery failure'
            })
          });
        }

        // Polite delay to avoid SMTP server throttling (500ms between messages)
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // Finish campaign sending, mark completed
      await updateDoc(campaignRef, {
        status: 'completed',
        sentAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        logs: arrayUnion({
          timestamp: new Date().toISOString(),
          event: 'sent',
          contactEmail: 'SYSTEM',
          details: `Campaign completed. Total Success: ${delivered}, Failures: ${failed}`
        })
      });

    } catch (globalErr: any) {
      console.error('Fatal campaign send queue error:', globalErr);
      try {
        const campaignRef = doc(db, 'campaigns', campaignId);
        await updateDoc(campaignRef, {
          status: 'failed',
          updatedAt: new Date().toISOString(),
          logs: arrayUnion({
            timestamp: new Date().toISOString(),
            event: 'error',
            contactEmail: 'SYSTEM',
            details: `Fatal sending error: ${globalErr.message || 'SMTP Server Disconnected'}`
          })
        });
      } catch (logErr) {
        console.error('Failed to write fatal campaign error status', logErr);
      }
    }
  })();
});

// 4. Tracking Link - OPEN (Transparent pixel)
app.get('/api/tracking/open', async (req, res) => {
  const { campaignId, email } = req.query;

  if (campaignId && email) {
    try {
      const campaignRef = doc(db, 'campaigns', campaignId as string);
      
      // Update metrics
      await updateDoc(campaignRef, {
        opensCount: increment(1),
        logs: arrayUnion({
          timestamp: new Date().toISOString(),
          event: 'open',
          contactEmail: email as string,
          details: 'Email opened'
        })
      });
    } catch (err) {
      console.error('Failed to log open tracking event:', err);
    }
  }

  // Return a transparent 1x1 GIF
  const buf = Buffer.from(
    'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
    'base64'
  );
  res.writeHead(200, {
    'Content-Type': 'image/gif',
    'Content-Length': buf.length,
    'Cache-Control': 'no-store, no-cache, must-revalidate, private',
  });
  res.end(buf);
});

// 5. Tracking Link - CLICK (Redirect)
app.get('/api/tracking/click', async (req, res) => {
  const { campaignId, email, url } = req.query;

  if (campaignId && email) {
    try {
      const campaignRef = doc(db, 'campaigns', campaignId as string);
      
      // Update metrics
      await updateDoc(campaignRef, {
        clicksCount: increment(1),
        logs: arrayUnion({
          timestamp: new Date().toISOString(),
          event: 'click',
          contactEmail: email as string,
          details: `Clicked link: ${url}`
        })
      });
    } catch (err) {
      console.error('Failed to log click tracking event:', err);
    }
  }

  // Redirect to the original URL (default to root if URL is missing)
  const destination = (url as string) || '/';
  res.redirect(destination);
});


// --- VITE DEV SERVER AND PRODUCTION HANDLING ---

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Bind to host 0.0.0.0 and port 3000
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
