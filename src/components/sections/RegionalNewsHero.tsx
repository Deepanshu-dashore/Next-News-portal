'use client';

import { Container } from '@/components/ui/Container';

interface RegionalNewsHeroProps {
  region: string;
}

export function RegionalNewsHero({ region }: RegionalNewsHeroProps) {
  const key = region.toLowerCase();

  const themes: Record<
    string,
    { bg: string; text: string; accent: string; badge: string; desc: string }
  > = {
    khandwa: {
      bg: 'from-red-900 via-gray-900 to-black',
      text: 'text-white',
      accent: 'bg-red-600',
      badge: 'KHANDWA CITY & DISTRICT',
      desc: 'Verified local news, civic updates, campus events, and municipal reports from Khandwa',
    },
    nimar: {
      bg: 'from-amber-900 via-gray-900 to-black',
      text: 'text-white',
      accent: 'bg-amber-600',
      badge: 'NIMAR & NEARBY REGIONS',
      desc: 'Coverage across Omkareshwar, Pandhana, Harsud, Punasa, Khalwa, and Burhanpur',
    },
    'madhya pradesh': {
      bg: 'from-emerald-900 via-gray-900 to-black',
      text: 'text-white',
      accent: 'bg-emerald-600',
      badge: 'MADHYA PRADESH DESK',
      desc: 'State policy, education boards, agriculture, and regional updates impacting Khandwa',
    },
    india: {
      bg: 'from-orange-500 via-white to-green-500',
      text: 'text-gray-900',
      accent: 'bg-blue-600',
      badge: 'INDIA NEWS HUB',
      desc: 'National headlines and policy developments relevant to citizens across Madhya Pradesh',
    },
    world: {
      bg: 'from-blue-900 via-indigo-950 to-black',
      text: 'text-white',
      accent: 'bg-red-600',
      badge: 'GLOBAL PULSE',
      desc: 'Major world events and international news summaries',
    },
  };

  const currentTheme =
    key.includes('khandwa')
      ? themes.khandwa
      : key.includes('nimar') || key.includes('nearby')
      ? themes.nimar
      : key.includes('madhya')
      ? themes['madhya pradesh']
      : key === 'india'
      ? themes.india
      : themes.world;

  return (
    <div className="relative py-16 md:py-20 overflow-hidden">
      <div className={`absolute inset-0 bg-linear-to-br ${currentTheme.bg} opacity-95`} />

      <div
        style={{ backgroundImage: `url('/design.svg')` }}
        className="pointer-events-none absolute inset-0 bg-repeat opacity-[0.05]"
        aria-hidden
      />

      <Container>
        <div className="relative z-10 max-w-4xl">
          <div className="flex items-center gap-3 mb-6">
            <span
              className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest text-white ${currentTheme.accent} rounded-sm shadow-lg`}
            >
              {currentTheme.badge}
            </span>
            <div className="h-px flex-1 bg-white/20" />
          </div>

          <h1
            className={`text-5xl md:text-7xl font-black mb-6 uppercase tracking-tightest leading-[0.9] ${currentTheme.text} drop-shadow-2xl`}
          >
            <span className="block opacity-95">{region}</span>
            <span className="block text-transparent bg-clip-text bg-linear-to-r from-current to-white/60">
              News Desk
            </span>
          </h1>

          <p className={`text-lg md:text-2xl font-medium max-w-2xl leading-relaxed ${currentTheme.text} opacity-85`}>
            {currentTheme.desc}
          </p>
        </div>
      </Container>

      <div className="absolute right-[-10%] bottom-[-20%] w-[50%] aspect-square bg-white/5 rounded-full blur-[120px] pointer-events-none" />
    </div>
  );
}
