import type { Tables } from '@/lib/database.types';

export type AdminGame = Tables<'games'>;
export type AdminTeam = Tables<'teams'>;
export type AdminStadium = Tables<'stadium'>;
export type AdminGuess = Tables<'guesses'>;

export interface AdminUserProfile {
  id: string;
  nickname: string | null;
  favorite_team_id: number | null;
  score: number | null;
  is_admin: boolean | null;
}

export interface AdminTeamMapItem {
  id: number;
  name: string;
  abbr: string;
  logo: string | null;
  color: string;
}

export const BROADCAST_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'Nenhum (Jogo Normal / Null)' },
  { value: 'TNF', label: 'TNF — Thursday Night' },
  { value: 'SNF', label: 'SNF — Sunday Night' },
  { value: 'MNF', label: 'MNF — Monday Night' },
  { value: 'INT', label: 'INT — International' },
  { value: 'THX', label: 'THX — Thanksgiving' },
  { value: 'BLK', label: 'BLK — Black Friday' },
  { value: 'XMAS', label: 'XMAS — Christmas Special' },
  { value: 'SAT', label: 'SAT — Saturday Game' },
];

export const GAME_STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In Progress (Live)' },
  { value: 'finished', label: 'Finished (Final)' },
];