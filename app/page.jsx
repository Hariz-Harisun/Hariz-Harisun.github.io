// app/page.jsx
import Link from 'next/link';
import { DM_Sans, Caveat } from 'next/font/google';
import {
  FaGithub,
  FaLinkedinIn,
  FaRegEnvelope,
  FaRegFileAlt,
  FaArrowUp,
} from 'react-icons/fa';
import { NAV, NAV_CTA } from '@/data/nav';
import { SOCIALS } from '@/data/socials';
import { ALL_SKILLS } from '@/data/skills';
import { PROJECTS } from '@/data/projects';
import { getLatestPost } from '@/lib/blog';

const sans = DM_Sans({ subsets: ['latin'], weight: ['400', '500', '700'] });
const hand = Caveat({ subsets: ['latin'], weight: ['500'] });

const card = 'rounded-3xl bg-gradient-to-b from-[#2a2a2a] to-[#222] border border-white/5 shadow-lg';

function ArrowButton({ href, label }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="grid h-9 w-9 place-items-center rounded-full bg-white text-black transition hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
    >
      <FaArrowUp className="rotate-45" size={13} aria-hidden="true" />
    </Link>
  );
}

export default async function Home() {
  const latestPost = getLatestPost();

  return (
    <div className={`${sans.className} min-h-screen bg-[#141414] text-white selection:bg-amber-400 selection:text-black`}>
      <div className="mx-auto max-w-[1260px] px-5 pb-16">
        {/* Nav */}
        <header className="flex items-center justify-between py-8">
          <Link href="/" className="text-3xl font-bold tracking-tight focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400" aria-label="Hariz Home">
            Hariz<span className="text-amber-400">.</span>
          </Link>
          <nav className="hidden gap-10 text-[15px] font-medium text-white/70 md:flex" aria-label="Main navigation">
            {NAV.map((n) => (
              <Link
                key={n.label}
                href={n.href}
                className="transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400"
                aria-current={n.href === '/' ? 'page' : undefined}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <Link
              href="/resume"
              className="hidden sm:inline-flex rounded-2xl bg-white/10 px-5 py-3.5 text-sm font-medium transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400"
            >
              Résumé
            </Link>
            <Link
              href={NAV_CTA.href}
              className="rounded-2xl bg-amber-400 text-black px-6 py-3.5 text-sm font-semibold transition hover:bg-amber-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400 shadow-md"
            >
              {NAV_CTA.label}
            </Link>
          </div>
        </header>

        <main className="grid gap-5">
          {/* Row 1 */}
          <section
            className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr_1.2fr] lg:grid-cols-[1fr_0.8fr_1.2fr] items-stretch"
            aria-labelledby="hero-heading"
          >
            {/* Intro */}
            <div className={`${card} relative flex flex-col p-8 sm:p-10 justify-between`}>
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-400 mb-4 border border-amber-400/20">
                  <span>Available for Select Projects</span>
                </div>
                <p className="text-white/70 font-medium text-sm sm:text-base">Full-Stack .NET Software Developer</p>
                <h1 id="hero-heading" className="mt-2 text-4xl sm:text-5xl font-bold leading-[1.05] tracking-tight">
                  M. Hariz
                  <br />
                  Hazril
                </h1>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-white/80">
                  Physics graduate turned engineer, building robust <span className="font-semibold text-white">.NET systems</span>, industrial IoT pipelines, and cloud-native architecture. <span className={`${hand.className} text-xl text-amber-400/90 ml-1 inline-block rotate-1`}>Struimus quod semper stat.</span>
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/work"
                  className="rounded-2xl bg-white text-black px-6 py-3 text-sm font-semibold transition hover:bg-white/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400 shadow-md"
                >
                  View projects
                </Link>
                <Link
                  href="/resume"
                  className="rounded-2xl bg-white/10 text-white px-6 py-3 text-sm font-semibold transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                  View résumé
                </Link>
              </div>
            </div>

            {/* Social tiles */}
            <div className="grid grid-cols-2 grid-rows-2 gap-5" aria-label="Social links and links">
              {SOCIALS.map(({ label, href, Icon, external }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noreferrer' : undefined}
                  className={`${card} group flex flex-col items-center justify-center p-6 text-white/90 transition hover:border-amber-400/50 hover:bg-[#303030] focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400`}
                >
                  <Icon size={34} aria-hidden="true" className="transition group-hover:scale-110 group-hover:text-amber-400" />
                  <span className="mt-3 text-xs font-semibold tracking-wide text-white/70 group-hover:text-white">{label}</span>
                </a>
              ))}
            </div>

            {/* Tagline */}
            <div className={`${card} flex flex-col justify-between p-8 sm:p-10 bg-gradient-to-br from-[#2a2a2a] via-[#222] to-[#1c1c1c]`}>
              <div>
                <span className="text-xs font-semibold tracking-wider uppercase text-amber-400/90">Core Philosophy</span>
                <h2 className="tagline mt-2 text-3xl sm:text-4xl font-bold leading-[1.1] tracking-tight text-white">
                  Struimus quod semper stat
                </h2>
                <p className="mt-2 text-sm italic text-white/60">
                  &ldquo;We build what always stands.&rdquo;
                </p>
              </div>
              <div className="mt-6 pt-6 border-t border-white/10 flex items-center justify-between text-xs text-white/70">
                <span>Focus: .NET 8, Kubernetes, IoT, MCP</span>
                <span className="flex items-center gap-1.5 text-amber-400 font-medium">
                  <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                  Online & Active
                </span>
              </div>
            </div>
          </section>

          {/* Row 2 */}
          <section className="grid gap-5 lg:grid-cols-[1fr_2.2fr_1fr]">
            {/* Skills */}
            <div className={`${card} relative flex flex-col p-6 sm:p-8 justify-between`}>
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold uppercase tracking-wider text-white/60">Engineering Stack</span>
                  <span className="text-xs font-medium text-amber-400">{ALL_SKILLS.length}+ tools</span>
                </div>
                <ul className="grid grid-cols-3 gap-3" aria-label="Core skills">
                  {ALL_SKILLS.slice(0, 9).map(({ name, Icon, color }) => (
                    <li key={name} title={name} className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition">
                      <Icon size={24} style={{ color }} aria-hidden="true" />
                      <span className="mt-2 text-[11px] font-medium text-white/70 text-center truncate max-w-full">{name.split('/')[0].trim()}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-6 flex items-end justify-between pt-4 border-t border-white/10">
                <div>
                  <p className="text-xs font-medium text-white/60">Expertise</p>
                  <p className="text-2xl font-bold">Skills</p>
                </div>
                <ArrowButton href="/skills" label="All skills" />
              </div>
              <Link
                href="/skills"
                aria-label="All skills"
                className="absolute inset-0 z-0 rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400"
              />
            </div>

            {/* Projects */}
            <div className={`${card} relative flex flex-col overflow-hidden p-6 sm:p-8 justify-between`}>
              <div className="relative flex flex-1 flex-col justify-center">
                <div className="grid gap-4 sm:grid-cols-2 relative z-10 py-2">
                  {PROJECTS.filter((p) => p.featured).slice(0, 2).map((p) => (
                    <Link
                      key={p.slug}
                      href={`/work/${p.slug}`}
                      className="group relative z-10 rounded-2xl border border-white/10 bg-gradient-to-br from-[#241e38] to-[#12121a] p-5 shadow-xl transition hover:border-amber-400/50 hover:scale-[1.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-amber-400/10 text-amber-400 border border-amber-400/20">Featured</span>
                          <span className="text-xs font-mono text-white/50">{p.year}</span>
                        </div>
                        <h3 className="text-base font-bold leading-snug text-white group-hover:text-amber-400 transition">{p.title}</h3>
                        <p className="mt-1 text-xs text-white/70 line-clamp-2">{p.shortDescription}</p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-medium text-white/80">
                        <span className="truncate max-w-[120px]">{p.tag}</span>
                        <span className="text-amber-400 flex items-center gap-1 group-hover:translate-x-1 transition">Read outcome →</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex items-end justify-between pt-4 border-t border-white/10 relative z-10">
                <div>
                  <p className="text-xs font-medium text-white/60">Portfolio Showcase</p>
                  <p className="text-2xl font-bold">Projects</p>
                </div>
                <ArrowButton href="/work" label="All projects" />
              </div>
              <Link
                href="/work"
                aria-label="All projects"
                className="absolute inset-0 z-0 rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400"
              />
            </div>

            {/* Blog */}
            <div className={`${card} relative flex flex-col p-6 sm:p-8 justify-between`}>
              <div className="relative z-10 flex flex-1 flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-white/60">Engineering Journal</span>
                    <span className="text-xs text-amber-400 font-medium">Latest Article</span>
                  </div>
                  {latestPost ? (
                    <Link href={`/blog/${latestPost.slug}`} className="group block rounded-2xl bg-white/5 border border-white/5 p-5 hover:bg-white/10 hover:border-amber-400/40 transition">
                      <p className="text-xs font-mono text-white/50 mb-1">{latestPost.date || 'Recent'}</p>
                      <h3 className="text-base font-bold leading-snug text-white group-hover:text-amber-400 transition">{latestPost.title}</h3>
                      <p className="mt-2 text-xs text-white/70 line-clamp-2">{latestPost.summary}</p>
                    </Link>
                  ) : (
                    <div className="rounded-2xl bg-white/5 p-5 text-xs text-white/60">No recent articles found.</div>
                  )}
                </div>
                <div className="mt-6 flex items-end justify-between pt-4 border-t border-white/10">
                  <div>
                    <p className="text-xs font-medium text-white/60">Technical Writing</p>
                    <p className="text-2xl font-bold">Blog</p>
                  </div>
                  <ArrowButton href="/blog" label="Read the blog" />
                </div>
              </div>
              <Link
                href="/blog"
                aria-label="Read the blog"
                className="absolute inset-0 z-0 rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400"
              />
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="mt-16 text-center" role="contentinfo">
          <p className="text-3xl font-bold" aria-hidden="true">
            Hariz<span className="text-amber-400">.</span>
          </p>
          <nav className="mt-5 flex flex-wrap justify-center gap-8 text-sm font-medium text-white/70" aria-label="Footer navigation">
            {NAV.map((n) => (
              <Link
                key={n.label}
                href={n.href}
                className="transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400"
              >
                {n.label}
              </Link>
            ))}
            <Link href="/resume" className="transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400">
              Résumé
            </Link>
          </nav>
          <p className="mt-8 text-xs text-white/50">
            © {new Date().getFullYear()} M. Hariz Hazril · harizhazril@gmail.com · Built with Next.js & Tailwind
          </p>
        </footer>
      </div>
    </div>
  );
}