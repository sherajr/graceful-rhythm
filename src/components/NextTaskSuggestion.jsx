import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowRight, Check, BookOpen } from 'lucide-react';

const NextTaskSuggestion = ({ task, onComplete }) => {
  const getIcon = () => {
    switch (task.type) {
      case 'par_action':
      case 'par_reflection':
        return <BookOpen className="w-6 h-6 text-blue-800" />;
      case 'daily_rhythm':
        return <Check className="w-6 h-6 text-emerald-800" />;
      case 'new_par':
        return <BookOpen className="w-6 h-6 text-amber-800" />;
      default:
        return <Check className="w-6 h-6 text-green-800" />;
    }
  };

  const getBackgroundColor = () => {
    switch (task.type) {
      case 'par_action':
      case 'par_reflection':
        return 'bg-blue-100/70 border-blue-200';
      case 'daily_rhythm':
        return 'bg-emerald-100/70 border-emerald-200';
      case 'new_par':
        return 'bg-amber-100/70 border-amber-200';
      default:
        return 'bg-green-100/70 border-green-200';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`rounded-2xl p-5 ${getBackgroundColor()} border`}
    >
      <div className="flex items-center gap-4">
        <div className="flex-shrink-0">{getIcon()}</div>
        <div className="flex-1">
          <h3 className="font-semibold text-slate-800">What's Next?</h3>
          <p className="text-sm text-slate-600 mt-1">{task.text}</p>
        </div>
        {['daily_rhythm', 'par_action'].includes(task.type) && (
          <Button
            onClick={onComplete}
            size="icon"
            className="flex-shrink-0"
          >
            <Check className="w-5 h-5" />
          </Button>
        )}
      </div>
    </motion.div>
  );
};

export default NextTaskSuggestion;