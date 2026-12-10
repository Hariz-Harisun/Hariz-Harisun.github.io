// app/page.jsx
import Link from 'next/link';
import { DM_Sans, Caveat } from 'next/font/google';
import { NAV, NAV_CTA } from '@/data/nav';
import { SOCIALS } from '@/data/socials';
import { ALL_SKILLS } from '@/data/skills';
import { PROJECTS } from '@/data/projects';
import { getLatestPost } from '@/lib/blog';

const sans = DM_Sans({ subsets: ['latin'], weight: ['400', '500', '700'] });
const hand = Caveat({ subsets: ['latin'], weight: ['500'] });

const card = 'rounded-2xl bg-gradient-to-b from-[#2a2a2a] to-[#222] border border-white/5 shadow-md overflow-hidden flex flex-col justify-between p-4 md:p-5';

export default async function Home() {
  const latestPost = getLatestPost();
  const primarySocials = SOCIALS.filter(s => s.label === 'GitHub' || s.label === 'LinkedIn');

  return (
    <div className={`${sans.className} h-[100dvh] min-h-[560px] bg-[#141414] text-white overflow-hidden flex flex-col selection:bg-amber-400 selection:text-black`}>
      <div className="mx-auto flex w-full max-w-[1300px] flex-1 flex-col px-4 py-2 md:px-6 md:py-3">
        
        {/* Header */}
        <header className="flex items-center justify-between py-2 shrink-0">
          <Link href="/" className="text-2xl font-bold tracking-tight focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400" aria-label="Hariz Home">
            Hariz<span className="text-amber-400">.</span>
          </Link>
          <nav className="hidden gap-8 text-sm font-medium text-white/70 md:flex" aria-label="Main navigation">
            {NAV.filter(n => n.href !== '/').map((n) => (
              <Link
                key={n.label}
                href={n.href}
                className="transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400"
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/resume"
              className="hidden sm:inline-flex rounded-xl bg-white/10 px-4 py-2 text-xs font-medium transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400"
            >
              Résumé
            </Link>
            <Link
              href={NAV_CTA.href}
              className="rounded-xl bg-amber-400 text-black px-4 py-2 text-xs font-semibold transition hover:bg-amber-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400 shadow-md"
            >
              {NAV_CTA.label}
            </Link>
          </div>
        </header>

        {/* Main Bento Grid (Single Screen 100dvh) */}
        <main className="grid flex-1 grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3 min-h-0 my-auto">
          
          {/* Hero Card (Span 2 cols on lg) */}
          <div className={`${card} lg:col-span-2 justify-between bg-gradient-to-br from-[#2c2447] via-[#222] to-[#16161c]`}>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-400 border border-amber-400/20">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                  Available for Select Projects
                </span>
                <span className="text-[11px] font-mono text-white/50">Full-Stack .NET</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-[2.2rem] font-bold leading-[1.05] tracking-tight text-white">
                M. Hariz Hazril
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-white/80 leading-relaxed">
                Physics graduate turned software engineer, building robust .NET systems, industrial IoT gateways, and cloud-native architectures. <span className={`${hand.className} text-base text-amber-400 ml-1 inline-block rotate-1`}>Struimus quod semper stat.</span>
              </p>
            </div>

            {/* Inline Skills Bar */}
            <div className="mt-2 pt-2 border-t border-white/10">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/50 mb-1.5">Key Core Technologies</p>
              <div className="flex flex-wrap items-center gap-1.5" aria-label="Core technologies">
                {ALL_SKILLS.slice(0, 7).map(({ name, Icon, color }) => (
                  <span key={name} title={name} className="inline-flex items-center gap-1 rounded-lg bg-white/5 px-2 py-0.5 text-[11px] font-medium text-white/95 border border-white/5">
                    <Icon size={12} style={{ color }} aria-hidden="true" />
                    <span>{name.split('/')[0].trim()}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Tagline & Focus Card */}
          <div className={`${card} bg-gradient-to-br from-[#222] to-[#181818] justify-between`}>
            <div>
              <span className="text-[10px] font-semibold tracking-wider uppercase text-amber-400/90">Core Philosophy</span>
              <h2 className="tagline mt-0.5 text-lg sm:text-xl font-bold leading-tight tracking-tight text-white">
                Struimus quod semper stat
              </h2>
              <p className="mt-1 text-xs italic text-white/60">
                &ldquo;We build what always stands.&rdquo;
              </p>
            </div>
            <div className="mt-2 pt-2 border-t border-white/10">
              <p className="text-[11px] font-medium text-white/70">Focus: .NET 8, Kubernetes, IoT, AI Agents</p>
            </div>
          </div>

          {/* Social & Contact Card */}
          <div className={`${card} bg-gradient-to-br from-[#222] to-[#181818] justify-between`}>
            <div>
              <span className="text-[10px] font-semibold tracking-wider uppercase text-white/50">Connect</span>
              <h2 className="text-lg font-bold tracking-tight text-white">Profiles</h2>
            </div>
            <div className="grid grid-cols-2 gap-2 my-1">
              {primarySocials.map(({ label, href, Icon, external }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noreferrer' : undefined}
                  className="flex flex-col items-center justify-center p-2 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-amber-400/40 transition group"
                >
                  <Icon size={18} className="text-white/90 group-hover:text-amber-400 transition" aria-hidden="true" />
                  <span className="mt-1 text-[11px] font-medium text-white/80">{label}</span>
                </a>
              ))}
            </div>
            <Link
              href="/contact"
              className="w-full text-center rounded-xl bg-amber-400 text-black py-1.5 text-xs font-semibold hover:bg-amber-300 transition shadow-sm"
            >
              Get in touch
            </Link>
          </div>

          {/* Projects Card (Span 2 cols on lg) */}
          <div className={`${card} lg:col-span-2 justify-between bg-gradient-to-br from-[#1c192c] via-[#222] to-[#121218]`}>
            <div className="flex items-center justify-between mb-1.5">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-white/50">Showcase</span>
                <h3 className="text-base font-bold tracking-tight">Featured Projects</h3>
              </div>
              <Link href="/work" className="text-xs font-medium text-amber-400 hover:underline">
                All projects →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
              {PROJECTS.filter((p) => p.featured).slice(0, 2).map((p) => (
                <Link
                  key={p.slug}
                  href={`/work/${p.slug}`}
                  className="group rounded-xl border border-white/10 bg-white/5 p-3 hover:bg-white/10 hover:border-amber-400/40 transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-amber-400/10 text-amber-400 border border-amber-400/20">{p.tag.split('+')[0].trim()}</span>
                      <span className="text-[11px] font-mono text-white/40">{p.year}</span>
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold leading-snug text-white group-hover:text-amber-400 transition">{p.title}</h4>
                    <p className="mt-0.5 text-[11px] text-white/70 line-clamp-1">{p.shortDescription}</p>
                  </div>
                  <div className="mt-2 pt-1.5 border-t border-white/10 flex items-center justify-between text-[11px] font-medium text-amber-400">
                    <span>Read outcome</span>
                    <span className="group-hover:translate-x-1 transition">→</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Blog Card (Span 2 cols on lg) */}
          <div className={`${card} lg:col-span-2 justify-between bg-gradient-to-br from-[#222] via-[#1a1a1a] to-[#121212]`}>
            <div className="flex items-center justify-between mb-1.5">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-white/50">Engineering Journal</span>
                <h3 className="text-base font-bold tracking-tight">Latest Article</h3>
              </div>
              <Link href="/blog" className="text-xs font-medium text-amber-400 hover:underline">
                Read blog →
              </Link>
            </div>
            {latestPost ? (
              <Link href={`/blog/${latestPost.slug}`} className="group block rounded-xl border border-white/10 bg-white/5 p-3 hover:bg-white/10 hover:border-amber-400/40 transition flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[11px] text-white/50 mb-0.5">
                    <span>{latestPost.date || 'Recent'}</span>
                    <span className="text-amber-400 font-medium">MDX Article</span>
                  </div>
                  <h4 className="text-xs sm:text-sm font-bold leading-snug text-white group-hover:text-amber-400 transition">{latestPost.title}</h4>
                  <p className="mt-0.5 text-[11px] text-white/70 line-clamp-1">{latestPost.summary}</p>
                </div>
                <div className="mt-2 pt-1.5 border-t border-white/10 flex items-center justify-between text-[11px] font-medium text-amber-400">
                  <span>Read full post</span>
                  <span className="group-hover:translate-x-1 transition">→</span>
                </div>
              </Link>
            ) : (
              <div className="rounded-xl bg-white/5 p-3 text-xs text-white/60">No recent articles found.</div>
            )}
          </div>

        </main>

        {/* Footer Line */}
        <footer className="py-2 shrink-0 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-white/50" role="contentinfo">
          <p>© {new Date().getFullYear()} M. Hariz Hazril · harizhazril@gmail.com</p>
          <p className="mt-1 sm:mt-0 font-mono text-[11px] text-amber-400/90">Struimus quod semper stat</p>
        </footer>

      </div>
    </div>
  );
}