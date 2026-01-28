import { Habit } from './types';

export const COLORS = [
  '#ef4444', // red
  '#f97316', // orange
  '#f59e0b', // amber
  '#84cc16', // lime
  '#10b981', // emerald
  '#06b6d4', // cyan
  '#3b82f6', // blue
  '#8b5cf6', // violet
  '#d946ef', // fuchsia
  '#f43f5e', // rose
];

export const ICONS = ['🔥', '💧', '🏃', '📚', '🧘', '💰', '🥦', '💊', '🎸', '💻', '💤', '🌞'];

export const DEFAULT_HABITS: Habit[] = [
  {
    id: '1',
    name: 'Morning Jog',
    category: 'Health',
    frequency: 'daily',
    target: 1,
    color: '#10b981',
    icon: '🏃',
    description: '30 mins run around the park',
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    completed_dates: [], // Populated in init
    archived: false,
  },
  {
    id: '2',
    name: 'Read 10 Pages',
    category: 'Growth',
    frequency: 'daily',
    target: 1,
    color: '#3b82f6',
    icon: '📚',
    description: 'Current book: Atomic Habits',
    created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    completed_dates: [],
    archived: false,
  },
  {
    id: '3',
    name: 'No Sugar',
    category: 'Diet',
    frequency: 'daily',
    target: 1,
    color: '#ef4444',
    icon: '🥦',
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    completed_dates: [],
    archived: false,
  }
];
