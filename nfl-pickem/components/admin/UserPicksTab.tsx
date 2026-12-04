"use client";

import { useEffect, useState } from 'react';
import { Save, UserCheck, Trash2 } from 'lucide-react';
import { PLAYOFF_NAMES, isPlayoffWeek } from '@/lib/constants/playoffs';
import { useScrollToWeek } from '@/hooks/useScrollToWeek';
import type {
  AdminGame,
  AdminGuess,
  AdminTeamMapItem,
  AdminUserProfile,
} from './types';

interface UserPicksTabProps {
  gamesByWeek: Record<string, AdminGame[]>;
  sortedWeeks: string[];
  activeWeek: string | null;
  teamsMap: Record<string, AdminTeamMapItem>;
  users: AdminUserProfile[];
  currentAdminId: string;
  userColor: string;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export default function UserPicksTab({
  gamesByWeek,
  sortedWeeks,
  activeWeek,
  teamsMap,
  users,
  currentAdminId,
  userColor,
  showToast,
}: UserPicksTabProps) {
  const [selectedUserId, setSelectedUserId] = useState<string>(
    currentAdminId || users[0]?.id || ''
  );
  const [userGuesses, setUserGuesses] = useState<AdminGuess[]>([]);
  const [loadingUser, setLoadingUser] = useState(false);
  const [expandedWeek, setExpandedWeek] = useState<string | null>(activeWeek);
  const [draftPicks, setDraftPicks] = useState<
    Record<string, { home_guess: number | null; away_guess: number | null }>
  >({});
  const [isSaving, setIsSaving] = useState(false);

  useScrollToWeek(expandedWeek, !loadingUser, 'admin-picks');

  useEffect(() => {
    if (!selectedUserId) return;
    let cancelled = false;

    async function loadUserGuesses() {
      setLoadingUser(true);
      setDraftPicks({});
      try {
        const res = await fetch(
          `/api/admin/guesses?userId=${encodeURIComponent(selectedUserId)}`
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Erro ao carregar palpites.');
        if (!cancelled) setUserGuesses(data.guesses ?? []);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Erro ao carregar palpites.';
        if (!cancelled) showToast(msg, 'error');
      } finally {
        if (!cancelled) setLoadingUser(false);
      }
    }

    loadUserGuesses();
    return () => {
      cancelled = true;
    };
  }, [selectedUserId]);

  const blockNegativeKeys = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (['-', 'e', '+', ',', '.'].includes(e.key)) e.preventDefault();
  };

  const handlePickChange = (
    gameId: number,
    homeStr: string,
    awayStr: string
  ) => {
    const gId = gameId.toString();
    const home = homeStr === '' ? null : parseInt(homeStr, 10);
    const away = awayStr === '' ? null : parseInt(awayStr, 10);
    const saved = userGuesses.find((g) => g.game_id === gameId);

    const matchesSaved =
      (!saved && home === null && away === null) ||
      (saved && saved.home_guess === home && saved.away_guess === away);

    if (matchesSaved) {
      setDraftPicks((prev) => {
        const next = { ...prev };
        delete next[gId];
        return next;
      });
      return;
    }

    setDraftPicks((prev) => ({
      ...prev,
      [gId]: { home_guess: home, away_guess: away },
    }));
  };

  const handleSavePicks = async () => {
    if (!selectedUserId) return;

    const entries = Object.entries(draftPicks);
    const invalid = entries.find(
      ([, v]) =>
        (v.home_guess !== null && v.away_guess === null) ||
        (v.home_guess === null && v.away_guess !== null)
    );

    if (invalid) {
      showToast('Preencha ambos os placares (ou deixe ambos vazios para remover).', 'error');
      return;
    }

    setIsSaving(true);
    try {
      const changes = entries.map(([gameId, scores]) => ({
        game_id: parseInt(gameId, 10),
        home_guess: scores.home_guess,
        away_guess: scores.away_guess,
      }));

      const res = await fetch('/api/admin/guesses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: selectedUserId, changes }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Erro ao salvar palpites.');
      }

      setUserGuesses(data.guesses ?? []);
      setDraftPicks({});
      showToast('Palpites salvos e pontuação recalculada!', 'success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao salvar palpites.';
      showToast(msg, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const selectedUser = users.find((u) => u.id === selectedUserId);
  const draftCount = Object.keys(draftPicks).length;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-4 sm:p-5">
        <div>
          <h2 className="font-jersey text-2xl uppercase tracking-widest text-white flex items-center gap-2">
            <UserCheck size={20} style={{ color: userColor }} /> EDITAR PALPITES (BYPASS LOCK)
          </h2>
          <p className="font-sans text-[11px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">
            Insira ou corrija palpites de qualquer jogador mesmo após o início ou fim do jogo.
          </p>
        </div>

        <div className="w-full md:w-72 shrink-0">
          <label className="block font-sans text-[9px] font-black uppercase tracking-widest text-gray-500 mb-1.5">
            Jogador Selecionado
          </label>
          <select
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            className="w-full bg-black/80 border border-white/20 rounded-xl px-4 py-3 font-sport font-bold text-sm uppercase tracking-wider text-white focus:outline-none focus:border-white"
          >
            {users.map((u) => (
              <option key={u.id} value={u.id} className="bg-[#0a0a0a]">
                {u.nickname || 'Sem Nickname'} {u.id === currentAdminId ? '(Você)' : ''} —{' '}
                {u.score ?? 0} pts
              </option>
            ))}
          </select>
        </div>
      </div>

      {loadingUser ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-white/10 border-t-white rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-4">
          {sortedWeeks.map((week) => {
            const isOpen = expandedWeek === week;
            const weekLabel = isPlayoffWeek(week) ? PLAYOFF_NAMES[week] || week : `Week ${week}`;

            return (
              <div
                key={week}
                id={`admin-picks-${week}`}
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
                        const saved = userGuesses.find((g) => g.game_id === game.id);
                        const draft = draftPicks[game.id.toString()];
                        const isUnsaved = draft !== undefined;

                        const displayAway = isUnsaved
                          ? draft.away_guess
                          : saved?.away_guess ?? null;
                        const displayHome = isUnsaved
                          ? draft.home_guess
                          : saved?.home_guess ?? null;

                        const awayTeam = teamsMap[game.away_team_id.toString()];
                        const homeTeam = teamsMap[game.home_team_id.toString()];
                        const hasRealScore =
                          game.status === 'finished' || game.status === 'in_progress';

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
                            <div className="flex justify-between items-center mb-3 pb-2 border-b border-white/5">
                              <span className="font-sans text-[9px] font-black text-gray-400 uppercase tracking-widest">
                                {hasRealScore
                                  ? `Real: ${game.away_score ?? '-'} x ${game.home_score ?? '-'}`
                                  : new Date(game.game_time).toLocaleDateString('en-US', {
                                      weekday: 'short',
                                      month: 'short',
                                      day: 'numeric',
                                    })}
                              </span>
                              <div className="flex items-center gap-1.5">
                                {(displayAway !== null || displayHome !== null) && (
                                  <button
                                    type="button"
                                    title="Limpar palpite"
                                    onClick={() => handlePickChange(game.id, '', '')}
                                    className="text-gray-500 hover:text-red-400 transition-colors p-1"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                )}
                                {isUnsaved ? (
                                  <span
                                    className="font-sans text-[9px] font-black uppercase tracking-widest animate-pulse"
                                    style={{ color: userColor }}
                                  >
                                    Edit
                                  </span>
                                ) : saved ? (
                                  <span className="font-sans text-[9px] font-black uppercase tracking-widest text-green-500">
                                    Salvo
                                  </span>
                                ) : (
                                  <span className="font-sans text-[9px] font-bold uppercase tracking-widest text-gray-600">
                                    Vazio
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-col gap-2.5 grow justify-center">
                              <div className="flex items-center justify-between bg-black/60 p-2 rounded-xl border border-white/5">
                                <div className="flex items-center gap-2 min-w-0 pr-2">
                                  {awayTeam?.logo && (
                                    <img
                                      src={awayTeam.logo}
                                      alt=""
                                      className="w-6 h-6 object-contain shrink-0"
                                    />
                                  )}
                                  <span className="font-sport font-bold text-xs uppercase text-gray-300 truncate">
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
                                    handlePickChange(
                                      game.id,
                                      displayHome === null ? '' : displayHome.toString(),
                                      e.target.value
                                    )
                                  }
                                  className="w-14 h-10 bg-black/80 border border-white/20 rounded-xl text-center font-jersey text-xl text-white focus:outline-none focus:border-white shrink-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                />
                              </div>

                              <div className="flex items-center justify-between bg-black/60 p-2 rounded-xl border border-white/5">
                                <div className="flex items-center gap-2 min-w-0 pr-2">
                                  {homeTeam?.logo && (
                                    <img
                                      src={homeTeam.logo}
                                      alt=""
                                      className="w-6 h-6 object-contain shrink-0"
                                    />
                                  )}
                                  <span className="font-sport font-bold text-xs uppercase text-gray-300 truncate">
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
                                    handlePickChange(
                                      game.id,
                                      e.target.value,
                                      displayAway === null ? '' : displayAway.toString()
                                    )
                                  }
                                  className="w-14 h-10 bg-black/80 border border-white/20 rounded-xl text-center font-jersey text-xl text-white focus:outline-none focus:border-white shrink-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                />
                              </div>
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
      )}

      {draftCount > 0 && (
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
                {selectedUser?.nickname || 'Jogador'}
              </span>
              <span className="font-sport font-bold text-base sm:text-xl text-white uppercase tracking-wider">
                {draftCount} palpite(s) alterado(s)
              </span>
            </div>
            <button
              onClick={handleSavePicks}
              disabled={isSaving}
              className="px-5 sm:px-6 py-3 sm:py-3.5 rounded-xl font-sport font-bold text-base sm:text-lg uppercase tracking-wider transition-all shadow-xl hover:scale-105 disabled:opacity-50 text-black flex items-center justify-center gap-2 min-w-[120px]"
              style={{ backgroundColor: userColor, boxShadow: `0 0 20px ${userColor}50` }}
            >
              <Save size={16} />
              {isSaving ? 'SAVING...' : 'SALVAR'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}