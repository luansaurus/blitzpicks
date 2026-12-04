export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { isAdminSession } from '@/lib/server/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { recalculateStandings, recalculateLeaderboard } from '@/lib/server/recalculate';
import type { TablesUpdate } from '@/lib/database.types';

interface GameUpdateItem {
  id: number;
  home_score?: number | null;
  away_score?: number | null;
  status?: string | null;
  clock?: string | null;
  game_time?: string;
  broadcast_tag?: string | null;
  stadium_id?: number | null;
}

export async function PATCH(request: Request) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      updates?: GameUpdateItem[];
      recalculate?: boolean;
    };

    const { updates, recalculate = false } = body;

    if (!Array.isArray(updates) || updates.length === 0) {
      return NextResponse.json({ error: 'Nenhuma atualização enviada' }, { status: 400 });
    }

    const adminClient = createAdminClient();

    for (const item of updates) {
      const { id, ...fields } = item;
      const payload: TablesUpdate<'games'> = {};

      if ('home_score' in fields) payload.home_score = fields.home_score;
      if ('away_score' in fields) payload.away_score = fields.away_score;
      if ('status' in fields) payload.status = fields.status;
      if ('clock' in fields) payload.clock = fields.clock;
      if ('game_time' in fields && fields.game_time) payload.game_time = fields.game_time;
      if ('broadcast_tag' in fields) payload.broadcast_tag = fields.broadcast_tag || null;
      if ('stadium_id' in fields) payload.stadium_id = fields.stadium_id;

      const { error } = await adminClient
        .from('games')
        .update(payload)
        .eq('id', id);

      if (error) {
        throw new Error(`Jogo #${id}: ${error.message}`);
      }
    }

    if (recalculate) {
      await recalculateStandings(adminClient);
      await recalculateLeaderboard(adminClient);
    }

    const { data: allGames, error: reloadErr } = await adminClient
      .from('games')
      .select('*')
      .order('game_time', { ascending: true });

    if (reloadErr) {
      throw new Error(reloadErr.message);
    }

    return NextResponse.json({ success: true, games: allGames ?? [] });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Erro interno';
    console.error('[api/admin/games]', err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}