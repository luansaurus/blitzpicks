"use client";

import { useState } from 'react';
import BroadcastBadge from '@/components/ui/BroadcastBadge';
import { Save, SlidersHorizontal } from 'lucide-react';
import { PLAYOFF_NAMES, isPlayoffWeek } from '@/lib/constants/playoffs';
import { useScrollToWeek } from '@/hooks/useScrollToWeek';
import {
  BROADCAST_OPTIONS,
  GAME_STATUS_OPTIONS,
  type AdminGame,
  type AdminStadium,
  type AdminTeamMapItem,
} from './types';

interface EditMatchesTabProps {
  gamesByWeek: Record<string, AdminGame[]>;
  sortedWeeks: string[];
  activeWeek: string | null;
  teamsMap: Record<string, AdminTeamMapItem>;
  stadiums: AdminStadium[];
  userColor: string;
  onGamesUpdated: (games: AdminGame[]) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

interface MatchDraft {
  game_time: string; // YYYY-MM-DDTHH:mm (local)
  broadcast_tag: string; // '' representa null
  stadium_id: number | null;
  status: string;
}

function isoToLocalInput(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function EditMatchesTab({
  gamesByWeek,
  sortedWeeks,
  activeWeek,
  teamsMap,
  stadiums,
  userColor,
  onGamesUpdated,
  showToast,
}: EditMatchesTabProps) {
  const [expandedWeek, setExpandedWeek] = useState<string | null>(activeWeek);
  const [drafts, setDrafts] = useState<Record<string, MatchDraft>>({});
  const [isSaving, setIsSaving] = useState(false);

  useScrollToWeek(expandedWeek, true, 'admin-matches');

  const getInitialDraft = (game: AdminGame): MatchDraft => ({
    game_time: isoToLocalInput(game.game_time),
    broadcast_tag: game.broadcast_tag ?? '',
    stadium_id: game.stadium_id ?? null,
    status: game.status ?? 'pending',
  });

  const updateField = <K extends keyof MatchDraft>(
    game: AdminGame,
    field: K,
    value: MatchDraft[K]
  ) => {
    const gId = game.id.toString();
    const base = getInitialDraft(game);
    const current = drafts[gId] ?? base;
    const updated: MatchDraft = { ...current, [field]: value };

    const isUnchanged =
      updated.game_time === base.game_time &&
      updated.broadcast_tag === base.broadcast_tag &&
      updated.stadium_id === base.stadium_id &&
      updated.status === base.status;

    if (isUnchanged) {
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[gId];
        return next;
      });
      return;
    }

    setDrafts((prev) => ({ ...prev, [gId]: updated }));
  };

