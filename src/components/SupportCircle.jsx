import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AccountabilityPods from '@/components/AccountabilityPods';
import SkillsBank from '@/components/SkillsBank';

const SupportCircle = ({ user }) => {
  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Support Circle</h2>
        <p className="text-sm text-slate-600">Connect, share, and support each other</p>
      </div>

      <Tabs defaultValue="pods" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="pods">Accountability Pods</TabsTrigger>
          <TabsTrigger value="skills">Skills Bank</TabsTrigger>
        </TabsList>

        <TabsContent value="pods">
          <AccountabilityPods user={user} />
        </TabsContent>

        <TabsContent value="skills">
          <SkillsBank user={user} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SupportCircle;