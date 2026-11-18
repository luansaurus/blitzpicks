'use client'

import Link from 'next/link'
import {
  Trophy,
  Users,
  Binoculars,
  Radio,
  Target,
  Shirt,
  ArrowRight,
  CheckCircle2,
  Lock,
  ClipboardList,
  type LucideIcon,
} from 'lucide-react'

// Brand colors (same as the login screen and the app icon)
const RED = '#E31837'
const BLUE = '#013369'

// Diagonal texture used in the app header, footer and modals
const STRIPES =
  'repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(255,255,255,0.05) 4px, rgba(255,255,255,0.05) 8px)'

const GLOW = `0 0 20px -5px ${RED}99, 0 0 40px -10px ${RED}55`

type Feature = { icon: LucideIcon; title: string; description: string }

const FEATURES: Feature[] = [
  {
    icon: Target,
    title: 'Predict the exact score',
    description:
      'Type a score for each team and save everything at once. Change a pick as many times as you like until the game locks.',
  },
  {
    icon: Trophy,
    title: 'Smart scoring',
    description:
      'The closer you get, the more you earn: exact score, correct margin, or just the winner. All calculated automatically.',
  },
  {
    icon: Users,
    title: 'Private leagues',
    description:
      'Create a league with an invite code, set the points for each type of hit, and compete in a ranking just for your crew.',
  },
  {
    icon: Binoculars,
    title: 'Spy Hub',
    description:
      'Browse your rivals’ Lockers: picks, results and points by week. Scores are revealed close to kickoff, so nobody can copy.',
  },
  {
    icon: Radio,
    title: 'Live points',
    description:
      'While a game is on, watch your projected points (Proj) move in real time until the result goes Final.',
  },
  {
    icon: Shirt,
    title: 'In your team’s colors',
    description:
      'Pick your favorite team and the whole app takes on its colors. There’s also a playoff bracket to build and share.',
  },
]

const SCORING = [
  { pts: '7', title: 'Exact score', text: 'Both scores are exactly right.', color: 'text-green-400', glow: 'rgba(74,222,128,0.5)' },
  { pts: '5', title: 'Correct margin', text: 'Right winner and exact point difference.', color: 'text-blue-400', glow: 'rgba(96,165,250,0.5)' },
  { pts: '3', title: 'Correct winner', text: 'Right winner, different margin.', color: 'text-amber-400', glow: 'rgba(251,191,36,0.5)' },
  { pts: '0', title: 'Missed', text: 'Wrong winner (or no pick).', color: 'text-red-400', glow: 'rgba(248,113,113,0.5)' },
]

const PERKS = ['100% free', 'Works on mobile & desktop', 'Leagues of up to 10 players']

// Preview card examples (same final score, different picks → points)
const PREVIEW_GAMES = [
  { away: 'KC', home: 'BUF', pick: '24 – 20', real: '24 – 20', pts: 7, color: 'text-green-400', box: 'bg-[#0A1A0F] border-green-500/40' },
  { away: 'DAL', home: 'PHI', pick: '27 – 23', real: '24 – 20', pts: 5, color: 'text-blue-400', box: 'bg-[#0A1220] border-blue-500/40' },
  { away: 'SF', home: 'SEA', pick: '31 – 10', real: '24 – 20', pts: 3, color: 'text-amber-400', box: 'bg-[#1A1205] border-amber-500/40' },
]

function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`font-jersey uppercase tracking-widest ${className}`}>
      <span className="text-white">BLITZ</span>
      <span style={{ color: RED, textShadow: `0 0 15px ${RED}80` }}>PICKS</span>
    </span>
  )
}

/** Skewed red bar, same detail as the active tab underline in the app nav */
function SkewBar({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`h-[5px] w-24 -skew-x-12 mx-auto ${className}`}
      style={{ backgroundColor: RED, boxShadow: `0 0 14px ${RED}80` }}
    />
  )
}

function SectionHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="text-center mb-10">
      <SkewBar className="mb-5" />
      <h2 className="text-2xl sm:text-3xl font-jersey uppercase tracking-widest">{title}</h2>
      <p className="text-sm sm:text-base text-gray-400 mt-2">{subtitle}</p>
    </div>
  )
}

