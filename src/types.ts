export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  fromName: string;
  fromEmail: string;
}

export interface EmailContact {
  id: string;
  name: string;
  email: string;
  tags: string[];
  status: 'subscribed' | 'unsubscribed';
  createdAt: string;
}

export interface DragDropBlock {
  id: string;
  type: 'header' | 'text' | 'button' | 'divider' | 'footer' | 'image';
  content: string;
  style?: {
    align?: 'left' | 'center' | 'right';
    color?: string;
    backgroundColor?: string;
    fontSize?: string;
    padding?: string;
  };
}

export interface EmailTemplate {
  id: string;
  name: string;
  description: string;
  blocks: DragDropBlock[];
  createdAt: string;
  updatedAt: string;
}

export interface Campaign {
  id: string;
  name: string;
  status: 'draft' | 'scheduled' | 'sending' | 'completed' | 'failed';
  subjectA: string;
  bodyA: string; // HTML representation
  blocksA?: DragDropBlock[];
  
  // A/B Testing (Optional)
  isABTest: boolean;
  subjectB?: string;
  bodyB?: string;
  blocksB?: DragDropBlock[];
  testPercentage?: number; // % of contacts to receive test (e.g., 20%)
  
  scheduledAt?: string; // ISO string
  sentAt?: string;
  totalContacts: number;
  deliveredCount: number;
  opensCount: number;
  clicksCount: number;
  bouncesCount: number;
  
  // Track specific logs
  logs?: CampaignLog[];
  
  createdAt: string;
  updatedAt: string;
}

export interface CampaignLog {
  timestamp: string;
  event: 'scheduled' | 'sent' | 'open' | 'click' | 'bounce' | 'error';
  contactEmail: string;
  details?: string;
}

export interface AnalyticsSummary {
  totalSent: number;
  totalOpened: number;
  totalClicked: number;
  averageOpenRate: number;
  averageClickRate: number;
  growthByDate: { date: string; sent: number; opens: number; clicks: number }[];
}
