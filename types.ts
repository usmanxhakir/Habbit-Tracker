export interface Habit {
  id: string;
  name: string;
  category: string;
  frequency: 'daily' | 'weekly';
  target: number; // e.g., 1 time per day
  color: string;
  icon: string; // emoji or lucide icon name
  description?: string;
  created_at: string;
  completed_dates: string[]; // ISO date strings YYYY-MM-DD
  archived: boolean;
}

export interface UserProfile {
  name: string;
  location: string;
  interests: string[];
  theme: 'light' | 'dark' | 'system';
}

export interface AIInsight {
  id: string;
  type: 'tip' | 'pattern' | 'motivation';
  content: string;
  related_habit_id?: string;
}

export interface WeatherData {
  temp: number;
  condition: string;
  location: string;
}