  const handleSaveMatches = async () => {
    setIsSaving(true);
    try {
      const updates = Object.entries(drafts).map(([gameId, d]) => ({
        id: parseInt(gameId, 10),
        game_time: d.game_time ? new Date(d.game_time).toISOString() : undefined,
        broadcast_tag: d.broadcast_tag === '' ? null : d.broadcast_tag,
        stadium_id: d.stadium_id,
        status: d.status,
      }));

      const res = await fetch('/api/admin/games', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates, recalculate: false }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Falha ao atualizar partidas.');
      }

      onGamesUpdated(data.games);
      setDrafts({});
      showToast('Informações das partidas atualizadas!', 'success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao atualizar partidas.';
      showToast(msg, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const draftCount = Object.keys(drafts).length;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-4 sm:p-5">
        <h2 className="font-jersey text-2xl uppercase tracking-widest text-white flex items-center gap-2">
          <SlidersHorizontal size={20} style={{ color: userColor }} /> EDITAR INFORMAÇÕES DAS PARTIDAS
        </h2>
        <p className="font-sans text-[11px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">
          Ajuste flex scheduling (horário), tag de transmissão (ou deixe vazio/null), estádio e status.
        </p>
      </div>

      <div className="space-y-4">
        {sortedWeeks.map((week) => {
          const isOpen = expandedWeek === week;
          const weekLabel = isPlayoffWeek(week) ? PLAYOFF_NAMES[week] || week : `Week ${week}`;

          return (
            <div
              key={week}
              id={`admin-matches-${week}`}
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
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {(gamesByWeek[week] ?? []).map((game) => {
                      const gId = game.id.toString();
                      const isUnsaved = !!drafts[gId];
                      const values = drafts[gId] ?? getInitialDraft(game);

                      const awayTeam = teamsMap[game.away_team_id.toString()];
                      const homeTeam = teamsMap[game.home_team_id.toString()];

                      return (
                        <div
                          key={game.id}
                          className={`flex flex-col gap-3 p-4 rounded-2xl border transition-all shadow-xl ${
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
                          <div className="flex items-center justify-between pb-2 border-b border-white/10">
                            <div className="flex items-center gap-2 min-w-0">
                              {awayTeam?.logo && (
                                <img
                                  src={awayTeam.logo}
                                  alt=""
                                  className="w-6 h-6 object-contain shrink-0"
                                />
                              )}
                              <span className="font-sport font-bold text-sm uppercase text-white">
                                {awayTeam?.abbr || 'AWAY'}
                              </span>
                              <span className="font-sans text-[10px] font-black text-gray-500">
                                @
                              </span>
                              <span className="font-sport font-bold text-sm uppercase text-white">
                                {homeTeam?.abbr || 'HOME'}
                              </span>
                              {homeTeam?.logo && (
                                <img
                                  src={homeTeam.logo}
                                  alt=""
                                  className="w-6 h-6 object-contain shrink-0"
                                />
                              )}
                            </div>

                            {values.broadcast_tag ? (
                              <div className="scale-90 origin-right">
                                <BroadcastBadge tag={values.broadcast_tag} />
                              </div>
                            ) : (
                              <span className="font-sans text-[9px] font-bold uppercase tracking-widest text-gray-600">
                                Normal
                              </span>
                            )}
                          </div>

                          <div className="space-y-3">
                            <div>
                              <label className="block font-sans text-[9px] font-black uppercase tracking-widest text-gray-500 mb-1">
                                Data e Horário (Local)
                              </label>
                              <input
                                type="datetime-local"
                                value={values.game_time}
                                onChange={(e) => updateField(game, 'game_time', e.target.value)}
                                className="w-full bg-black/80 border border-white/20 rounded-xl px-3 py-2 font-sans text-xs font-bold text-white focus:outline-none focus:border-white [color-scheme:dark]"
                              />
                            </div>

                            <div className="grid grid-cols-2 gap-2.5">
                              <div>
                                <label className="block font-sans text-[9px] font-black uppercase tracking-widest text-gray-500 mb-1">
                                  Broadcast Tag
                                </label>
                                <select
                                  value={values.broadcast_tag}
                                  onChange={(e) =>
                                    updateField(game, 'broadcast_tag', e.target.value)
                                  }
                                  className="w-full bg-black/80 border border-white/20 rounded-xl px-2.5 py-2 font-sans text-xs font-bold text-white focus:outline-none focus:border-white"
                                >
                                  {BROADCAST_OPTIONS.map((opt) => (
                                    <option
                                      key={opt.value}
                                      value={opt.value}
                                      className="bg-[#0a0a0a]"
                                    >
                                      {opt.label}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <label className="block font-sans text-[9px] font-black uppercase tracking-widest text-gray-500 mb-1">
                                  Status
                                </label>
                                <select
                                  value={values.status}
                                  onChange={(e) => updateField(game, 'status', e.target.value)}
                                  className="w-full bg-black/80 border border-white/20 rounded-xl px-2.5 py-2 font-sans text-xs font-bold text-white focus:outline-none focus:border-white"
                                >
                                  {GAME_STATUS_OPTIONS.map((opt) => (
                                    <option
                                      key={opt.value}
                                      value={opt.value}
                                      className="bg-[#0a0a0a]"
                                    >
                                      {opt.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            <div>
                              <label className="block font-sans text-[9px] font-black uppercase tracking-widest text-gray-500 mb-1">
                                Estádio
                              </label>
                              <select
                                value={values.stadium_id ?? ''}
                                onChange={(e) =>
                                  updateField(
                                    game,
                                    'stadium_id',
                                    e.target.value === '' ? null : parseInt(e.target.value, 10)
                                  )
                                }
                                className="w-full bg-black/80 border border-white/20 rounded-xl px-2.5 py-2 font-sans text-xs font-bold text-white focus:outline-none focus:border-white"
                              >
                                <option value="" className="bg-[#0a0a0a]">
                                  Sem estádio definido
                                </option>
                                {stadiums.map((s) => (
                                  <option key={s.id} value={s.id} className="bg-[#0a0a0a]">
                                    {s.name} ({s.city})
                                  </option>
                                ))}
                              </select>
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
                Match Metadata
              </span>
              <span className="font-sport font-bold text-base sm:text-xl text-white uppercase tracking-wider">
                {draftCount} partida(s) editada(s)
              </span>
            </div>
            <button
              onClick={handleSaveMatches}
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