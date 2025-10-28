// src/App.jsx
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Toaster } from '@/components/ui/toaster';
import AuthScreen from '@/components/AuthScreen';
import Dashboard from '@/components/Dashboard';
import { initializeSampleData } from '@/lib/sampleData';
import { supabase } from '@/lib/supabase';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Daily reset logic
    const lastCheck = localStorage.getItem('graceful_rhythm_last_day_check');
    const today = new Date().toDateString();

    if (lastCheck !== today) {
      const rhythms = JSON.parse(localStorage.getItem('daily_rhythms') || '[]');
      const resetRhythms = rhythms.map(r => ({ ...r, completedToday: false }));
      localStorage.setItem('daily_rhythms', JSON.stringify(resetRhythms));
      localStorage.setItem('graceful_rhythm_last_day_check', today);
    }

    // Initialize sample data
    initializeSampleData();

    // === SUPABASE AUTH LISTENER ===
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        if (session?.user) {
          const authUser = session.user;

          // Fetch or create profile
          let { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_id', authUser.id)
            .maybeSingle();

          if (profileError && profileError.code !== 'PGRST116') {
            console.error('Profile fetch error:', profileError);
          }

          if (!profile) {
            const displayName =
              authUser.user_metadata?.full_name ||
              authUser.email?.split('@')[0] ||
              `User_${authUser.id.slice(0, 6)}`;

            const { data: newProfile, error: insertError } = await supabase
              .from('profiles')
              .insert({
                user_id: authUser.id,
                full_name: displayName,
                email: authUser.email,
                wallet_address: authUser.app_metadata?.provider === 'ethereum' ? authUser.user_metadata?.address : null,
              })
              .select()
              .single();

            if (insertError) {
              console.error('Profile insert error:', insertError);
            } else {
              profile = newProfile;
            }
          }

          const fullUser = {
            ...authUser,
            profile: profile || { full_name: 'User' },
          };

          setUser(fullUser);
          localStorage.setItem('graceful_rhythm_user', JSON.stringify(fullUser));
        }
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        localStorage.removeItem('graceful_rhythm_user');
      }
    });

    // === INITIAL SESSION CHECK ===
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        // Reuse same logic as listener
        const authUser = session.user;
        let { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', authUser.id)
          .maybeSingle();

        if (!profile) {
          const displayName =
            authUser.user_metadata?.full_name ||
            authUser.email?.split('@')[0] ||
            `User_${authUser.id.slice(0, 6)}`;

          const { data: newProfile } = await supabase
            .from('profiles')
            .insert({
              user_id: authUser.id,
              full_name: displayName,
              email: authUser.email,
            })
            .select()
            .single();

          profile = newProfile;
        }

        const fullUser = { ...authUser, profile };
        setUser(fullUser);
        localStorage.setItem('graceful_rhythm_user', JSON.stringify(fullUser));
      } else {
        // Check localStorage fallback
        const stored = localStorage.getItem('graceful_rhythm_user');
        if (stored) {
          setUser(JSON.parse(stored));
        }
      }
      setLoading(false);
    };

    checkSession();

    // Cleanup
    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('graceful_rhythm_user', JSON.stringify(userData));
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    localStorage.removeItem('graceful_rhythm_user');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Graceful Rhythm - Build Spiritual Habits with Grace</title>
        <meta
          name="description"
          content="A spiritual growth app to help you build consistent habits, track service goals, and connect with your community through the Ruhi Institute's P-A-R framework."
        />
      </Helmet>

      <div className="min-h-screen">
        {!user ? (
          <AuthScreen onLogin={handleLogin} />
        ) : (
          <Dashboard user={user} onLogout={handleLogout} />
        )}
      </div>

      <Toaster />
    </>
  );
}

export default App;