export default function LandingPage() {
  const total = PREVIEW_GAMES.reduce((sum, g) => sum + g.pts, 0)

  return (
    <div className="min-h-screen bg-[#050505] text-white relative overflow-hidden selection:bg-[#E31837]/30 selection:text-white">
      {/* Background glows (blue + red, same as the login screen) */}
      <div
        className="fixed -top-32 -left-32 w-[600px] h-[600px] rounded-full blur-[140px] opacity-30 pointer-events-none z-0"
        style={{ backgroundColor: BLUE }}
      />
      <div
        className="fixed -bottom-32 -right-32 w-[600px] h-[600px] rounded-full blur-[140px] opacity-30 pointer-events-none z-0"
        style={{ backgroundColor: RED }}
      />
      <div
        className="fixed inset-0 z-0 pointer-events-none opacity-20 mix-blend-overlay"
        style={{ backgroundImage: STRIPES }}
      />

      {/* Header — same construction as the app header: stripes + thick colored bottom border */}
      <header
        className="sticky top-0 z-50 bg-[#050505]/90 backdrop-blur-xl border-b-4 relative"
        style={{ borderBottomColor: RED }}
      >
        <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: STRIPES }} />
        <div className="max-w-5xl mx-auto px-5 h-16 sm:h-20 flex items-center justify-between relative z-10">
          <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/bp-mark.png" alt="" className="h-9 sm:h-11 w-auto" />
            <Wordmark className="hidden sm:inline text-3xl pt-1" />
          </Link>

          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/login"
              className="px-3 sm:px-4 py-2 whitespace-nowrap text-[13px] font-black uppercase tracking-widest text-gray-400 hover:text-white transition-colors"
            >
              Log in
            </Link>
            <div className="w-[2px] h-6 hidden sm:block -skew-x-12 bg-white/20" />
            <Link
              href="/login"
              className="px-3 sm:px-4 py-2 whitespace-nowrap text-white rounded-sm text-[13px] font-black uppercase tracking-widest hover:brightness-110 active:scale-95 transition-all"
              style={{ backgroundColor: RED, boxShadow: GLOW }}
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-5xl mx-auto px-5">
        {/* Hero */}
        <section className="pt-10 pb-14 sm:pt-14 sm:pb-20 text-center flex flex-col items-center">
          {/* Brand emblem */}
          {/* eslint-disable-next-line @next/next/no-img-element */}

          <h1 className="text-4xl sm:text-6xl font-jersey uppercase tracking-wide leading-[1.1] max-w-3xl">
            Nail the score, climb the ranking, and{' '}
            <span style={{ color: RED, textShadow: `0 0 25px ${RED}60` }}>beat your friends.</span>
          </h1>

          <p className="mt-5 text-base sm:text-lg text-gray-400 max-w-xl leading-relaxed">
            Predict the final score of every NFL game, follow your points live, and compete in
            private leagues with your crew.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            <Link
              href="/login"
              className="w-full sm:w-auto px-8 py-4 text-white rounded-2xl font-sport font-bold uppercase tracking-wider text-base flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all"
              style={{ backgroundColor: RED, boxShadow: GLOW }}
            >
              Create my account <ArrowRight className="w-5 h-5" />
            </Link>
            <a
              href="#features"
              className="w-full sm:w-auto px-8 py-4 bg-white/5 border border-white/10 text-white rounded-2xl font-sport font-bold uppercase tracking-wider text-base hover:bg-white/10 active:scale-[0.98] transition-all"
            >
              See how it works
            </a>
          </div>

          {/* Locker preview */}
          <div className="mt-14 w-full max-w-sm">
            <div
              className="bg-black/70 border border-white/10 border-t-4 rounded-[2rem] p-5 text-left shadow-2xl relative overflow-hidden"
              style={{ borderTopColor: RED }}
            >
              <div
                className="absolute inset-0 pointer-events-none opacity-20 mix-blend-overlay"
                style={{ backgroundImage: STRIPES }}
              />
              <div
                className="absolute -top-16 -right-16 w-40 h-40 rounded-full blur-3xl pointer-events-none opacity-30"
                style={{ backgroundColor: RED }}
              />
              <div className="relative z-10 space-y-4">
                <div className="flex items-center justify-between">
                  <span
                    className="inline-flex items-center gap-1.5 text-[10px] font-sport font-bold uppercase tracking-[0.2em]"
                    style={{ color: RED }}
                  >
                    <ClipboardList className="w-3.5 h-3.5" /> Week 12
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-sans font-black uppercase tracking-widest text-green-500">
                    <Lock className="w-3 h-3" /> Final
                  </span>
                </div>

                <h3 className="text-2xl font-jersey uppercase tracking-wider text-white">Your Locker</h3>

                <div className="space-y-2">
                  {PREVIEW_GAMES.map((g) => (
                    <div
                      key={g.away}
                      className={`flex items-center justify-between gap-3 rounded-xl border-2 px-3 py-2.5 ${g.box}`}
                    >
                      <div>
                        <p className="font-sport font-bold text-sm tracking-wide text-white">
                          {g.away} <span className="text-gray-500">@</span> {g.home}
                        </p>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mt-0.5">
                          Pick <span className="text-gray-300">{g.pick}</span>
                          <span className="mx-1.5">•</span>
                          Real <span className="text-gray-300">{g.real}</span>
                        </p>
                      </div>
                      <span
                        className={`font-jersey text-3xl leading-none ${g.color}`}
                        style={{ textShadow: '0 0 8px currentColor' }}
                      >
                        +{g.pts}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-white/10 pt-3">
                  <span className="text-[10px] font-sport font-bold uppercase tracking-widest text-gray-400">
                    Week total
                  </span>
                  <span className="font-jersey text-2xl text-white">
                    {total} <span className="text-xs text-gray-500">pts</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-14 border-t border-white/10 scroll-mt-28">
          <SectionHeading
            title="Everything for the whole season"
            subtitle="Quick to pick, fair to rank, and packed with tools to trash-talk your rivals."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((feat) => {
              const Icon = feat.icon
              return (
                <div
                  key={feat.title}
                  className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 hover:border-[#E31837]/50 transition-colors"
                >
                  <div
                    className="w-10 h-10 rounded-xl border flex items-center justify-center mb-4"
                    style={{ backgroundColor: `${RED}1A`, borderColor: `${RED}33`, color: RED }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-sport font-bold text-base uppercase tracking-wider text-white mb-1.5">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-gray-400 leading-relaxed">{feat.description}</p>
                </div>
              )
            })}
          </div>
        </section>

        {/* Scoring */}
        <section className="py-14 border-t border-white/10">
          <SectionHeading
            title="How scoring works"
            subtitle="Each pick is worth the highest category it qualifies for."
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {SCORING.map((s) => (
              <div
                key={s.title}
                className="bg-black/60 border border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col items-center text-center shadow-inner"
              >
                <span
                  className={`font-jersey text-4xl sm:text-5xl mb-1 ${s.color}`}
                  style={{ textShadow: `0 0 8px ${s.glow}` }}
                >
                  {s.pts}
                </span>
                <span className="font-sport font-bold text-[11px] uppercase tracking-wider text-white mb-1">
                  {s.title}
                </span>
                <span className="text-[11px] text-gray-500 font-medium leading-snug">{s.text}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-gray-500 text-center">
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4 shrink-0" style={{ color: RED }} /> In leagues, the owner can set custom values for each category.
            </span>
            <span className="flex items-center gap-1.5">
              <Lock className="w-4 h-4 shrink-0" style={{ color: RED }} /> Each game locks 15 minutes before its own kickoff.
            </span>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-14">
          <div
            className="bg-black/70 backdrop-blur-2xl border border-white/10 border-t-4 rounded-[2rem] p-8 sm:p-12 text-center relative overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.8)]"
            style={{ borderTopColor: RED }}
          >
            <div
              className="absolute inset-0 pointer-events-none opacity-20 mix-blend-overlay"
              style={{ backgroundImage: STRIPES }}
            />
            <div className="relative z-10">
              <h2 className="text-2xl sm:text-3xl font-jersey uppercase tracking-widest mb-3">
                Ready for the next kickoff?
              </h2>
              <p className="text-sm sm:text-base text-gray-400 max-w-md mx-auto mb-6">
                Create your account in seconds, pick your team, and start nailing scores today.
              </p>
              <div className="flex flex-wrap justify-center gap-4 text-xs font-semibold text-gray-400 mb-8">
                {PERKS.map((perk) => (
                  <span key={perk} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" style={{ color: RED }} /> {perk}
                  </span>
                ))}
              </div>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-6 sm:px-8 py-4 whitespace-nowrap text-white rounded-2xl font-sport font-bold uppercase tracking-wider text-base hover:brightness-110 active:scale-[0.98] transition-all"
                style={{ backgroundColor: RED, boxShadow: GLOW }}
              >
                Open BlitzPicks <ArrowRight className="w-5 h-5" />
              </Link>
              <p className="mt-6 text-[11px] font-sport uppercase tracking-widest text-gray-500">
                BlitzPicks is not affiliated with the NFL.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
