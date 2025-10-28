// src/components/TaskCompletionDialog.jsx
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { Check, BookOpen, Sparkles } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const TaskCompletionDialog = ({ open, onOpenChange, onUpdate, userId }) => {
  const [tasks, setTasks] = useState([]);
  const [reflectionMode, setReflectionMode] = useState(false);
  const [reflectionText, setReflectionText] = useState('');
  const [currentCycleId, setCurrentCycleId] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    if (open && userId) loadTasks();
  }, [open, userId]);

  useEffect(() => {
    if (open && userId) loadTasks();
  }, [onUpdate]);

  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel('par_cycles_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'par_cycles',
          filter: `user_id=eq.${userId}`,
        },
        () => {
          if (open) loadTasks();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, open]);

  const loadTasks = async () => {
    const { data: rhythms } = await supabase
      .from('daily_rhythms')
      .select('id,title,completed_today')
      .eq('user_id', userId);

    const { data: parCycles } = await supabase
      .from('par_cycles')
      .select('id,title,"isComplete",actions,reflection')
      .eq('user_id', userId);

    const allTasks = [];

    (rhythms || [])
      .filter(r => !r.completed_today)
      .forEach(r => allTasks.push({
        id: `rhythm-${r.id}`,
        type: 'daily_rhythm',
        label: r.title,
        rhythmId: r.id,
      }));

    const activeCycle = (parCycles || []).find(c => !c.isComplete);
    if (activeCycle) {
      (activeCycle.actions || [])
        .filter(a => !a.completed)
        .forEach(a => allTasks.push({
          id: `action-${a.id}`,
          type: 'par_action',
          label: `${a.text} (P-A-R)`,
          cycleId: activeCycle.id,
          actionId: a.id,
        }));

      if (
        activeCycle.actions?.every(a => a.completed) &&
        !activeCycle.reflection
      ) {
        allTasks.push({
          id: 'reflection',
          type: 'par_reflection',
          label: `Reflect on "${activeCycle.title}"`,
          cycleId: activeCycle.id,
        });
      }
    }

    setTasks(allTasks);
  };

  const completeTask = async (task) => {
    if (task.type === 'daily_rhythm') {
      const { error } = await supabase
        .from('daily_rhythms')
        .update({
          completed_today: true,
          last_completed: new Date().toISOString(),
        })
        .eq('id', task.rhythmId);

      if (error) return toast({ title: 'Error', description: error.message, variant: 'destructive' });

      toast({ title: 'Well done!', description: `You completed "${task.label}"!` });
    } 

    else if (task.type === 'par_action') {
      // Fetch current actions
      const { data: cycle, error: fetchError } = await supabase
        .from('par_cycles')
        .select('actions')
        .eq('id', task.cycleId)
        .single();

      if (fetchError) {
        toast({ title: 'Error', description: fetchError.message, variant: 'destructive' });
        return;
      }

      // Update the specific action
      const updatedActions = (cycle.actions || []).map(action =>
        action.id === task.actionId
          ? { ...action, completed: true }
          : action
      );

      // Save back
      const { error } = await supabase
        .from('par_cycles')
        .update({ actions: updatedActions })
        .eq('id', task.cycleId);

      if (error) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
        return;
      }

      toast({ title: 'Action Completed!', description: `Completed: "${task.label.replace(' (P-A-R)', '')}"` });
    } 

    else if (task.type === 'par_reflection') {
      setReflectionMode(true);
      setCurrentCycleId(task.cycleId);
      return;
    }

    onUpdate();
    loadTasks();
  };

  const submitReflection = async () => {
    if (!reflectionText.trim()) {
      toast({ title: 'Oops', description: 'Please write a reflection', variant: 'destructive' });
      return;
    }

    const { error } = await supabase
      .from('par_cycles')
      .update({ reflection: reflectionText })
      .eq('id', currentCycleId);

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
      return;
    }

    toast({ title: 'Reflection Saved!', description: 'Your thoughts are preserved.' });
    setReflectionMode(false);
    setReflectionText('');
    setCurrentCycleId(null);
    onUpdate();
    loadTasks();
  };

  if (reflectionMode) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent aria-describedby="reflection-desc" className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Reflect on Your P-A-R Cycle</DialogTitle>
            <p id="reflection-desc" className="text-sm text-slate-600 mt-1">
              What did you learn? How did you grow?
            </p>
          </DialogHeader>
          <Textarea
            placeholder="Share your thoughts..."
            value={reflectionText}
            onChange={(e) => setReflectionText(e.target.value)}
            className="min-h-32 mt-4"
          />
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => {
              setReflectionMode(false);
              setReflectionText('');
            }}>
              Cancel
            </Button>
            <Button onClick={submitReflection}>
              <Sparkles className="w-4 h-4 mr-2" />
              Save Reflection
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby="completion-desc" className="max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Complete an Action</DialogTitle>
          <p id="completion-desc" className="text-sm text-slate-600 mt-1">
            Choose a daily rhythm, P-A-R action, or reflect.
          </p>
        </DialogHeader>

        <div className="flex-grow overflow-y-auto space-y-3 pr-2 mt-4">
          {tasks.length > 0 ? (
            tasks.map(task => (
              <div
                key={task.id}
                className="flex items-center gap-3 p-3 bg-white rounded-lg border hover:border-blue-300 transition-colors"
              >
                {task.type === 'daily_rhythm' ? (
                  <Check className="w-5 h-5 text-emerald-600" />
                ) : task.type === 'par_action' ? (
                  <BookOpen className="w-5 h-5 text-blue-600" />
                ) : (
                  <Sparkles className="w-5 h-5 text-amber-600" />
                )}
                <span className="flex-1 text-sm text-slate-700">{task.label}</span>
                <Button size="sm" onClick={() => completeTask(task)}>
                  {task.type === 'par_reflection' ? 'Reflect' : 'Complete'}
                </Button>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <p className="text-slate-500 mb-2">All tasks completed!</p>
              <p className="text-sm text-slate-400">Great job!</p>
            </div>
          )}
        </div>

        <Button variant="outline" onClick={() => onOpenChange(false)} className="mt-4">
          Close
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export default TaskCompletionDialog;