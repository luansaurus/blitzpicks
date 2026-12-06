export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

interface PickPayloadItem {
  game_id: number;
  home_guess: number;
  away_guess: number;
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const body = (await request.json()) as { picks?: PickPayloadItem[] };
    const picks = body.picks;

    if (!Array.isArray(picks) || picks.length === 0) {
      return NextResponse.json({ error: 'Nenhum palpite enviado' }, { status: 400 });
    }

    const adminClient = createAdminClient();
    const gameIds = picks.map((p) => Number(p.game_id));

    // Valida horário dos jogos (trava de 15 minutos antes do kickoff)
    const { data: games, error: gamesErr } = await adminClient
      .from('games')
      .select('id, game_time, status')
      .in('id', gameIds);

    if (gamesErr) {
      return NextResponse.json({ error: gamesErr.message }, { status: 500 });
    }

    const nowMs = Date.now();
    const LOCK_BUFFER_MS = 15 * 60 * 1000;
    const gameMap = new Map((games ?? []).map((g) => [g.id, g]));

    for (const item of picks) {
      const game = gameMap.get(Number(item.game_id));
      if (!game) {
        return NextResponse.json(
          { error: `Jogo #${item.game_id} não encontrado` },
          { status: 404 }
        );
      }

      const kickoffMs = new Date(game.game_time).getTime();
      if (game.status !== 'pending' || kickoffMs - nowMs <= LOCK_BUFFER_MS) {
        return NextResponse.json(
          { error: `Palpites encerrados para o jogo #${item.game_id}` },
          { status: 403 }
        );
      }
    }

    // Busca palpites existentes do usuário para decidir entre UPDATE e INSERT
    const { data: existingRows, error: existingErr } = await adminClient
      .from('guesses')
      .select('id, game_id')
      .eq('user_id', user.id)
      .in('game_id', gameIds);

    if (existingErr) {
      return NextResponse.json({ error: existingErr.message }, { status: 500 });
    }

    const existingMap = new Map(
      (existingRows ?? []).map((row) => [row.game_id, row.id])
    );
    const nowIso = new Date().toISOString();

    for (const item of picks) {
      const gameId = Number(item.game_id);
      const existingId = existingMap.get(gameId);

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
          user_id: user.id,
          game_id: gameId,
          home_guess: item.home_guess,
          away_guess: item.away_guess,
          updated_at: nowIso,
        });

        if (insErr) throw new Error(insErr.message);
      }
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Erro interno ao salvar palpites';
    console.error('[api/picks]', err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}