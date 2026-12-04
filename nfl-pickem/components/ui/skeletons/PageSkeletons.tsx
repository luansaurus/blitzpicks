import Header from '@/components/layout/header';
import { Skeleton } from '@/components/ui/Skeleton';

function SkeletonShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-[#050505] text-white font-sans pb-32 relative overflow-hidden">
      <div className="relative z-10">
        <Header />
        <div className="max-w-[1400px] mx-auto p-4 sm:p-6 space-y-6 mt-4">
          {children}
        </div>
      </div>
    </main>
  );
}

/* 1. Picks (/picks) */
export function PicksSkeleton() {
  return (
    <SkeletonShell>
      {/* Título + Tabs Regular/Playoffs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-6">
        <div className="space-y-2">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-12 w-full md:w-72 rounded-xl" />
      </div>

      {/* Bloco da Semana Aberta */}
      <div className="bg-black/60 border border-white/10 rounded-3xl p-4 sm:p-6 space-y-5">
        <div className="flex justify-between items-center pb-4 border-b border-white/5">
          <div className="flex items-center gap-3">
            <Skeleton className="h-6 w-6 rounded-full" />
            <Skeleton className="h-7 w-32" />
            <Skeleton className="h-5 w-24 hidden sm:block" />
          </div>
          <Skeleton className="h-5 w-5" />
        </div>

        {/* Grid de GameCards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="bg-[#050505]/95 border border-white/10 rounded-2xl p-4 sm:p-5 space-y-4"
            >
              <div className="flex justify-between items-center pb-3 border-b border-white/10">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-3 w-14" />
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-5 w-24" />
                  </div>
                  <Skeleton className="h-10 w-14 rounded-xl" />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-5 w-24" />
                  </div>
                  <Skeleton className="h-10 w-14 rounded-xl" />
                </div>
              </div>
              <Skeleton className="h-4 w-28 mx-auto mt-2" />
            </div>
          ))}
        </div>
      </div>

      {/* Semanas fechadas abaixo */}
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full rounded-3xl" />
      ))}
    </SkeletonShell>
  );
}

/* 2. Ranking (/ranking) */
export function RankingSkeleton() {
  return (
    <SkeletonShell>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-6">
        <div className="space-y-2">
          <Skeleton className="h-10 w-56" />
          <Skeleton className="h-4 w-80" />
        </div>
        <Skeleton className="h-12 w-full md:w-72 rounded-xl" />
      </div>

      {/* Tabela de classificação */}
      <div className="bg-black/60 border border-white/10 rounded-3xl p-4 sm:p-6 space-y-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center justify-between gap-4 p-3 rounded-2xl bg-white/[0.02] border border-white/5"
          >
            <div className="flex items-center gap-3">
              <Skeleton className="h-7 w-7 rounded-lg" />
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
            <Skeleton className="h-7 w-16 rounded-lg" />
          </div>
        ))}
      </div>
    </SkeletonShell>
  );
}

/* 3. Dashboard / Locker (/dashboard) */
export function DashboardSkeleton() {
  return (
    <SkeletonShell>
      {/* Hero Banner do time */}
      <div className="bg-black/60 border border-white/10 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-20 w-20 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <div className="flex gap-3">
          <Skeleton className="h-16 w-24 rounded-2xl" />
          <Skeleton className="h-16 w-24 rounded-2xl" />
          <Skeleton className="h-16 w-24 rounded-2xl" />
        </div>
      </div>

      {/* Tabs */}
      <Skeleton className="h-12 w-full max-w-md rounded-xl" />

      {/* Grid de cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-52 w-full rounded-2xl" />
        ))}
      </div>
    </SkeletonShell>
  );
}

/* 4. Results / Season (/results) */
export function ResultsSkeleton() {
  return (
    <SkeletonShell>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-6">
        <div className="space-y-2">
          <Skeleton className="h-10 w-52" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-12 w-full md:w-96 rounded-xl" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="bg-black/60 border border-white/10 rounded-3xl p-5 space-y-3"
          >
            <Skeleton className="h-6 w-36" />
            {Array.from({ length: 4 }).map((__, j) => (
              <Skeleton key={j} className="h-11 w-full rounded-xl" />
            ))}
          </div>
        ))}
      </div>
    </SkeletonShell>
  );
}

/* 5. Admin (/admin) */
export function AdminSkeleton() {
  return (
    <SkeletonShell>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-2">
          <Skeleton className="h-10 w-56" />
          <Skeleton className="h-4 w-80" />
        </div>
        <Skeleton className="h-11 w-44 rounded-xl" />
      </div>

      <div className="bg-black/60 border border-white/10 rounded-2xl p-5 space-y-4">
        <Skeleton className="h-7 w-28" />
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    </SkeletonShell>
  );
}
/* 6. Bracket (/bracket) */
export function BracketSkeleton() {
  return (
    <SkeletonShell>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-2">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-4 w-80" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-11 w-28 rounded-xl" />
          <Skeleton className="h-11 w-28 rounded-xl" />
          <Skeleton className="h-11 w-28 rounded-xl" />
        </div>
      </div>

      {/* Colunas do Bracket */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, col) => (
          <div key={col} className="space-y-4">
            <Skeleton className="h-6 w-28 mx-auto" />
            {Array.from({ length: Math.max(1, 4 - col) }).map((__, row) => (
              <Skeleton key={row} className="h-24 w-full rounded-2xl" />
            ))}
          </div>
        ))}
      </div>
    </SkeletonShell>
  );
}

/* 7. Setup (/setup) */
export function SetupSkeleton() {
  return (
    <main className="min-h-screen bg-[#050505] text-white flex flex-col items-center py-12 px-4">
      <div className="w-full max-w-4xl space-y-10">
        <div className="flex flex-col items-center space-y-3">
          <Skeleton className="h-16 w-16 rounded-full" />
          <Skeleton className="h-10 w-60" />
          <Skeleton className="h-4 w-72" />
        </div>

        <div className="bg-black/60 border border-white/10 rounded-3xl p-6 space-y-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-14 w-full rounded-xl" />
        </div>

        <div className="bg-black/60 border border-white/10 rounded-3xl p-6 space-y-4">
          <Skeleton className="h-5 w-44 mx-auto" />
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
            {Array.from({ length: 32 }).map((_, i) => (
              <Skeleton key={i} className="aspect-square w-full rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

/* 8. VIP (/vip) */
export function VipSkeleton() {
  return (
    <SkeletonShell>
      <div className="flex flex-col items-center text-center space-y-3 py-6">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="bg-black/60 border border-white/10 rounded-3xl p-6 space-y-4"
          >
            <Skeleton className="h-7 w-32" />
            <Skeleton className="h-10 w-24" />
            <div className="space-y-2.5 pt-4 border-t border-white/5">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-4/6" />
            </div>
            <Skeleton className="h-12 w-full rounded-xl mt-4" />
          </div>
        ))}
      </div>
    </SkeletonShell>
  );
}