export interface VideoScores {
  [category: string]: number;
}

export interface VideoItem {
  id: string;
  original_name: string;
  filename: string;
  filepath: string;
  thumbnail_path: string | null;
  duration: number;
  size_bytes: number;
  width: number;
  height: number;
  category: string;
  confidence: number;
  scores: VideoScores;
  summary: string;
  explanation: string;
  benefit_about: string;
  benefit_learn: string;
  benefit_gain: string;
  benefit_useful_for: string;
  benefit_action: string;
  signals: VideoScores;
  corrected: boolean;
  user_category: string | null;
  status: string;
  created_at: string;
  video_url: string;
  thumbnail_url: string;
}

export const CATEGORIES = [
  'Education',
  'Coding & Technology',
  'Fitness & Gym',
  'Dance',
  'Motivation',
  'Cooking',
  'Entertainment',
  'Other',
] as const;

export type Category = (typeof CATEGORIES)[number];
