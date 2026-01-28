import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Check, 
  Trash2, 
  BarChart2, 
  Calendar as CalendarIcon, 
  Settings, 
  Zap, 
  Sun, 
  Moon, 
  Download,
  Menu,
  X,
  MapPin,
  TrendingUp,
  Award
} from 'lucide-react';
import Heatmap from './components/Heatmap';
import StatsChart from './components/StatsChart';
import { Habit, UserProfile } from './types';
import { COLORS, ICONS, DEFAULT_HABITS } from './constants';
import { generateHabitInsights } from './services/geminiService';

// --- Components defined inline to fit constraints ---

const Modal = ({ isOpen, onClose, children }: { isOpen: boolean; onClose: () => void; children?: React.ReactNode }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-md overflow-hidden transform transition-all">
        {children}
      </div>
    </div>
  );
};

function App() {
  // --- State ---
  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem('dhf_habits');
    return saved ? JSON.parse(saved) : DEFAULT_HABITS;
  });

  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('dhf_user');
    return saved ? JSON.parse(saved) : { 
      name: 'Guest', 
      location: 'New York', 
      interests: ['Productivity'], 
      theme: 'system' 
    };
  });

  const [view, setView] = useState<'dashboard' | 'stats' | 'settings'>('dashboard');
  const [showAddModal, setShowAddModal] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [aiInsights, setAiInsights] = useState<{ tips: string[]; correlation: string } | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  
  // New habit form state
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitIcon, setNewHabitIcon] = useState(ICONS[0]);
  const [newHabitColor, setNewHabitColor] = useState(COLORS[6]);

  // --- Effects ---
  useEffect(() => {
    localStorage.setItem('dhf_habits', JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem('dhf_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    if (user.theme === 'dark' || (user.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [user.theme]);

  // --- Actions ---
  const toggleHabit = (id: string) => {
    const today = new Date().toISOString().split('T')[0];
    setHabits(prev => prev.map(h => {
      if (h.id !== id) return h;
      const exists = h.completed_dates.includes(today);
      return {
        ...h,
        completed_dates: exists 
          ? h.completed_dates.filter(d => d !== today)
          : [...h.completed_dates, today]
      };
    }));
  };

  const deleteHabit = (id: string) => {
    if (confirm('Are you sure you want to delete this habit?')) {
      setHabits(prev => prev.filter(h => h.id !== id));
    }
  };

  const addHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;

    const newHabit: Habit = {
      id: Date.now().toString(),
      name: newHabitName,
      category: 'General',
      frequency: 'daily',
      target: 1,
      color: newHabitColor,
      icon: newHabitIcon,
      created_at: new Date().toISOString(),
      completed_dates: [],
      archived: false,
    };
    setHabits([...habits, newHabit]);
    setShowAddModal(false);
    setNewHabitName('');
  };

  const fetchInsights = async () => {
    setLoadingAI(true);
    const data = await generateHabitInsights(habits, user.location);
    setAiInsights(data);
    setLoadingAI(false);
  };

  const exportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(habits));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "daily_habit_forge_export.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  // --- Calculations ---
  const today = new Date().toISOString().split('T')[0];
  const completionRate = Math.round((habits.filter(h => h.completed_dates.includes(today)).length / (habits.length || 1)) * 100);

  const calculateStreak = (dates: string[]) => {
     if (!dates.length) return 0;
     const sorted = [...dates].sort().reverse();
     // Simple streak calculation
     let streak = 0;
     let check = new Date();
     // Allow today or yesterday as start
     const d1 = check.toISOString().split('T')[0];
     check.setDate(check.getDate() - 1);
     const d2 = check.toISOString().split('T')[0];
     
     if (!sorted.includes(d1) && !sorted.includes(d2)) return 0;
     
     // reset check
     check = sorted.includes(d1) ? new Date() : new Date(Date.now() - 86400000);
     
     while(true) {
       const ds = check.toISOString().split('T')[0];
       if (sorted.includes(ds)) {
         streak++;
         check.setDate(check.getDate() - 1);
       } else {
         break;
       }
     }
     return streak;
  };

  // --- Render Helpers ---
  const SidebarItem = ({ icon: Icon, label, active, onClick }: any) => (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${active ? 'bg-brand-50 text-brand-600 dark:bg-slate-800 dark:text-brand-400 font-medium' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
    >
      <Icon size={20} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-brand-200 dark:selection:bg-brand-900">
      
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md z-40 flex items-center justify-between px-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 font-bold text-lg tracking-tight">
          <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center text-white">
            <Zap size={18} fill="currentColor" />
          </div>
          Forge
        </div>
        <button onClick={() => setIsSidebarOpen(true)} className="p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800">
          <Menu size={24} />
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transform transition-transform duration-300 lg:translate-x-0 lg:relative ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl tracking-tight text-slate-800 dark:text-white">
            <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center text-white shadow-lg shadow-brand-500/30">
              <Zap size={18} fill="currentColor" />
            </div>
            <span>Forge</span>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800">
            <X size={20} />
          </button>
        </div>

        <nav className="px-4 space-y-1">
          <SidebarItem icon={CalendarIcon} label="Dashboard" active={view === 'dashboard'} onClick={() => { setView('dashboard'); setIsSidebarOpen(false); }} />
          <SidebarItem icon={BarChart2} label="Statistics" active={view === 'stats'} onClick={() => { setView('stats'); setIsSidebarOpen(false); }} />
          <SidebarItem icon={Settings} label="Settings" active={view === 'settings'} onClick={() => { setView('settings'); setIsSidebarOpen(false); }} />
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-200 dark:border-slate-800">
          <div className="bg-brand-50 dark:bg-slate-800 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Award className="text-brand-500" size={20} />
              <span className="font-semibold text-sm">Pro Tip</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              "We are what we repeatedly do. Excellence, then, is not an act, but a habit."
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 lg:pt-0 pt-16 min-h-screen overflow-y-auto">
        <div className="max-w-5xl mx-auto p-4 lg:p-8">
          
          {/* Dashboard View */}
          {view === 'dashboard' && (
            <div className="space-y-8 animate-fade-in">
              <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Hello, {user.name}</h1>
                  <p className="text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
                    <MapPin size={14} /> {user.location} 
                    <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600"></span> 
                    {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                  </p>
                </div>
                <button 
                  onClick={() => setShowAddModal(true)}
                  className="flex items-center justify-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-5 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
                >
                  <Plus size={20} /> New Habit
                </button>
              </header>

              {/* Overview Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
                  <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Daily Progress</p>
                  <div className="mt-2 flex items-end gap-2">
                    <span className="text-3xl font-bold">{completionRate}%</span>
                    <span className="text-sm text-brand-500 mb-1 font-medium">Complete</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-700 h-2 rounded-full mt-3 overflow-hidden">
                    <div className="h-full bg-brand-500 rounded-full transition-all duration-1000" style={{ width: `${completionRate}%` }}></div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-brand-500 to-blue-600 text-white p-5 rounded-2xl shadow-lg shadow-brand-500/20 relative overflow-hidden group">
                  <div className="relative z-10">
                    <p className="text-brand-100 font-medium text-sm flex items-center gap-2">
                      <Zap size={14} /> AI Coach
                    </p>
                    {loadingAI ? (
                      <div className="mt-3 flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span className="text-sm">Analyzing data...</span>
                      </div>
                    ) : (
                      <div className="mt-3">
                        <p className="text-lg font-medium leading-snug">
                          {aiInsights ? `"${aiInsights.tips[0]}"` : "Get personalized insights now."}
                        </p>
                        <button onClick={fetchInsights} className="mt-3 text-xs bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg transition-colors backdrop-blur-sm">
                          {aiInsights ? 'Refresh Insights' : 'Analyze Habits'}
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-xl group-hover:scale-150 transition-transform duration-700"></div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
                   <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Longest Streak</p>
                   <div className="mt-2 flex items-center gap-2">
                      <span className="text-3xl font-bold">
                        {Math.max(...habits.map(h => calculateStreak(h.completed_dates)), 0)}
                      </span>
                      <span className="text-2xl">🔥</span>
                   </div>
                   <p className="text-xs text-slate-400 mt-2">Keep the fire burning!</p>
                </div>
              </div>

              {/* Insights Section (Expanded) */}
              {aiInsights && (
                <div className="bg-brand-50 dark:bg-slate-800/50 border border-brand-100 dark:border-slate-700 rounded-2xl p-6 animate-fade-in">
                  <h3 className="flex items-center gap-2 font-semibold text-brand-900 dark:text-brand-100 mb-4">
                    <Zap className="text-brand-500" size={20} fill="currentColor"/> 
                    Coach Insights
                  </h3>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-xs uppercase tracking-wider text-slate-500 font-bold mb-3">Top Tips</h4>
                      <ul className="space-y-2">
                        {aiInsights.tips.map((tip, idx) => (
                          <li key={idx} className="flex gap-2 text-sm text-slate-700 dark:text-slate-300">
                            <span className="text-brand-500 font-bold">•</span>
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-xs uppercase tracking-wider text-slate-500 font-bold mb-3">Pattern Detected</h4>
                      <p className="text-sm text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                        {aiInsights.correlation}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Habits List */}
              <div className="space-y-4">
                <h2 className="text-xl font-bold">Your Habits</h2>
                <div className="grid gap-4">
                  {habits.map(habit => {
                    const isCompleted = habit.completed_dates.includes(today);
                    const streak = calculateStreak(habit.completed_dates);
                    
                    return (
                      <div key={habit.id} className="group bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-all">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-4">
                            <button
                              onClick={() => toggleHabit(habit.id)}
                              className={`mt-1 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                                isCompleted 
                                  ? 'bg-green-500 text-white shadow-lg shadow-green-500/30 scale-110' 
                                  : 'bg-slate-100 dark:bg-slate-700 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600'
                              }`}
                            >
                              <Check size={16} strokeWidth={3} />
                            </button>
                            <div>
                              <h3 className={`font-semibold text-lg flex items-center gap-2 ${isCompleted ? 'text-slate-500 line-through decoration-slate-300' : ''}`}>
                                <span className="text-xl">{habit.icon}</span>
                                {habit.name}
                              </h3>
                              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{habit.description || "No description"}</p>
                              
                              <div className="flex items-center gap-4 mt-3">
                                <div className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                                  <span>🔥</span> {streak} streak
                                </div>
                                <div className="text-xs text-slate-400">
                                  Target: {habit.target}/day
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex flex-col items-end gap-2">
                             <button onClick={() => deleteHabit(habit.id)} className="text-slate-300 hover:text-red-500 transition-colors p-1">
                                <Trash2 size={16} />
                             </button>
                          </div>
                        </div>
                        
                        {/* Heatmap for this habit */}
                        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
                          <Heatmap completedDates={habit.completed_dates} color={habit.color} />
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                {habits.length === 0 && (
                  <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
                    <p className="text-slate-500">No habits yet. Start your journey!</p>
                    <button onClick={() => setShowAddModal(true)} className="mt-4 text-brand-600 font-medium hover:underline">Create your first habit</button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Stats View */}
          {view === 'stats' && (
            <div className="space-y-8 animate-fade-in">
              <header>
                <h1 className="text-3xl font-bold">Statistics</h1>
                <p className="text-slate-500 mt-2">Visualize your consistency over time.</p>
              </header>
              <StatsChart habits={habits} />
              
              <div className="grid md:grid-cols-2 gap-6">
                 <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700">
                    <h3 className="font-semibold mb-4 flex items-center gap-2"><TrendingUp size={18}/> Top Performers</h3>
                    <div className="space-y-4">
                      {[...habits].sort((a,b) => calculateStreak(b.completed_dates) - calculateStreak(a.completed_dates)).slice(0, 3).map((h, i) => (
                        <div key={h.id} className="flex items-center justify-between">
                           <div className="flex items-center gap-3">
                             <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-500">{i + 1}</span>
                             <span>{h.name}</span>
                           </div>
                           <span className="font-mono text-sm font-bold text-brand-600">{calculateStreak(h.completed_dates)} days</span>
                        </div>
                      ))}
                    </div>
                 </div>
                 <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700">
                    <h3 className="font-semibold mb-4">Export Data</h3>
                    <p className="text-sm text-slate-500 mb-6">Download your habit history in JSON format for backup or analysis in other tools.</p>
                    <button onClick={exportData} className="w-full py-3 flex items-center justify-center gap-2 border border-slate-300 dark:border-slate-600 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                      <Download size={18} /> Export as JSON
                    </button>
                 </div>
              </div>
            </div>
          )}

          {/* Settings View */}
          {view === 'settings' && (
            <div className="max-w-xl mx-auto space-y-8 animate-fade-in">
              <header>
                <h1 className="text-3xl font-bold">Settings</h1>
                <p className="text-slate-500 mt-2">Personalize your Forge experience.</p>
              </header>

              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 overflow-hidden">
                <div className="p-6 space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Display Name</label>
                    <input 
                      type="text" 
                      value={user.name} 
                      onChange={(e) => setUser({...user, name: e.target.value})}
                      className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Location (for Weather/AI)</label>
                    <input 
                      type="text" 
                      value={user.location} 
                      onChange={(e) => setUser({...user, location: e.target.value})}
                      className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Theme</label>
                    <div className="grid grid-cols-3 gap-2">
                      <button 
                        onClick={() => setUser({...user, theme: 'light'})}
                        className={`p-3 rounded-xl border flex flex-col items-center gap-2 ${user.theme === 'light' ? 'border-brand-500 bg-brand-50 text-brand-600' : 'border-slate-200 dark:border-slate-700'}`}
                      >
                        <Sun size={20} /> <span className="text-xs">Light</span>
                      </button>
                      <button 
                        onClick={() => setUser({...user, theme: 'dark'})}
                        className={`p-3 rounded-xl border flex flex-col items-center gap-2 ${user.theme === 'dark' ? 'border-brand-500 bg-slate-800 text-brand-400' : 'border-slate-200 dark:border-slate-700'}`}
                      >
                        <Moon size={20} /> <span className="text-xs">Dark</span>
                      </button>
                      <button 
                        onClick={() => setUser({...user, theme: 'system'})}
                        className={`p-3 rounded-xl border flex flex-col items-center gap-2 ${user.theme === 'system' ? 'border-brand-500 bg-slate-100 dark:bg-slate-700' : 'border-slate-200 dark:border-slate-700'}`}
                      >
                        <Settings size={20} /> <span className="text-xs">System</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

      {/* Add Habit Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)}>
        <form onSubmit={addHabit} className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">New Habit</h2>
            <button type="button" onClick={() => setShowAddModal(false)} className="p-1 hover:bg-slate-100 rounded">
              <X size={20} />
            </button>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Habit Name</label>
              <input 
                type="text" 
                placeholder="e.g. Meditate for 10 mins"
                value={newHabitName}
                onChange={(e) => setNewHabitName(e.target.value)}
                autoFocus
                className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Icon</label>
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                {ICONS.map(icon => (
                  <button 
                    key={icon}
                    type="button"
                    onClick={() => setNewHabitIcon(icon)}
                    className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center text-xl border transition-all ${newHabitIcon === icon ? 'border-brand-500 bg-brand-50 dark:bg-slate-700 scale-110' : 'border-slate-200 dark:border-slate-700'}`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Color</label>
              <div className="flex gap-2 flex-wrap">
                {COLORS.map(color => (
                  <button 
                    key={color}
                    type="button"
                    onClick={() => setNewHabitColor(color)}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${newHabitColor === color ? 'border-slate-900 dark:border-white scale-110' : 'border-transparent'}`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>

          <button 
            type="submit" 
            className="w-full mt-8 bg-brand-600 hover:bg-brand-700 text-white py-3 rounded-xl font-medium shadow-lg shadow-brand-500/30 transition-all"
          >
            Create Habit
          </button>
        </form>
      </Modal>

    </div>
  );
}

export default App;