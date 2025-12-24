import createContextHook from '@nkzw/create-context-hook';
import { User } from '@supabase/supabase-js';
import { useRouter, useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import { supabase } from './supabase';

type UserType = 'client' | 'travailleur' | null;

interface AuthContextValue {
  user: User | null;
  userType: UserType;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, userType: UserType, userData: any) => Promise<void>;
  signOut: () => Promise<void>;
}

export const [AuthProvider, useAuth] = createContextHook<AuthContextValue>(() => {
  const [user, setUser] = useState<User | null>(null);
  const [userType, setUserType] = useState<UserType>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        checkUserType(session.user.id);
      } else {
        setIsLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        checkUserType(session.user.id);
      } else {
        setUserType(null);
        setIsLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === 'auth';
    const inClientGroup = segments[0] === '(client)';
    const inWorkerGroup = segments[0] === '(worker)';

    console.log('[Auth] Navigation check:', { user: !!user, userType, segments, inAuthGroup, inClientGroup, inWorkerGroup });

    if (!user && !inAuthGroup) {
      console.log('[Auth] Redirecting to welcome (no user)');
      router.replace('/auth/welcome' as any);
    } else if (user && userType) {
      if (userType === 'client' && !inClientGroup) {
        console.log('[Auth] Redirecting to client home');
        router.replace('/(client)/(tabs)/(home)' as any);
      } else if (userType === 'travailleur' && !inWorkerGroup) {
        console.log('[Auth] Redirecting to worker requests');
        router.replace('/(worker)/(tabs)/requests' as any);
      }
    }
  }, [user, segments, isLoading, userType, router]);

  const checkUserType = async (userId: string) => {
    try {
      const { data: clientData, error: clientError } = await supabase
        .from('clients')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle();

      if (clientData && !clientError) {
        console.log('User is client:', userId);
        setUserType('client');
        setIsLoading(false);
        return;
      }

      const { data: workerData, error: workerError } = await supabase
        .from('travailleurs')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle();

      if (workerData && !workerError) {
        console.log('User is travailleur:', userId);
        setUserType('travailleur');
        setIsLoading(false);
        return;
      }

      console.log('No user type found for:', userId);
      setUserType(null);
      setIsLoading(false);
    } catch (error) {
      console.error('Error checking user type:', error);
      setIsLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
  };

  const signUp = async (email: string, password: string, type: UserType, userData: any) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });
    if (error) throw error;
    
    if (data.user) {
      if (type === 'client') {
        await supabase.from('clients').insert({
          user_id: data.user.id,
          nom: userData.nom,
          email: email,
          telephone: userData.telephone,
          adresse: userData.adresse,
        });
      } else if (type === 'travailleur') {
        await supabase.from('travailleurs').insert({
          user_id: data.user.id,
          nom: userData.nom,
          email: email,
          telephone: userData.telephone,
          adresse: userData.adresse,
          metier: userData.metier,
          description: userData.description,
          tarif: userData.tarif,
          photo_url: userData.photo_url,
        });
      }
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  return {
    user,
    userType,
    isLoading,
    signIn,
    signUp,
    signOut,
  };
});
