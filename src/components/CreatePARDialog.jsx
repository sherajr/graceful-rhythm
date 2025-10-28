import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';

const CreatePARDialog = ({ open, onOpenChange, onCreate, selectedBook }) => {
  const [book, setBook] = useState(selectedBook.toString());
  const [goal, setGoal] = useState('');
  const [plan, setPlan] = useState('');
  const [actions, setActions] = useState(['']);
  const { toast } = useToast();

  const addAction = () => {
    setActions([...actions, '']);
  };

  const updateAction = (index, value) => {
    const updated = [...actions];
    updated[index] = value;
    setActions(updated);
  };

  const removeAction = (index) => {
    setActions(actions.filter((_, i) => i !== index));
  };

  const handleCreate = () => {
    if (!goal.trim() || !plan.trim()) {
      toast({
        title: "Missing Information",
        description: "Please fill in the goal and plan",
        variant: "destructive"
      });
      return;
    }

    const validActions = actions.filter(a => a.trim());
    if (validActions.length === 0) {
      toast({
        title: "No Actions",
        description: "Please add at least one action step",
        variant: "destructive"
      });
      return;
    }

    const parData = {
      book: parseInt(book),
      goal: goal.trim(),
      plan: plan.trim(),
      actions: validActions.map((text, index) => ({
        id: `${Date.now()}-${index}`,
        text: text.trim(),
        completed: false
      })),
      reflection: '',
      isComplete: false
    };

    onCreate(parData);
    
    // Reset form
    setGoal('');
    setPlan('');
    setActions(['']);
    
    toast({
      title: "P-A-R Cycle Created! 🎯",
      description: "Start working on your actions!"
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New P-A-R Cycle</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 pt-4">
          {/* Book Selection */}
          <div>
            <Label>Ruhi Book</Label>
            <Select value={book} onValueChange={setBook}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                  <SelectItem key={num} value={num.toString()}>
                    Book {num}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Goal */}
          <div>
            <Label>Service Goal</Label>
            <Input
              placeholder="e.g., Host a devotional for my neighbors"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="mt-1"
            />
          </div>

          {/* Plan */}
          <div>
            <Label>Plan</Label>
            <Textarea
              placeholder="Describe your plan in detail..."
              value={plan}
              onChange={(e) => setPlan(e.target.value)}
              className="mt-1 min-h-[100px]"
            />
          </div>

          {/* Actions */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Action Steps</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addAction}
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Step
              </Button>
            </div>
            
            <div className="space-y-2">
              {actions.map((action, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder={`Step ${index + 1}`}
                    value={action}
                    onChange={(e) => updateAction(index, e.target.value)}
                  />
                  {actions.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeAction(index)}
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Button onClick={handleCreate} className="w-full">
            Create P-A-R Cycle
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreatePARDialog;