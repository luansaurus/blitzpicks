"use client";

import { useState } from 'react';
import BroadcastBadge from '@/components/ui/BroadcastBadge';
import { Zap } from 'lucide-react';
import { PLAYOFF_NAMES, isPlayoffWeek } from '@/lib/constants/playoffs';
import { useScrollToWeek } from '@/hooks/useScrollToWeek';
import type { AdminGame, AdminTeamMapItem } from './types';

interface ApiScoresTabProps {
  gamesByWeek: Record<string, AdminGame[]>;
  sortedWeeks: string[];
  activeWeek: string | null;
  teamsMap: Record<string, AdminTeamMapItem>;
  userColor: string;
  onGamesUpdated: (games: AdminGame[]) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export default function ApiScoresTab({
  gamesByWeek,
  sortedWeeks,
  activeWeek,
  teamsMap,
  userColor,
  onGamesUpdated,
  showToast,
}: ApiScoresTabProps) {
  const [expandedWeek, setExpandedWeek] = useState<string | null>(activeWeek);
  const [draftScores, setDraftScores] = useState<
    Record<string, { home: number | null; away: number | null }>
  >({});
  const [isSaving, setIsSaving] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  useScrollToWeek(expandedWeek, true, 'admin-api');

  const blockNegativeKeys = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (['-', 'e', '+', ',', '.'].includes(e.key)) e.preventDefault();
  };

  const handleScoreChange = (
    gameId: number,
    homeStr: string,
    awayStr: string,
    currentRealHome: number | null,
    currentRealAway: number | null
  ) => {
    const gId = gameId.toString();
    const home = homeStr === '' ? null : parseInt(homeStr, 10);
    const away = awayStr === '' ? null : parseInt(awayStr, 10);

    if (home === currentRealHome && away === currentRealAway) {
      setDraftScores((prev) => {
        const next = { ...prev };
        delete next[gId];
        return next;
      });
      return;
    }

    setDraftScores((prev) => ({ ...prev, [gId]: { home, away } }));
  };

  const handleSaveAllScores = async () => {
    setIsSaving(true);
    let hasNewFinishedGame = false;

    const updates = Object.entries(draftScores).map(([gameId, scores]) => {
      const isComplete = scores.home !== null && scores.away !== null;
      let status: string = 'pending';
      let clock: string | null = null;

      if (isComplete) {
        status = 'finished';
        clock = 'FINAL';
        hasNewFinishedGame = true;
      } else if (scores.home !== null || scores.away !== null) {
        status = 'in_progress';
      }

      return {
        id: parseInt(gameId, 10),
        home_score: scores.home,
        away_score: scores.away,
        status,
        clock,
      };
    });

    try {
      const res = await fetch('/api/admin/games', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates, recalculate: hasNewFinishedGame }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Falha ao atualizar placares.');
      }

      onGamesUpdated(data.games);
      setDraftScores({});
      showToast(
        hasNewFinishedGame
          ? 'Placares salvos! Pontos e standings recalculados.'
          : 'Placares atualizados.',
        hasNewFinishedGame ? 'success' : 'info'
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao salvar placares.';
      showToast(msg, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const forceApiSync = async () => {
    setIsSyncing(true);
    showToast('Solicitando dados da ESPN...', 'info');

    try {
      const response = await fetch('/api/admin/sync-games', { method: 'POST' });
      const data = await response.json();
      if (data.success || response.ok) {
        window.location.reload();
      } else {
        showToast(data.error || 'Falha no sync automático.', 'error');
        setIsSyncing(false);
      }
    } catch {
      showToast('Conexão com a API perdida.', 'error');
      setIsSyncing(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-4 sm:p-5">
        <div>
          <h2 className="font-jersey text-2xl uppercase tracking-widest text-white">
            API SYNC & PLACARES OFICIAIS
          </h2>
          <p className="font-sans text-[11px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">
            Sincronize com a ESPN ou insira resultados manualmente para recalcular o ranking.
          </p>
        </div>

        <button
          onClick={forceApiSync}
          disabled={isSyncing}
          className={`relative overflow-hidden px-6 py-3.5 rounded-xl font-sans text-[10px] sm:text-xs font-black uppercase tracking-widest transition-all shadow-xl border border-white/20 shrink-0 ${
            isSyncing ? 'opacity-70 cursor-wait' : 'hover:scale-105'
          }`}
          style={{
            backgroundColor: `${userColor}20`,
            color: userColor,
            boxShadow: `0 0 20px ${userColor}30`,
          }}
        >
          {isSyncing ? (
            'Syncing...'
          ) : (
            <span className="inline-flex items-center gap-2">
              <Zap size={14} /> Force API Sync
            </span>
          )}
        </button>
      </div>

      <div className="space-y-4">
        {sortedWeeks.map((week) => {
          const isOpen = expandedWeek === week;
          const weekLabel = isPlayoffWeek(week) ? PLAYOFF_NAMES[week] || week : `Week ${week}`;

          return (
            <div
              key={week}
              id={`admin-api-${week}`}
              className={`rounded-2xl border overflow-hidden transition-all shadow-lg ${
                isOpen
                  ? 'bg-black/60 border-white/10 backdrop-blur-xl'
                  : 'border-white/5 bg-black/40 backdrop-blur-md'
              }`}
            >
              <button
                onClick={() => setExpandedWeek(isOpen ? null : week)}
                className="w-full flex justify-between items-center p-4 sm:p-5 bg-black/80 hover:bg-white/[0.02] transition-colors text-left border-b border-white/5"
              >
                <span
                  className="font-jersey text-2xl sm:text-3xl uppercase tracking-widest pt-1"
                  style={{
                    color: isOpen ? userColor : '#ffffff',
                    textShadow: isOpen ? `0 0 10px ${userColor}80` : 'none',
                  }}
                >
                  {weekLabel}
                </span>
                <span className="text-gray-500 font-bold text-xs uppercase tracking-widest shrink-0">
                  {isOpen ? '▲ Collapse' : '▼ Expand'}
                </span>
              </button>

              {isOpen && (
                <div className="p-4 sm:p-5 bg-black/20 animate-fadeIn shadow-inner">
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {(gamesByWeek[week] ?? []).map((game) => {
                      const draft = draftScores[game.id.toString()];
                      const isUnsaved = !!draft;
                      const displayAway = draft !== undefined ? draft.away : game.away_score;
                      const displayHome = draft !== undefined ? draft.home : game.home_score;

                      const awayTeam = teamsMap[game.away_team_id.toString()];
                      const homeTeam = teamsMap[game.home_team_id.toString()];

                      return (
                        <div
                          key={game.id}
                          className={`flex flex-col p-3.5 sm:p-4 rounded-2xl border transition-all shadow-xl ${
                            isUnsaved
                              ? 'bg-white/10'
                              : 'border-white/10 bg-black/60 backdrop-blur-md'
                          }`}
                          style={
                            isUnsaved
                              ? { borderColor: userColor, boxShadow: `0 0 20px ${userColor}40` }
                              : undefined
                          }
                        >
                          <div className="flex justify-between items-start mb-3 pb-2 border-b border-white/5">
                            <div className="flex flex-col">
                              <span className="font-sans text-[9px] font-black text-gray-400 uppercase tracking-widest leading-tight">
                                {new Date(game.game_time).toLocaleDateString('en-US', {
                                  weekday: 'short',
                                  month: 'short',
                                  day: 'numeric',
                                })}
                              </span>
                              <span className="font-sans text-[9px] font-bold text-gray-500 tracking-widest">
                                {new Date(game.game_time).toLocaleTimeString('en-US', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                            <div className="text-right shrink-0">
                              {isUnsaved ? (
                                <span
                                  className="font-sans text-[9px] font-black uppercase tracking-widest animate-pulse"
                                  style={{ color: userColor }}
                                >
                                  Unsaved
                                </span>
                              ) : game.status === 'finished' ? (
                                <span className="font-sans text-[9px] font-black uppercase tracking-widest text-green-500">
                                  FINAL
                                </span>
                              ) : game.status === 'in_progress' ? (
                                <span className="font-sans text-[9px] font-black uppercase tracking-widest text-red-500 animate-pulse">
                                  LIVE
                                </span>
                              ) : (
                                <span className="font-sans text-[9px] font-bold uppercase tracking-widest text-gray-600">
                                  Pending
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-col gap-2.5 grow justify-center">
                            <div className="flex items-center justify-between bg-black/60 p-2 sm:p-2.5 rounded-xl border border-white/5 shadow-inner">
                              <div className="flex items-center gap-2 min-w-0 pr-2">
                                {awayTeam?.logo ? (
                                  <img
                                    src={awayTeam.logo}
                                    alt=""
                                    className="w-6 h-6 object-contain shrink-0"
                                  />
                                ) : (
                                  <div className="w-6 h-6 bg-white/5 rounded-full shrink-0" />
                                )}
                                <span className="font-sport font-bold text-xs uppercase text-gray-300 truncate tracking-wider">
                                  {awayTeam?.abbr || 'AWAY'}
                                </span>
                              </div>
                              <input
                                type="number"
                                min="0"
                                onKeyDown={blockNegativeKeys}
                                placeholder="-"
                                value={displayAway === null ? '' : displayAway}
                                onChange={(e) =>
                                  handleScoreChange(
                                    game.id,
                                    displayHome === null ? '' : displayHome.toString(),
                                    e.target.value,
                                    game.home_score,
                                    game.away_score
                                  )
                                }
                                className="w-14 h-10 bg-black/80 border border-white/20 rounded-xl text-center font-jersey text-xl text-white focus:outline-none focus:border-white transition-all shrink-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              />
                            </div>

                            <div className="flex items-center justify-between bg-black/60 p-2 sm:p-2.5 rounded-xl border border-white/5 shadow-inner">
                              <div className="flex items-center gap-2 min-w-0 pr-2">
                                {homeTeam?.logo ? (
                                  <img
                                    src={homeTeam.logo}
                                    alt=""
                                    className="w-6 h-6 object-contain shrink-0"
                                  />
                                ) : (
                                  <div className="w-6 h-6 bg-white/5 rounded-full shrink-0" />
                                )}
                                <span className="font-sport font-bold text-xs uppercase text-gray-300 truncate tracking-wider">
                                  {homeTeam?.abbr || 'HOME'}
                                </span>
                              </div>
                              <input
                                type="number"
                                min="0"
                                onKeyDown={blockNegativeKeys}
                                placeholder="-"
                                value={displayHome === null ? '' : displayHome}
                                onChange={(e) =>
                                  handleScoreChange(
                                    game.id,
                                    e.target.value,
                                    displayAway === null ? '' : displayAway.toString(),
                                    game.home_score,
                                    game.away_score
                                  )
                                }
                                className="w-14 h-10 bg-black/80 border border-white/20 rounded-xl text-center font-jersey text-xl text-white focus:outline-none focus:border-white transition-all shrink-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                              />
                            </div>

                            {game.broadcast_tag && (
                              <div className="mt-2 flex justify-center scale-90 origin-bottom">
                                <BroadcastBadge tag={game.broadcast_tag} />
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {Object.keys(draftScores).length > 0 && (
        <div
          className="fixed bottom-6 sm:bottom-12 left-1/2 -translate-x-1/2 w-[90%] max-w-md animate-slideUp"
          style={{ zIndex: 999999 }}
        >
          <div
            className="bg-black/95 backdrop-blur-3xl border-t-4 rounded-3xl p-4 sm:p-5 flex items-center justify-between gap-4 shadow-[0_25px_60px_rgba(0,0,0,0.9)]"
            style={{ borderTopColor: userColor }}
          >
            <div className="flex flex-col gap-1 pl-2">
              <span
                className="font-sans text-[9px] sm:text-[10px] font-black uppercase tracking-widest"
                style={{ color: userColor }}
              >
                Official Scores
              </span>
              <span className="font-sport font-bold text-base sm:text-xl text-white uppercase tracking-wider">
                {Object.keys(draftScores).length} game(s) edited
              </span>
            </div>
            <button
              onClick={handleSaveAllScores}
              disabled={isSaving}
              className="px-5 sm:px-6 py-3 sm:py-3.5 rounded-xl font-sport font-bold text-base sm:text-lg uppercase tracking-wider transition-all shadow-xl hover:scale-105 disabled:opacity-50 text-black flex items-center justify-center min-w-[120px]"
              style={{ backgroundColor: userColor, boxShadow: `0 0 20px ${userColor}50` }}
            >
              {isSaving ? 'SAVING...' : 'LOCK RESULTS'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}