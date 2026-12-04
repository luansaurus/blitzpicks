"use client";

import { useMemo, useState, useEffect } from 'react';
import Header from '@/components/layout/header';
import { CheckCircle2, XCircle, RefreshCw, Zap, Users, SlidersHorizontal } from 'lucide-react';
import { PLAYOFF_ORDER } from '@/lib/constants/playoffs';
import type {
  AdminGame,
  AdminStadium,
  AdminTeamMapItem,
  AdminUserProfile,
} from './types';
import ApiScoresTab from './ApiScoresTab';
import UserPicksTab from './UserPicksTab';
import EditMatchesTab from './EditMatchesTab';

type AdminTab = 'api' | 'picks' | 'matches';

interface AdminClientProps {
  initialGames: AdminGame[];
  teamsMap: Record<string, AdminTeamMapItem>;
  stadiums: AdminStadium[];
  users: AdminUserProfile[];
  currentAdminId: string;
  initialColor: string;
  initialPrimary: string;
  initialSecondary: string;
}

export default function AdminClient({
  initialGames,
  teamsMap,
  stadiums,
  users,
  currentAdminId,
  initialColor,
  initialPrimary,
  initialSecondary,
}: AdminClientProps) {
  const [activeTab, setActiveTab] = useState<AdminTab | null>(null);  
  const [games, setGames] = useState<AdminGame[]>(initialGames);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const [userColor, setUserColor] = useState(initialColor);
  const [ambientPrimary, setAmbientPrimary] = useState(initialPrimary);
  const [ambientSecondary, setAmbientSecondary] = useState(initialSecondary);

  useEffect(() => {
    const savedAccent = localStorage.getItem('blitz_accent');
    const savedBg = localStorage.getItem('blitz_header_bg');
    const savedSec = localStorage.getItem('blitz_header_sec');
    if (savedAccent) setUserColor(savedAccent);
    if (savedBg) setAmbientPrimary(savedBg);
    if (savedSec) setAmbientSecondary(savedSec);
  }, []);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const { gamesByWeek, sortedWeeks, activeWeek } = useMemo(() => {
    const grouped: Record<string, AdminGame[]> = {};
    games.forEach((game) => {
      const w = game.week || '1';
      if (!grouped[w]) grouped[w] = [];
      grouped[w].push(game);
    });

    const regular = Object.keys(grouped)
      .filter((w) => !isNaN(Number(w)))
      .sort((a, b) => Number(a) - Number(b));

    const playoffs = Object.keys(grouped)
      .filter((w) => isNaN(Number(w)))
      .sort((a, b) => PLAYOFF_ORDER.indexOf(a) - PLAYOFF_ORDER.indexOf(b));

    const allSorted = [...regular, ...playoffs];
    const current =
      allSorted.find((w) => !grouped[w].every((g) => g.status === 'finished')) ||
      allSorted[allSorted.length - 1] ||
      null;

    return { gamesByWeek: grouped, sortedWeeks: allSorted, activeWeek: current };
  }, [games]);

  return (
    <main className="min-h-screen bg-[#050505] text-white font-sans pb-40 sm:pb-48 relative overflow-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full blur-[150px] opacity-30 transition-colors duration-1000"
          style={{ backgroundColor: ambientPrimary }}
        />
        <div
          className="absolute -bottom-32 -right-32 w-[600px] h-[600px] rounded-full blur-[150px] opacity-20 transition-colors duration-1000"
          style={{ backgroundColor: ambientSecondary }}
        />
        <div
          className="absolute inset-0 opacity-20 mix-blend-overlay"
          style={{
            backgroundImage:
              'repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(255,255,255,0.05) 4px, rgba(255,255,255,0.05) 8px)',
          }}
        />
      </div>

      <Header />

      {toast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[99999] animate-slideDown">
          <div
            className={`px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 backdrop-blur-xl border ${
              toast.type === 'success'
                ? 'bg-[#10b981]/20 border-[#10b981]/50 text-[#10b981]'
                : toast.type === 'error'
                ? 'bg-[#ef4444]/20 border-[#ef4444]/50 text-[#ef4444]'
                : 'bg-white/10 border-white/20 text-white'
            }`}
          >
            <span className="text-lg">
              {toast.type === 'success' ? (
                <CheckCircle2 size={18} />
              ) : toast.type === 'error' ? (
                <XCircle size={18} />
              ) : (
                <RefreshCw size={18} />
              )}
            </span>
            <span className="font-sans text-[10px] sm:text-xs font-black uppercase tracking-widest">
              {toast.message}
            </span>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 mt-4 relative z-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <h1 className="font-jersey text-4xl sm:text-5xl uppercase tracking-widest text-white mb-1 drop-shadow-md">
              CONTROL{' '}
              <span style={{ color: userColor, textShadow: `0 0 15px ${userColor}80` }}>
                ROOM
              </span>
            </h1>
            <p className="font-sans text-xs sm:text-sm font-bold text-gray-400 uppercase tracking-widest mt-1">
              Sincronize a API, gerencie palpites e edite informações das partidas.
            </p>
          </div>

          <div className="flex bg-black/60 backdrop-blur-xl border border-white/10 rounded-xl p-1.5 w-full lg:w-auto shadow-xl">
            <button
              onClick={() => setActiveTab('api')}
              className={`flex-1 lg:flex-none px-4 py-3 font-sans text-[10px] sm:text-xs font-black uppercase tracking-widest rounded-lg transition-all flex items-center justify-center gap-2 ${
                activeTab === 'api'
                  ? 'bg-white/10 text-white shadow-inner'
                  : 'text-gray-500 hover:text-gray-300 hover:bg-white/[0.02]'
              }`}
              style={
                activeTab === 'api'
                  ? { color: userColor, boxShadow: `inset 0 -3px 0 ${userColor}` }
                  : undefined
              }
            >
              <Zap size={14} /> API & Placares
            </button>

            <button
              onClick={() => setActiveTab('picks')}
              className={`flex-1 lg:flex-none px-4 py-3 font-sans text-[10px] sm:text-xs font-black uppercase tracking-widest rounded-lg transition-all flex items-center justify-center gap-2 ${
                activeTab === 'picks'
                  ? 'bg-white/10 text-white shadow-inner'
                  : 'text-gray-500 hover:text-gray-300 hover:bg-white/[0.02]'
              }`}
              style={
                activeTab === 'picks'
                  ? { color: userColor, boxShadow: `inset 0 -3px 0 ${userColor}` }
                  : undefined
              }
            >
              <Users size={14} /> Editar Palpites
            </button>

            <button
              onClick={() => setActiveTab('matches')}
              className={`flex-1 lg:flex-none px-4 py-3 font-sans text-[10px] sm:text-xs font-black uppercase tracking-widest rounded-lg transition-all flex items-center justify-center gap-2 ${
                activeTab === 'matches'
                  ? 'bg-white/10 text-white shadow-inner'
                  : 'text-gray-500 hover:text-gray-300 hover:bg-white/[0.02]'
              }`}
              style={
                activeTab === 'matches'
                  ? { color: userColor, boxShadow: `inset 0 -3px 0 ${userColor}` }
                  : undefined
              }
            >
              <SlidersHorizontal size={14} /> Editar Partidas
            </button>
          </div>
        </div>

        {activeTab === 'api' && (
          <ApiScoresTab
            gamesByWeek={gamesByWeek}
            sortedWeeks={sortedWeeks}
            activeWeek={activeWeek}
            teamsMap={teamsMap}
            userColor={userColor}
            onGamesUpdated={setGames}
            showToast={showToast}
          />
        )}

        {activeTab === 'picks' && (
          <UserPicksTab
            gamesByWeek={gamesByWeek}
            sortedWeeks={sortedWeeks}
            activeWeek={activeWeek}
            teamsMap={teamsMap}
            users={users}
            currentAdminId={currentAdminId}
            userColor={userColor}
            showToast={showToast}
          />
        )}

        {activeTab === 'matches' && (
          <EditMatchesTab
            gamesByWeek={gamesByWeek}
            sortedWeeks={sortedWeeks}
            activeWeek={activeWeek}
            teamsMap={teamsMap}
            stadiums={stadiums}
            userColor={userColor}
            onGamesUpdated={setGames}
            showToast={showToast}
          />
        )}
      </div>
    </main>
  );
}