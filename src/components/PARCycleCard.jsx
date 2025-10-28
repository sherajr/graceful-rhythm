import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Trash2, CheckCircle2, Circle, Edit2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

const PARCycleCard = ({ cycle, onUpdate, onDelete }) => {
  const [expanded, setExpanded] = useState(false);
  const [editingReflection, setEditingReflection] = useState(false);
  const [reflection, setReflection] = useState(cycle.reflection || '');
  const { toast } = useToast();

  const toggleAction = (actionId) => {
    const updatedActions = cycle.actions.map(a =>
      a.id === actionId ? { ...a, completed: !a.completed } : a
    );
    
    onUpdate({ ...cycle, actions: updatedActions });
    
    const action = updatedActions.find(a => a.id === actionId);
    if (action.completed) {
      toast({
        title: "Action Completed! ✅",
        description: "Great progress on your service goal!"
      });
    }
  };

  const saveReflection = () => {
    if (!reflection.trim()) {
      toast({
        title: "Reflection Required",
        description: "Please write a reflection before saving",
        variant: "destructive"
      });
      return;
    }

    onUpdate({
      ...cycle,
      reflection,
      isComplete: true,
      completedAt: new Date().toISOString()
    });
    
    setEditingReflection(false);
    
    toast({
      title: "P-A-R Cycle Complete! 🎉",
      description: "Your reflection has been saved. Your cup fills with grace!"
    });
  };

  const allActionsComplete = cycle.actions.every(a => a.completed);
  const completedActions = cycle.actions.filter(a => a.completed).length;

  return (
    <div className={`glass-card rounded-xl overflow-hidden border-2 ${
      cycle.isComplete ? 'border-emerald-300 bg-emerald-50/50' : 'border-slate-200'
    }`}>
      <div
        className="p-4 cursor-pointer hover:bg-white/50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              {cycle.isComplete ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              ) : (
                <Circle className="w-5 h-5 text-slate-400" />
              )}
              <h3 className="font-semibold text-slate-800">{cycle.goal}</h3>
            </div>
            
            <div className="flex items-center gap-4 text-sm text-slate-600">
              <span>Book {cycle.book}</span>
              <span>•</span>
              <span>{completedActions}/{cycle.actions.length} actions</span>
              {cycle.isComplete && (
                <>
                  <span>•</span>
                  <span className="text-emerald-600 font-medium">Complete ✓</span>
                </>
              )}
            </div>
          </div>

          <Button variant="ghost" size="icon">
            {expanded ? <ChevronUp /> : <ChevronDown />}
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="border-t border-slate-200"
          >
            <div className="p-4 space-y-4">
              {/* Plan */}
              <div>
                <h4 className="font-semibold text-slate-700 mb-2">📋 Plan</h4>
                <p className="text-slate-600 text-sm bg-white p-3 rounded-lg">
                  {cycle.plan}
                </p>
              </div>

              {/* Actions */}
              <div>
                <h4 className="font-semibold text-slate-700 mb-2">⚡ Actions</h4>
                <div className="space-y-2">
                  {cycle.actions.map(action => (
                    <div
                      key={action.id}
                      className="flex items-center gap-3 p-3 bg-white rounded-lg"
                    >
                      <Checkbox
                        checked={action.completed}
                        onCheckedChange={() => toggleAction(action.id)}
                        disabled={cycle.isComplete}
                      />
                      <span className={`text-sm flex-1 ${
                        action.completed ? 'line-through text-slate-500' : 'text-slate-700'
                      }`}>
                        {action.text}
                      </span>
                      {action.completed && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Reflection */}
              <div>
                <h4 className="font-semibold text-slate-700 mb-2">💭 Reflect</h4>
                {cycle.isComplete && !editingReflection ? (
                  <div className="bg-emerald-50 p-4 rounded-lg">
                    <p className="text-slate-700 text-sm whitespace-pre-wrap">
                      {cycle.reflection}
                    </p>
                    <p className="text-xs text-emerald-600 mt-2">
                      Completed {new Date(cycle.completedAt).toLocaleDateString()}
                    </p>
                  </div>
                ) : (
                  <>
                    {!allActionsComplete && (
                      <p className="text-sm text-amber-600 mb-2">
                        Complete all actions before reflecting
                      </p>
                    )}
                    <Textarea
                      placeholder="Reflect on your experience... What did you learn? What's next?"
                      value={reflection}
                      onChange={(e) => setReflection(e.target.value)}
                      disabled={!allActionsComplete || cycle.isComplete}
                      className="min-h-[100px]"
                    />
                    {allActionsComplete && !cycle.isComplete && (
                      <Button
                        onClick={saveReflection}
                        className="mt-2 w-full"
                      >
                        Complete P-A-R Cycle
                      </Button>
                    )}
                  </>
                )}
              </div>

              {/* Delete */}
              <div className="pt-2 border-t">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete Cycle
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete P-A-R Cycle?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete this cycle. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => onDelete(cycle.id)}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PARCycleCard;