// src/components/CupOfGrace.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, TrendingUp, Check, BookOpen, ListChecks } from 'lucide-react';
import NextTaskSuggestion from '@/components/NextTaskSuggestion';
import TaskCompletionDialog from '@/components/TaskCompletionDialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/supabase';

const CupOfGrace = ({ progress, user, onUpdate }) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [rhythms, setRhythms] = useState([]);
  const [parCycles, setParCycles] = useState([]);
  const rotation = (progress / 100) * 90;
  const { toast } = useToast();

  // Load data from Supabase
  useEffect(() => {
    if (user?.id) {
      loadRhythms();
      loadParCycles();
    }
  }, [user]);

  const loadRhythms = async () => {
    const { data } = await supabase
      .from('daily_rhythms')
      .select('id, title, completed_today')
      .eq('user_id', user.id);
    setRhythms(data || []);
  };

  const loadParCycles = async () => {
    const { data } = await supabase
      .from('par_cycles')
      .select('id, title, is_complete, actions, reflection')
      .eq('user_id', user.id);
    setParCycles(data || []);
  };

  const getNextTask = () => {
    const activeCycle = parCycles.find(c => !c.is_complete);
    if (activeCycle) {
      const nextAction = activeCycle.actions?.find(a => !a.completed);
      if (nextAction) {
        return {
          type: 'par_action',
          text: `Continue P-A-R Cycle: ${nextAction.text}`,
          cycleId: activeCycle.id,
          actionId: nextAction.id,
        };
      }
      if (activeCycle.actions?.every(a => a.completed) && !activeCycle.reflection) {
        return {
          type: 'par_reflection',
          text: `Reflect on your P-A-R Cycle: "${activeCycle.title}"`,
          cycleId: activeCycle.id,
        };
      }
    }

    const nextRhythm = rhythms.find(r => !r.completed_today);
    if (nextRhythm) {
      return {
        type: 'daily_rhythm',
        text: `Complete Daily Rhythm: ${nextRhythm.title}`,
        rhythmId: nextRhythm.id,
      };
    }

    if (parCycles.every(c => c.is_complete)) {
      return {
        type: 'new_par',
        text: 'Start a new P-A-R Cycle of service',
      };
    }

    return {
      type: 'all_done',
      text: 'You\'ve completed all your tasks for now! Amazing!',
    };
  };

  const nextTask = getNextTask();

  const handleCompleteTask = async () => {
    if (nextTask.type === 'par_action') {
      const { error } = await supabase
        .from('par_cycles')
        .update({
          actions: supabase.raw(
            `jsonb_set(actions, '{${nextTask.actionId},completed}', 'true')`
          ),
        })
        .eq('id', nextTask.cycleId);

      if (error) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
        return;
      }

      toast({
        title: 'Action Completed!',
        description: 'Great progress on your service goal!',
      });
    } else if (nextTask.type === 'daily_rhythm') {
      const { error } = await supabase
        .from('daily_rhythms')
        .update({
          completed_today: true,
          last_completed: new Date().toISOString(),
        })
        .eq('id', nextTask.rhythmId);

      if (error) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
        return;
      }

      toast({
        title: 'Well done!',
        description: `You completed "${nextTask.text.replace('Complete Daily Rhythm: ', '')}"!`,
      });
    } else {
      toast({
        title: 'This feature is coming soon!',
      });
      return;
    }

    loadRhythms();
    loadParCycles();
    onUpdate();
  };

  const completedRhythms = rhythms.filter(r => r.completed_today).length;
  const completedCycles = parCycles.filter(c => c.is_complete).length;

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-3xl p-6 md:p-8">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold gradient-text mb-1">
            Welcome, {user.profile?.full_name || user.email.split('@')[0]}!
          </h1>
          <p className="text-slate-600">Your spiritual journey continues...</p>
        </div>

        <NextTaskSuggestion task={nextTask} onComplete={handleCompleteTask} />
        
        <div className="text-center mt-6 mb-8">
          <Button size="lg" onClick={() => setDialogOpen(true)}>
            <ListChecks className="w-5 h-5 mr-2" />
            Complete An Action
          </Button>
        </div>
      
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-800">Your Cup of Grace</h2>
          <div className="flex items-center gap-2 text-emerald-600 font-semibold bg-emerald-100/70 py-1 px-3 rounded-full">
            <TrendingUp className="w-5 h-5" />
            <span>{progress}%</span>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center py-8">
          <motion.div
            animate={{ rotate: rotation }}
            transition={{ type: "spring", stiffness: 100, damping: 15 }}
            className="relative"
          >
            <svg width="200" height="200" viewBox="0 0 200 200" className="drop-shadow-2xl">
              <path d="M 60 80 L 70 160 Q 100 180 130 160 L 140 80 Z" fill="url(#cupGradient)" stroke="#94a3b8" strokeWidth="2" />
              <path d="M 140 100 Q 160 100 160 120 Q 160 140 140 140" fill="none" stroke="#94a3b8" strokeWidth="2" />
              <motion.path d="M 70 160 Q 100 180 130 160 L 130 140 Q 100 155 70 140 Z" fill="url(#waterGradient)" initial={{ opacity: 0 }} animate={{ opacity: progress > 0 ? 0.8 : 0 }} />
              <defs>
                <linearGradient id="cupGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#e0f2fe" />
                  <stop offset="100%" stopColor="#bae6fd" />
                </linearGradient>
                <linearGradient id="waterGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="50%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#f59e0b" />
                </linearGradient>
              </defs>
            </svg>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8 text-center max-w-md"
          >
            <p className="text-lg text-slate-700 mb-2">
              {progress === 0 && "Begin your journey by completing daily rhythms and service cycles"}
              {progress > 0 && progress < 30 && "You're taking the first steps! Keep going!"}
              {progress >= 30 && progress < 60 && "Beautiful progress! Your cup is filling with grace"}
              {progress >= 60 && progress < 90 && "Amazing dedication! You're growing so much!"}
              {progress >= 90 && "Your cup overflows with grace! Incredible!"}
            </p>
            <div className="flex items-center justify-center gap-2 text-amber-600">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-medium">Complete more rhythms to fill your cup</span>
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-8">
          <div className="bg-blue-50 rounded-xl p-4 text-center">
            <p className="text-sm text-slate-600 mb-1">Daily Rhythms</p>
            <p className="text-2xl font-bold text-blue-600">{completedRhythms}</p>
          </div>
          <div className="bg-emerald-50 rounded-xl p-4 text-center">
            <p className="text-sm text-slate-600 mb-1">P-A-R Cycles</p>
            <p className="text-2xl font-bold text-emerald-600">{completedCycles}</p>
          </div>
        </div>
      </div>

      <TaskCompletionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onUpdate={() => { loadRhythms(); loadParCycles(); onUpdate(); }}
        userId={user.id}
      />
    </div>
  );
};

export default CupOfGrace;