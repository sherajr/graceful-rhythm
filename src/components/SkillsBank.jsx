import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, FolderHeart as HandHeart, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const SkillsBank = ({ user }) => {
  const [posts, setPosts] = useState([]);
  const [postType, setPostType] = useState('need');
  const [description, setDescription] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = () => {
    const stored = localStorage.getItem('skills_bank_posts');
    if (stored) {
      setPosts(JSON.parse(stored));
    }
  };

  const createPost = () => {
    if (!description.trim()) {
      toast({
        title: "Description Required",
        description: "Please describe your need or offer",
        variant: "destructive"
      });
      return;
    }

    const post = {
      id: Date.now().toString(),
      userId: user.id,
      userName: user.name,
      type: postType,
      description: description.trim(),
      isActive: true,
      createdAt: new Date().toISOString()
    };

    const updated = [post, ...posts];
    localStorage.setItem('skills_bank_posts', JSON.stringify(updated));
    setPosts(updated);
    setDescription('');
    setDialogOpen(false);

    toast({
      title: "Posted! 🎉",
      description: `Your ${postType} has been shared with the community`
    });
  };

  const needs = posts.filter(p => p.type === 'need' && p.isActive);
  const offers = posts.filter(p => p.type === 'offer' && p.isActive);

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="font-semibold text-slate-800">Community Skills Bank</h3>
            <p className="text-sm text-slate-600 mt-1">Share needs and offers</p>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Post
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Post</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <Label>Type</Label>
                  <Tabs value={postType} onValueChange={setPostType} className="mt-2">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="need">I Need Help</TabsTrigger>
                      <TabsTrigger value="offer">I Can Offer</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>

                <div>
                  <Label>Description</Label>
                  <Textarea
                    placeholder={
                      postType === 'need'
                        ? 'e.g., I need help with childcare for a study circle'
                        : 'e.g., I can offer 1 hour of graphic design help'
                    }
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="mt-1 min-h-[100px]"
                  />
                </div>

                <Button onClick={createPost} className="w-full">
                  Post to Community
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs defaultValue="needs" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="needs">
              Needs ({needs.length})
            </TabsTrigger>
            <TabsTrigger value="offers">
              Offers ({offers.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="needs" className="space-y-3">
            {needs.length === 0 ? (
              <div className="text-center py-12">
                <HandHeart className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500">No needs posted yet</p>
              </div>
            ) : (
              needs.map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-rose-50 border-2 border-rose-200 p-4 rounded-xl"
                >
                  <div className="flex items-start gap-3">
                    <HandHeart className="w-5 h-5 text-rose-600 mt-1" />
                    <div className="flex-1">
                      <p className="font-medium text-slate-800">{post.userName}</p>
                      <p className="text-sm text-slate-700 mt-1">{post.description}</p>
                      <p className="text-xs text-slate-500 mt-2">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </TabsContent>

          <TabsContent value="offers" className="space-y-3">
            {offers.length === 0 ? (
              <div className="text-center py-12">
                <Lightbulb className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500">No offers posted yet</p>
              </div>
            ) : (
              offers.map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-emerald-50 border-2 border-emerald-200 p-4 rounded-xl"
                >
                  <div className="flex items-start gap-3">
                    <Lightbulb className="w-5 h-5 text-emerald-600 mt-1" />
                    <div className="flex-1">
                      <p className="font-medium text-slate-800">{post.userName}</p>
                      <p className="text-sm text-slate-700 mt-1">{post.description}</p>
                      <p className="text-xs text-slate-500 mt-2">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default SkillsBank;