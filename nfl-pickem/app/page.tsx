"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import LandingPage from '@/components/LandingPage';

export default function Home() {
  const router = useRouter();
  const supabase = createClient();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      const { data: { session } } = await supabase.auth.getSession();

      if (session) {
        // Logado: segue direto para o Locker Room
        router.replace('/dashboard');
      } else {
        // Visitante: mostra a landing page em vez de mandar para o login
        setChecking(false);
      }
    }

    checkAuth();
  }, [router, supabase]);

  if (checking) {
    return (
      <main className="min-h-screen bg-neutral-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-white/10 border-t-red-600 rounded-full animate-spin"></div>
      </main>
    );
  }

  return <LandingPage />;
}
