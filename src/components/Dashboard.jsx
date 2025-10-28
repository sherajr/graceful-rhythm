// src/components/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, BookOpen, Users, LogOut, Menu, X, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import CupOfGrace from '@/components/CupOfGrace';
import DailyRhythms from '@/components/DailyRhythms';
import StudyAndService from '@/components/StudyAndService';
import SupportCircle from '@/components/SupportCircle';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/components/ui/use-toast';

const Dashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('home');
  const [progress, setProgress] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { toast } = useToast();

  // Safely get name
  const displayName = user.profile?.full_name || user.email?.split('@')[0] || 'User';
  const initials = displayName
    .split(' ')
    .map(n => n[0]?.toUpperCase())
    .join('')
    .slice(0, 2);

  // Load progress from Supabase
  const calculateProgress = async () => {
    try {
      const { data: rhythms } = await supabase
        .from('daily_rhythms')
        .select('completed_today')
        .eq('user_id', user.id);

      const { data: cycles } = await supabase
        .from('par_cycles')
        .select('is_complete')
        .eq('user_id', user.id);

      const completedRhythms = (rhythms || []).filter(r => r.completed_today).length;
      const completedCycles = (cycles || []).filter(c => c.is_complete).length;

      const total = (completedRhythms * 5) + (completedCycles * 20);
      setProgress(Math.min(total, 100));
    } catch (err) {
      console.error('Progress error:', err);
    }
  };

  useEffect(() => {
    if (user?.id) calculateProgress();
  }, [user]);

  const handleProgressUpdate = () => {
    calculateProgress();
  };

  const tabs = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'rhythms', label: 'Rhythms', icon: Activity },
    { id: 'study', label: 'Service', icon: BookOpen },
    { id: 'support', label: 'Circle', icon: Users }
  ];

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      {/* Header */}
      <header className="glass-card sticky top-0 z-40 border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center text-white font-bold">
              {initials}
            </div>
            <div>
              <h2 className="font-semibold text-slate-800">{displayName}</h2>
              <p className="text-xs text-slate-500">Keep growing!</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onLogout}
              className="hidden md:flex"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass-card border-b md:hidden overflow-hidden"
          >
            <div className="p-4 space-y-2">
              {tabs.map(tab => (
                <Button
                  key={tab.id}
                  variant={activeTab === tab.id ? "secondary" : "ghost"}
                  className="w-full justify-start rounded-lg"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMobileMenuOpen(false);
                  }}
                >
                  <tab.icon className="w-4 h-4 mr-3" />
                  {tab.label}
                </Button>
              ))}
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={onLogout}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="md:grid md:grid-cols-12 md:gap-8">
          {/* Desktop Sidebar */}
          <aside className="hidden md:block md:col-span-3 space-y-2">
            {tabs.map(tab => (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? "secondary" : "ghost"}
                className="w-full justify-start text-base py-6 rounded-lg"
                onClick={() => setActiveTab(tab.id)}
              >
                <tab.icon className="w-5 h-5 mr-3" />
                {tab.label}
              </Button>
            ))}
          </aside>

          {/* Content Area */}
          <main className="md:col-span-9">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                {activeTab === 'home' && (
                  <CupOfGrace progress={progress} user={user} onUpdate={handleProgressUpdate} />
                )}
                {activeTab === 'rhythms' && (
                  <DailyRhythms onUpdate={handleProgressUpdate} userId={user.id} />
                )}
                {activeTab === 'study' && (
                  <StudyAndService onUpdate={handleProgressUpdate} userId={user.id} />
                )}
                {activeTab === 'support' && (
                  <SupportCircle user={user} />
                )}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass-card border-t">
        <div className="flex justify-around py-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                activeTab === tab.id
                  ? 'text-blue-600'
                  : 'text-slate-600'
              }`}
            >
              <div className={`p-2 rounded-full ${activeTab === tab.id ? 'bg-blue-100' : ''}`}>
                <tab.icon className="w-6 h-6" />
              </div>
              <span className="text-xs font-medium">{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
};

export default Dashboard;