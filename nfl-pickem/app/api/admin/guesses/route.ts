export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { isAdminSession } from '@/lib/server/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { recalculateLeaderboard } from '@/lib/server/recalculate';

interface GuessChangePayload {
  game_id: number;
  home_guess: number | null;
  away_guess: number | null;
}

export async function GET(request: Request) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');

  if (!userId) {
    return NextResponse.json({ error: 'userId é obrigatório' }, { status: 400 });
  }

  try {
    const adminClient = createAdminClient();
    const { data, error } = await adminClient
      .from('guesses')
      .select('*')
      .eq('user_id', userId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ guesses: data ?? [] });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Erro interno';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: 'Acesso negado' }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      userId?: string;
      changes?: GuessChangePayload[];
    };

    const { userId, changes } = body;

    if (!userId || !Array.isArray(changes) || changes.length === 0) {
      return NextResponse.json({ error: 'Payload inválido' }, { status: 400 });
    }

    const adminClient = createAdminClient();
    const gameIds = changes.map((c) => c.game_id);

    const { data: existingRows, error: fetchErr } = await adminClient
      .from('guesses')
      .select('id, game_id')
      .eq('user_id', userId)
      .in('game_id', gameIds);

    if (fetchErr) {
      return NextResponse.json({ error: fetchErr.message }, { status: 500 });
    }

    const existingMap = new Map<number, number>(
      (existingRows ?? []).map((row) => [row.game_id, row.id])
    );

    const nowIso = new Date().toISOString();

    for (const item of changes) {
      const existingId = existingMap.get(item.game_id);
      const isClearing = item.home_guess === null && item.away_guess === null;

      if (isClearing) {
        if (existingId !== undefined) {
          const { error: delErr } = await adminClient
            .from('guesses')
            .delete()
            .eq('id', existingId);
          if (delErr) throw new Error(delErr.message);
        }
        continue;
      }

      if (item.home_guess === null || item.away_guess === null) {
        return NextResponse.json(
          { error: `Informe ambos os placares para o jogo #${item.game_id}` },
          { status: 400 }
        );
      }

      if (existingId !== undefined) {
        const { error: updErr } = await adminClient
          .from('guesses')
          .update({
            home_guess: item.home_guess,
            away_guess: item.away_guess,
            updated_at: nowIso,
          })
          .eq('id', existingId);
        if (updErr) throw new Error(updErr.message);
      } else {
        const { error: insErr } = await adminClient.from('guesses').insert({
          user_id: userId,
          game_id: item.game_id,
          home_guess: item.home_guess,
          away_guess: item.away_guess,
          updated_at: nowIso,
        });
        if (insErr) throw new Error(insErr.message);
      }
    }

    await recalculateLeaderboard(adminClient);

    const { data: updatedGuesses } = await adminClient
      .from('guesses')
      .select('*')
      .eq('user_id', userId);

    return NextResponse.json({ success: true, guesses: updatedGuesses ?? [] });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Erro interno';
    console.error('[api/admin/guesses]', err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}