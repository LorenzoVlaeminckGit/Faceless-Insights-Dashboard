import { PipelineItem } from '../types';

export const mockPipelineItems: PipelineItem[] = [
  {
    id: 'pipe-1',
    channelId: '1', // AI Insights Daily
    title: 'Top 7 AI Automation Tools Replacing Junior Devs in 2026',
    stage: 'scripting',
    format: 'YouTube Video',
    dueDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
    notes: 'Focus on workflow comparisons and real prompt benchmarks. Add affiliate link for Make/Zapier.',
    createdDate: new Date().toISOString()
  },
  {
    id: 'pipe-2',
    channelId: '1', // AI Insights Daily
    title: 'Claude 3.7 vs OpenAI o3: The Ultimate Reasoning Test',
    stage: 'voiceover',
    format: 'Shorts / Reel',
    dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    notes: 'Use ElevenLabs Adam voice with high energy and snappy transitions.',
    createdDate: new Date().toISOString()
  },
  {
    id: 'pipe-3',
    channelId: '3', // Historical Echoes
    title: 'The Secret Roman War That History Books Erased',
    stage: 'editing',
    format: 'YouTube Video',
    dueDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
    notes: 'Overlay 3D maps and Ken Burns zoom on archival sketches. Dark ambient soundtrack.',
    createdDate: new Date().toISOString()
  },
  {
    id: 'pipe-4',
    channelId: '2', // Spooky Reddit Tales
    title: 'I Worked the Nightshift at a Remote Lighthouse (Part 3)',
    stage: 'ready',
    format: 'TikTok',
    dueDate: new Date().toISOString().slice(0, 10),
    notes: 'Thumbnail caption: "Do NOT look at the water". Minecraft gameplay in background.',
    createdDate: new Date().toISOString()
  },
  {
    id: 'pipe-5',
    channelId: '4', // Finance Unplugged
    title: 'How I Would Make $10k/Month from Zero Starting Today',
    stage: 'idea',
    format: 'YouTube Video',
    dueDate: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10),
    notes: 'Break down faceless digital products, affiliate arbitrage, and high-ticket clipping.',
    createdDate: new Date().toISOString()
  }
];
