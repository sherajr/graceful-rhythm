// src/components/StudyAndService.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Plus, CheckCircle2, Circle, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import PARCycleCard from '@/components/PARCycleCard';
import CreatePARDialog from '@/components/CreatePARDialog';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/supabase';

const RUHI_BOOKS = [
  { id: 1, title: 'Book 1: Reflections on the Life of the Spirit', units: 3, sections: [12, 10, 8] },
  { id: 2, title: 'Book 2: Arising to Serve', units: 3, sections: [9, 11, 10] },
  { id: 3, title: 'Book 3: Teaching Children\'s Classes, Grade 1', units: 3, sections: [8, 9, 7] },
  { id: 4, title: 'Book 4: The Twin Manifestations', units: 3, sections: [10, 8, 9] },
  { id: 5, title: 'Book 5: Releasing the Powers of Junior Youth', units: 3, sections: [11, 9, 10] },
  { id: 6, title: 'Book 6: Teaching the Cause', units: 3, sections: [9, 10, 8] },
  { id: 7, title: 'Book 7: Walking Together on a Path of Service', units: 3, sections: [10, 9, 11] },
  { id: 8, title: 'Book 8: The Covenant of Bahá\'u\'lláh', units: 3, sections: [8, 10, 9] },
];

const StudyAndService = ({ onUpdate, userId }) => {
  const [parCycles, setParCycles] = useState([]);
  const [participantProgress, setParticipantProgress] = useState({});
  const [tutorProgress, setTutorProgress] = useState({});
  const [selectedBook, setSelectedBook] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isTutorMode, setIsTutorMode] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (userId) {
      loadPARCycles();
      loadRuhiProgress();
    }
  }, [userId, isTutorMode]);

  const loadPARCycles = async () => {
    const { data } = await supabase
      .from('par_cycles')
      .select('id,book,goal,actions,reflection,"isComplete"')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    setParCycles(data || []);
  };

  const loadRuhiProgress = async () => {
    const { data, error } = await supabase
      .from('ruhi_progress')
      .select('book,unit,section,completed,role')
      .eq('user_id', userId);

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
      return;
    }

    const participantMap = {};
    const tutorMap = {};

    data?.forEach(row => {
      const key = `${row.book}-${row.unit}`;
      const map = row.role === 'tutor' ? tutorMap : participantMap;
      if (!map[key]) map[key] = new Set();
      if (row.completed) map[key].add(row.section);
    });

    setParticipantProgress(participantMap);
    setTutorProgress(tutorMap);
  };

  const handleCreatePAR = async (parData) => {
    const { data, error } = await supabase
      .from('par_cycles')
      .insert({ 
        user_id: userId, 
        book: selectedBook, 
        goal: parData.goal,
        actions: parData.actions || [],
        reflection: null,
        "isComplete": false
      })
      .select()
      .single();

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
      return;
    }

    setParCycles([data, ...parCycles]);
    onUpdate();
    setDialogOpen(false);
  };

  const handleUpdatePAR = async (updatedCycle) => {
    const { error } = await supabase
      .from('par_cycles')
      .update({
        goal: updatedCycle.goal,
        actions: updatedCycle.actions,
        reflection: updatedCycle.reflection,
        "isComplete": updatedCycle.isComplete
      })
      .eq('id', updatedCycle.id);

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
      return;
    }

    setParCycles(parCycles.map(c => c.id === updatedCycle.id ? updatedCycle : c));
    onUpdate();
  };

  const handleDeletePAR = async (id) => {
    const { error } = await supabase.from('par_cycles').delete().eq('id', id);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
      return;
    }
    setParCycles(parCycles.filter(c => c.id !== id));
    onUpdate();
  };

  const toggleSection = async (book, unit, section) => {
    const key = `${book}-${unit}`;
    const map = isTutorMode ? tutorProgress : participantProgress;
    const completedSet = map[key] || new Set();
    const isCompleted = completedSet.has(section);

    if (isCompleted) {
      await supabase
        .from('ruhi_progress')
        .delete()
        .eq('user_id', userId)
        .eq('book', book)
        .eq('unit', unit)
        .eq('section', section)
        .eq('role', isTutorMode ? 'tutor' : 'participant');
      completedSet.delete(section);
    } else {
      await supabase
        .from('ruhi_progress')
        .upsert({
          user_id: userId,
          book, unit, section,
          completed: true,
          role: isTutorMode ? 'tutor' : 'participant'
        }, { 
          onConflict: 'user_id,book,unit,section,role' 
        });
      completedSet.add(section);
    }

    if (isTutorMode) {
      setTutorProgress({ ...tutorProgress, [key]: completedSet });
    } else {
      setParticipantProgress({ ...participantProgress, [key]: completedSet });
    }
    onUpdate();
  };

  const markUnitComplete = async (book, unit) => {
  const bookData = RUHI_BOOKS.find(b => b.id === book);
  const total = bookData?.sections[unit - 1] || 0;
  const key = `${book}-${unit}`;
  const role = isTutorMode ? 'tutor' : 'participant';

  const { data: existing } = await supabase
    .from('ruhi_progress')
    .select('section')
    .eq('user_id', userId)
    .eq('book', book)
    .eq('unit', unit)
    .eq('role', role);

  const completedSections = new Set(existing?.map(r => r.section) || []);

  const missing = [];
  for (let s = 1; s <= total; s++) {
    if (!completedSections.has(s)) {
      missing.push({
        user_id: userId,
        book, unit, section: s,
        completed: true,
        role
      });
    }
  }

  if (missing.length > 0) {
    const { error } = await supabase
      .from('ruhi_progress')
      .insert(missing);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
      return;
    }
  }

  const newSet = new Set(Array.from({ length: total }, (_, i) => i + 1));
  if (isTutorMode) {
    setTutorProgress({ ...tutorProgress, [key]: newSet });
  } else {
    setParticipantProgress({ ...participantProgress, [key]: newSet });
  }
  onUpdate();
  toast({ title: 'Unit Completed!', description: `Book ${book} - Unit ${unit}` });
};

  const cyclesForBook = parCycles.filter(c => c.book === selectedBook);

  const getProgress = (bookId, role) => {
    const map = role === 'tutor' ? tutorProgress : participantProgress;
    const book = RUHI_BOOKS.find(b => b.id === bookId);
    if (!book) return 0;
    let total = 0;
    let completed = 0;

    for (let u = 1; u <= book.units; u++) {
      const key = `${bookId}-${u}`;
      const totalSections = book.sections[u - 1];
      const completedSections = map[key]?.size || 0;
      total += totalSections;
      completed += completedSections;
    }

    return total > 0 ? (completed / total) * 100 : 0;
  };

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Study & Service</h2>
            <p className="text-sm text-slate-600 mt-1">Plan, Act, and Reflect on your service</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant={isTutorMode ? "default" : "outline"}
              size="sm"
              onClick={() => setIsTutorMode(!isTutorMode)}
            >
              {isTutorMode ? "Tutor Mode" : "Participant Mode"}
            </Button>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              New P-A-R Cycle
            </Button>
          </div>
        </div>

        <Tabs value={selectedBook.toString()} onValueChange={(v) => setSelectedBook(parseInt(v))}>
          <TabsList className="w-full flex-wrap h-auto gap-2 bg-slate-100 p-2">
            {RUHI_BOOKS.map(book => {
              const participantPct = getProgress(book.id, 'participant');
              const tutorPct = getProgress(book.id, 'tutor');
              const higher = participantPct > tutorPct ? 'participant' : 'tutor';
              const lower = higher === 'participant' ? 'tutor' : 'participant';

              return (
                <div key={book.id} className="flex-1 min-w-[120px] relative">
                  <TabsTrigger
                    value={book.id.toString()}
                    className="w-full data-[state=active]:bg-white"
                  >
                    Book {book.id}
                  </TabsTrigger>
                  <div className="absolute bottom-0 left-0 right-0 h-2 flex overflow-hidden rounded-full">
                    {/* Higher progress on top */}
                    <div
                      className={`h-full transition-all duration-300 ${
                        higher === 'participant' ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${Math.max(participantPct, tutorPct)}%` }}
                    />
                    {/* Lower progress behind */}
                    <div
                      className={`absolute top-0 left-0 h-full transition-all duration-300 ${
                        lower === 'participant' ? 'bg-emerald-500' : 'bg-amber-500'
                      } opacity-50`}
                      style={{ width: `${Math.min(participantPct, tutorPct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </TabsList>

          {RUHI_BOOKS.map(book => {
            const progressMap = isTutorMode ? tutorProgress : participantProgress;

            return (
              <TabsContent key={book.id} value={book.id.toString()} className="mt-6">
                <div className="mb-6 p-4 bg-blue-50 rounded-xl">
                  <div className="flex items-start gap-3">
                    <BookOpen className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-blue-900">{book.title}</h3>
                      <p className="text-sm text-blue-700 mt-1">
                        {isTutorMode ? "Track your tutoring progress" : "Track your study and apply it in service"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mb-8 space-y-6">
                  <h4 className="font-medium text-slate-700">
                    {isTutorMode ? "Tutoring Progress" : "Study Progress"}
                  </h4>
                  {Array.from({ length: book.units }, (_, i) => {
                    const unit = i + 1;
                    const key = `${book.id}-${unit}`;
                    const completedSet = progressMap[key] || new Set();
                    const total = book.sections[i];
                    const percent = total > 0 ? (completedSet.size / total) * 100 : 0;

                    return (
                      <div key={unit} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">Unit {unit}</span>
                          <span className="text-sm text-slate-600">
                            {completedSet.size}/{total} sections
                          </span>
                        </div>
                        <Progress value={percent} className="h-3" />
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex flex-wrap gap-2">
                            {Array.from({ length: total }, (_, j) => {
                              const section = j + 1;
                              return (
                                <Checkbox
                                  key={section}
                                  checked={completedSet.has(section)}
                                  onCheckedChange={() => toggleSection(book.id, unit, section)}
                                  className="w-5 h-5"
                                />
                              );
                            })}
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => markUnitComplete(book.id, unit)}
                            disabled={completedSet.size === total}
                          >
                            <Check className="w-3 h-3 mr-1" />
                            Mark All
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-4">
                  {cyclesForBook.length === 0 ? (
                    <div className="text-center py-12">
                      <Circle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <p className="text-slate-500 mb-2">No P-A-R cycles for this book yet</p>
                      <p className="text-sm text-slate-400">Create your first cycle to get started!</p>
                    </div>
                  ) : (
                    cyclesForBook.map((cycle, index) => (
                      <motion.div
                        key={cycle.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <PARCycleCard 
                          cycle={cycle} 
                          onUpdate={handleUpdatePAR} 
                          onDelete={handleDeletePAR} 
                        />
                      </motion.div>
                    ))
                  )}
                </div>
              </TabsContent>
            );
          })}
        </Tabs>
      </div>

      <CreatePARDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onCreate={handleCreatePAR}
        selectedBook={selectedBook}
      />
    </div>
  );
};

export default StudyAndService;