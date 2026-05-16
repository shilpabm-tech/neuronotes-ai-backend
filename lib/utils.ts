// Utility functions
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return Math.floor(diff / 60000) + 'm ago';
  if (diff < 86400000) return Math.floor(diff / 3600000) + 'h ago';
  return Math.floor(diff / 86400000) + 'd ago';
}

export function wordCount(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

export function readTime(words: number): number {
  return Math.max(1, Math.ceil(words / 200));
}

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityEntry {
  text: string;
  time: string;
}

export interface Toast {
  id: string;
  msg: string;
  type: 'success' | 'info' | 'error';
}

export type PanelId = 'notes' | 'chat' | 'graph' | 'decision' | 'simulator' | 'debate' | 'analytics';

export const PANEL_TITLES: Record<PanelId, string> = {
  notes: 'Notes Workspace',
  chat: 'AI Chat Interface',
  graph: 'Idea Graph',
  decision: 'Decision Mode',
  simulator: 'Future Simulator',
  debate: 'Debate Mode',
  analytics: 'Analytics Dashboard',
};

export const SAMPLE_NOTES: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    title: 'AI & The Future of Work',
    content: 'Artificial intelligence is rapidly transforming industries. Machine learning models are now capable of performing tasks that were once exclusively human.\n\nKey trends to watch:\n- Large language models becoming commodity\n- Agentic AI workflows\n- Human-AI collaboration patterns\n- New job categories emerging',
  },
  {
    title: 'Startup Ideas 2024',
    content: 'Brainstorming session for potential startup ideas:\n\n1. AI-powered legal document review\n2. Personalized nutrition via continuous glucose monitoring\n3. B2B SaaS for AI model governance\n4. EdTech platform with adaptive AI tutors\n5. Climate tech: carbon credit marketplace',
  },
  {
    title: 'Learning Roadmap: System Design',
    content: 'Goals for this quarter:\n\n[ ] Complete distributed systems course\n[ ] Read Designing Data-Intensive Applications\n[ ] Build a mini distributed key-value store\n[ ] Study CAP theorem deeply\n[ ] Practice 20 system design problems',
  },
];
