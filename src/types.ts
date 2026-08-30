export type Platform = 'YouTube' | 'TikTok' | 'Instagram';
export type Niche = 'AI' | 'Finance' | 'History' | 'Scary Stories' | 'Tech' | 'Health' | 'Reddit Narrations' | 'Luxury' | 'Gaming' | 'Other';
export type PostingFrequency = 'Daily' | '2-3x/week' | 'Weekly' | 'Bi-weekly' | 'Inactive';

export interface HistoricalMetricRecord {
  month: string; // e.g. 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'
  revenue: number;
  views?: number;
  subscribers?: number;
}

export interface Channel {
  id: string;
  name: string;
  platform: Platform;
  niche: Niche | string; // Allow custom niches
  subscriberCount: number;
  monthlyViews: number;
  monthlyRevenueEst: number;
  isMonetized: boolean;
  postingFrequency: PostingFrequency;
  referenceLink?: string;
  strategyNotes?: string;
  imageUrl?: string;
  lastUpdated: string; // ISO date string
  isFavorite?: boolean;
  targetSubscribers?: number;
  targetRevenue?: number;
  customRpm?: number;
  revenueHistory?: HistoricalMetricRecord[];
}

export type PipelineStage = 'idea' | 'scripting' | 'voiceover' | 'editing' | 'ready' | 'published';
export type ContentFormat = 'YouTube Video' | 'Shorts / Reel' | 'TikTok' | 'Series Episode';

export interface PipelineItem {
  id: string;
  channelId: string;
  title: string;
  stage: PipelineStage;
  format: ContentFormat;
  dueDate?: string;
  notes?: string;
  createdDate: string;
}

export interface NicheBenchmark {
  niche: string;
  rpmMin: number;
  rpmMax: number;
  avgRpm: number;
  cpmDescription: string;
  topSponsorshipTypes: string[];
  audienceDemographics: string;
  facelessViability: 'Very High' | 'High' | 'Medium';
}
