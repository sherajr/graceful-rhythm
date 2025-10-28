// src/components/DailyRhythms.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Check, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/components/ui/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { supabase } from '@/lib/supabase';

const DailyRhythms = ({ onUpdate, userId }) => {
  const [rhythms, setRhythms] = useState([]);
  const [newRhythm, setNewRhythm] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (userId) loadRhythms();
  }, [userId]);

  const loadRhythms = async () => {
    const { data, error } = await supabase
      .from('daily_rhythms')
      .select('id, title, completed_today, last_completed, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error) {
      toast({
        title: 'Error loading rhythms',
        description: error.message,
        variant: 'destructive',
      });
    } else {
      setRhythms(data || []);
    }
  };

  const addRhythm = async () => {
    if (!newRhythm.trim()) {
      toast({
        title: 'Oops!',
        description: 'Please enter a habit name',
        variant: 'destructive',
      });
      return;
    }

    const { data, error } = await supabase
      .from('daily_rhythms')
      .insert({
        user_id: userId,
        title: newRhythm,
        completed_today: false,
        last_completed: null,
      })
      .select()
      .single();

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
      return;
    }

    setRhythms([...rhythms, data]);
    setNewRhythm('');
    setDialogOpen(false);
    onUpdate?.();

    toast({
      title: 'Rhythm Added!',
      description: `"${newRhythm}" has been added to your daily rhythms`,
    });
  };

  const toggleRhythm = async (id) => {
    const rhythm = rhythms.find(r => r.id === id);
    const newCompleted = !rhythm.completed_today;

    const updateData = {
      completed_today: newCompleted,
    };

    if (newCompleted) {
      updateData.last_completed = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from('daily_rhythms')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
      return;
    }

    setRhythms(rhythms.map(r => (r.id === id ? data : r)));
    onUpdate?.();

    if (newCompleted) {
      toast({
        title: 'Well done!',
        description: `You completed "${rhythm.title}"!`,
      });
    }
  };

  const deleteRhythm = async (id) => {
    const rhythm = rhythms.find(r => r.id === id);
    const { error } = await supabase
      .from('daily_rhythms')
      .delete()
      .eq('id', id);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
      return;
    }

    setRhythms(rhythms.filter(r => r.id !== id));
    onUpdate?.();

    toast({
      title: 'Rhythm Removed',
      description: 'The habit has been deleted',
      // Removed `dismiss` prop — this was causing the warning
    });
  };

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Daily Rhythms</h2>
            <p className="text-sm text-slate-600 mt-1">Build consistent spiritual habits</p>
          </div>
          
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Rhythm
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Daily Rhythm</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <Input
                  placeholder="e.g., Morning Prayers"
                  value={newRhythm}
                  onChange={(e) => setNewRhythm(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addRhythm()}
                />
                <Button onClick={addRhythm} className="w-full">
                  Add Rhythm
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-3">
          {rhythms.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-500 mb-4">No daily rhythms yet</p>
              <p className="text-sm text-slate-400">Add your first habit to get started!</p>
            </div>
          ) : (
            rhythms.map((rhythm, index) => (
              <motion.div
                key={rhythm.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                  rhythm.completed_today
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-white border-slate-200 hover:border-blue-200'
                }`}
              >
                <Checkbox
                  checked={rhythm.completed_today}
                  onCheckedChange={() => toggleRhythm(rhythm.id)}
                  className="w-6 h-6"
                />
                
                <div className="flex-1">
                  <p className={`font-medium ${
                    rhythm.completed_today ? 'text-emerald-700 line-through' : 'text-slate-800'
                  }`}>
                    {rhythm.title}
                  </p>
                  {rhythm.last_completed && (
                    <p className="text-xs text-slate-500 mt-1">
                      Last completed: {new Date(rhythm.last_completed).toLocaleDateString()}
                    </p>
                  )}
                </div>

                {rhythm.completed_today && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-emerald-600"
                  >
                    <Check className="w-5 h-5" />
                  </motion.div>
                )}

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => deleteRhythm(rhythm.id)}
                  className="text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </motion.div>
            ))
          )}
        </div>

        {rhythms.length > 0 && (
          <div className="mt-6 p-4 bg-blue-50 rounded-xl">
            <p className="text-sm text-blue-800">
              <strong>{rhythms.filter(r => r.completed_today).length}</strong> of{' '}
              <strong>{rhythms.length}</strong> rhythms completed today!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DailyRhythms;