// src/components/AuthScreen.jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, Sparkles, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/supabase';
import { ethers } from 'ethers';

const AuthScreen = ({ onLogin }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleEmailAuth = async (e) => {
    e.preventDefault();

    if (!email || !password || (isSignUp && !name)) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all fields',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);

    try {
      let authResult;
      if (isSignUp) {
        authResult = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name } },
        });
      } else {
        authResult = await supabase.auth.signInWithPassword({ email, password });
      }

      const { data, error } = authResult;
      if (error) throw error;
      if (!data.user) throw new Error('No user returned');

      const user = data.user;

      let { data: profile, error: selectError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (selectError) throw selectError;

      let fullUser = { ...user };

      if (!profile) {
        const { data: newProfile, error: insertError } = await supabase
          .from('profiles')
          .insert({
            user_id: user.id,
            full_name: name || user.email?.split('@')[0],
          })
          .select()
          .single();

        if (insertError) throw insertError;
        profile = newProfile;
      }

      fullUser.profile = profile;
      onLogin(fullUser);

      toast({
        title: 'Welcome!',
        description: `You've successfully ${isSignUp ? 'signed up' : 'signed in'}!`,
      });
    } catch (err) {
      toast({
        title: 'Authentication error',
        description: err.message || 'Something went wrong',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (error) throw error;
    } catch (err) {
      toast({
        title: 'Google Login Failed',
        description: err.message,
        variant: 'destructive',
      });
      setLoading(false);
    }
  };

  const handleComingSoon = (provider) => {
    toast({
      title: `${provider} Coming Soon!`,
      description: `We're working on it. Stay tuned!`,
    });
  };

  const handleWeb3Auth = async () => {
    if (!window.ethereum) {
      toast({
        title: 'MetaMask Not Found',
        description: 'Please install MetaMask to continue.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();

      const { data: nonceData, error: nonceError } = await supabase
        .rpc('get_nonce', { wallet: address });

      if (nonceError) throw nonceError;

      const message = `Sign in to Graceful Rhythm\n\nNonce: ${nonceData.nonce}`;
      const signature = await signer.signMessage(message);

      const { data: authData, error: authError } = await supabase.auth.signInWithIdToken({
        provider: 'ethereum',
        token: signature,
        nonce: nonceData.nonce,
      });

      if (authError) throw authError;

      const user = authData.user;
      let { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!profile) {
        const { data: newProfile } = await supabase
          .from('profiles')
          .insert({
            user_id: user.id,
            full_name: `${address.slice(0, 6)}...${address.slice(-4)}`,
            wallet_address: address,
          })
          .select()
          .single();
        profile = newProfile;
      }

      onLogin({ ...user, profile });
      toast({ title: 'Web3 Login Success!' });
    } catch (err) {
      toast({
        title: 'Web3 Login Failed',
        description: err.message || 'Signature rejected',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="inline-block mb-4"
          >
            <Sparkles className="w-16 h-16 text-amber-500" />
          </motion.div>
          <h1 className="text-4xl font-bold gradient-text mb-2">Graceful Rhythm</h1>
          <p className="text-slate-600">Build spiritual habits with grace</p>
        </div>

        <div className="glass-card rounded-2xl p-8">
          <div className="flex gap-2 mb-6">
            <Button
              variant={!isSignUp ? "default" : "outline"}
              className="flex-1"
              onClick={() => setIsSignUp(false)}
            >
              Sign In
            </Button>
            <Button
              variant={isSignUp ? "default" : "outline"}
              className="flex-1"
              onClick={() => setIsSignUp(true)}
            >
              Sign Up
            </Button>
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-4">
            {isSignUp && (
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1"
                />
              </div>
            )}
            
            <div>
              <Label htmlFor="email">Email</Label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Loading...' : isSignUp ? 'Create Account' : 'Sign In'}
            </Button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-slate-500">Or continue with</span>
            </div>
          </div>

          <div className="space-y-2">
            {/* Google - LIVE */}
            <Button
              variant="outline"
              className="w-full"
              onClick={handleGoogleAuth}
              disabled={loading}
            >
              <img src="https://www.google.com/favicon.ico" alt="Google" className="w-4 h-4 mr-2" />
              Google
            </Button>

            {/* Web3 - Coming Soon */}
            <Button
              variant="outline"
              className="w-full opacity-50 cursor-not-allowed"
              disabled
              onClick={() => handleComingSoon('Web3 Wallet')}
            >
              <Wallet className="w-4 h-4 mr-2" />
              Web3 Wallet
            </Button>

            {/* Facebook - Coming Soon */}
            <Button
              variant="outline"
              className="w-full opacity-50 cursor-not-allowed"
              disabled
              onClick={() => handleComingSoon('Facebook')}
            >
              <span className="mr-2">Facebook</span>
              Facebook
            </Button>

            {/* GitHub - Coming Soon */}
            <Button
              variant="outline"
              className="w-full opacity-50 cursor-not-allowed"
              disabled
              onClick={() => handleComingSoon('GitHub')}
            >
              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
              GitHub
            </Button>

            {/* Twitter - Coming Soon */}
            <Button
              variant="outline"
              className="w-full opacity-50 cursor-not-allowed"
              disabled
              onClick={() => handleComingSoon('Twitter')}
            >
              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-1.44-.115v.115a4.906 4.906 0 003.877 4.804A9.842 9.842 0 010 19.83a13.87 13.87 0 007.555 2.209c9.054 0 14 6.305 14 14 0 2.191-.397 4.285-.96 6.215A13.88 13.88 0 0024 24c-.81 0-1.636-.037-2.047-.117z"/>
              </svg>
              Twitter
            </Button>
          </div>
        </div>

        <p className="text-center text-sm text-slate-500 mt-6">
          Connected to Supabase — real authentication active!
        </p>
      </motion.div>
    </div>
  );
};

export default AuthScreen;