import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Plus, Share2, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

const AccountabilityPods = ({ user }) => {
  const [pods, setPods] = useState([]);
  const [podPosts, setPodPosts] = useState([]);
  const [newPodName, setNewPodName] = useState('');
  const [joinPodId, setJoinPodId] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadPods();
    loadPodPosts();
  }, []);

  const loadPods = () => {
    const stored = localStorage.getItem('pods');
    if (stored) {
      setPods(JSON.parse(stored));
    }
  };

  const loadPodPosts = () => {
    const stored = localStorage.getItem('pod_posts');
    if (stored) {
      setPodPosts(JSON.parse(stored));
    }
  };

  const createPod = () => {
    if (!newPodName.trim()) {
      toast({
        title: "Pod Name Required",
        description: "Please enter a name for your pod",
        variant: "destructive"
      });
      return;
    }

    const pod = {
      id: Date.now().toString(),
      name: newPodName,
      members: [user.id],
      createdBy: user.id,
      createdAt: new Date().toISOString()
    };

    const updated = [...pods, pod];
    localStorage.setItem('pods', JSON.stringify(updated));
    setPods(updated);
    setNewPodName('');
    setDialogOpen(false);

    toast({
      title: "Pod Created! 🎉",
      description: `Share this ID with friends: ${pod.id}`
    });
  };

  const joinPod = () => {
    const pod = pods.find(p => p.id === joinPodId);
    
    if (!pod) {
      toast({
        title: "Pod Not Found",
        description: "Please check the Pod ID and try again",
        variant: "destructive"
      });
      return;
    }

    if (pod.members.includes(user.id)) {
      toast({
        title: "Already a Member",
        description: "You're already in this pod!",
        variant: "destructive"
      });
      return;
    }

    const updated = pods.map(p =>
      p.id === joinPodId
        ? { ...p, members: [...p.members, user.id] }
        : p
    );

    localStorage.setItem('pods', JSON.stringify(updated));
    setPods(updated);
    setJoinPodId('');
    setDialogOpen(false);

    toast({
      title: "Joined Pod! 🎊",
      description: `Welcome to ${pod.name}!`
    });
  };

  const userPods = pods.filter(p => p.members.includes(user.id));
  const userPodIds = userPods.map(p => p.id);
  const relevantPosts = podPosts.filter(post => userPodIds.includes(post.podId));

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Users className="w-6 h-6 text-blue-600" />
            <div>
              <h3 className="font-semibold text-slate-800">Your Pods</h3>
              <p className="text-sm text-slate-600">
                {userPods.length} {userPods.length === 1 ? 'pod' : 'pods'}
              </p>
            </div>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Pod
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create or Join a Pod</DialogTitle>
              </DialogHeader>
              <div className="space-y-6 pt-4">
                <div>
                  <h4 className="font-medium mb-2">Create New Pod</h4>
                  <Input
                    placeholder="Pod name"
                    value={newPodName}
                    onChange={(e) => setNewPodName(e.target.value)}
                    className="mb-2"
                  />
                  <Button onClick={createPod} className="w-full">
                    Create Pod
                  </Button>
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-slate-500">Or</span>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Join Existing Pod</h4>
                  <Input
                    placeholder="Enter Pod ID"
                    value={joinPodId}
                    onChange={(e) => setJoinPodId(e.target.value)}
                    className="mb-2"
                  />
                  <Button onClick={joinPod} variant="outline" className="w-full">
                    Join Pod
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {userPods.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 mb-2">No pods yet</p>
            <p className="text-sm text-slate-400">Create or join a pod to get started!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {userPods.map((pod, index) => (
              <motion.div
                key={pod.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white p-4 rounded-xl border-2 border-slate-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-slate-800">{pod.name}</h4>
                    <p className="text-sm text-slate-600 mt-1">
                      {pod.members.length} {pod.members.length === 1 ? 'member' : 'members'}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(pod.id);
                      toast({
                        title: "Pod ID Copied!",
                        description: "Share this with friends to invite them"
                      });
                    }}
                  >
                    <Share2 className="w-4 h-4 mr-2" />
                    Share ID
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Pod Feed */}
      {relevantPosts.length > 0 && (
        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-semibold text-slate-800 mb-4">Recent Reflections</h3>
          <div className="space-y-4">
            {relevantPosts.map((post, index) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-gradient-to-br from-blue-50 to-emerald-50 p-4 rounded-xl"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center text-white font-bold">
                    {post.userName.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-800">{post.userName}</p>
                    <p className="text-sm text-slate-600 mt-1">{post.reflection}</p>
                    <p className="text-xs text-slate-500 mt-2">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Heart className="w-5 h-5 text-rose-400" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AccountabilityPods;