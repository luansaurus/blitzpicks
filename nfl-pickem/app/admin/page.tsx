import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { getBestColor } from '@/lib/color';
import type { AdminTeamMapItem, AdminUserProfile } from '@/components/admin/types';
import AdminClient from '@/components/admin/AdminClient';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('is_admin, favorite_team_id')
    .eq('id', user.id)
    .single();

  if (!profile?.is_admin) {
    redirect('/dashboard');
  }

  const adminClient = createAdminClient();

  const [
    { data: teams },
    { data: games },
    { data: stadiums },
    { data: users },
  ] = await Promise.all([
    adminClient.from('teams').select('*').order('name', { ascending: true }),
    adminClient.from('games').select('*').order('game_time', { ascending: true }),
    adminClient.from('stadium').select('*').order('name', { ascending: true }),
    adminClient
      .from('profiles')
      .select('id, nickname, favorite_team_id, score, is_admin')
      .order('nickname', { ascending: true }),
  ]);

  const teamsMap: Record<string, AdminTeamMapItem> = {};
  (teams ?? []).forEach((t) => {
    teamsMap[t.id.toString()] = {
      id: t.id,
      name: t.name,
      abbr: t.abbreviation,
      logo: t.logo_url,
      color: getBestColor(t.primary_color || '', t.secondary_color || ''),
    };
  });

  let initialColor = '#E31837';
  let initialPrimary = '#013369';
  let initialSecondary = '#E31837';

  if (profile.favorite_team_id && teams) {
    const fav = teams.find((t) => t.id === profile.favorite_team_id);
    if (fav) {
      initialColor = getBestColor(fav.primary_color || '', fav.secondary_color || '');
      initialPrimary = fav.primary_color || '#013369';
      initialSecondary = fav.secondary_color || '#E31837';
    }
  }

  return (
    <AdminClient
      initialGames={games ?? []}
      teamsMap={teamsMap}
      stadiums={stadiums ?? []}
      users={(users ?? []) as AdminUserProfile[]}
      currentAdminId={user.id}
      initialColor={initialColor}
      initialPrimary={initialPrimary}
      initialSecondary={initialSecondary}
    />
  );
}