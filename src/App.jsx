import { useEffect, useState } from 'react';
import {
  appProjects,
  byIconThenName,
  fetchNewAptPackages,
  toolProjects,
  tweakProjects,
} from './projects.js';
import BlogScribble from './brand/BlogScribble.jsx';
import CategoryIcon from './brand/CategoryIcon.jsx';
import Hero from './brand/Hero.jsx';
import Members from './Members.jsx';

function ArrowUpRight({ className = '' }) {
  return (
    <svg
      className={className}
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

function ProjectIcon({ item, category }) {
  const [failed, setFailed] = useState(false);

  if (!item.icon || failed) {
    return <CategoryIcon category={category} />;
  }

  return (
    <img
      src={item.icon}
      alt=""
      width="40"
      height="40"
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-10 w-10 shrink-0 rounded-[10px] border border-black/5 object-cover dark:border-white/10"
    />
  );
}

function ProjectCard({ item, category }) {
  return (
    <a
      className="group flex items-center gap-3.5 rounded-xl border border-black/10 bg-white px-4 py-3.5 no-underline transition duration-200 hover:-translate-y-0.5 hover:border-black/30 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] dark:border-white/10 dark:bg-neutral-900 dark:hover:border-white/30 dark:hover:shadow-none"
      href={item.href}
      target="_blank"
      rel="noreferrer"
      title={item.description || undefined}
    >
      <ProjectIcon item={item} category={category} />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-[15px] font-semibold text-neutral-900 dark:text-neutral-50">
            {item.name}
          </span>
          {item.description && (
            <span className="shrink-0 rounded-full border border-black/10 px-1.5 py-px text-[10px] font-medium text-neutral-500 dark:border-white/10 dark:text-neutral-400">
              {item.source}
            </span>
          )}
        </span>
        <span className="mt-0.5 block truncate text-[13px] text-neutral-500 dark:text-neutral-400">
          {item.description || item.source}
        </span>
      </span>
      <ArrowUpRight className="shrink-0 text-neutral-300 transition duration-200 group-hover:text-neutral-900 dark:text-neutral-600 dark:group-hover:text-neutral-50" />
    </a>
  );
}

function ProjectSection({ id, category, label, projects, delayClass }) {
  return (
    <section className={`reveal ${delayClass}`} aria-labelledby={id}>
      <div className="mb-4 flex items-baseline justify-between">
        <h2
          id={id}
          className="text-xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50"
        >
          {label}
        </h2>
        <span className="text-sm tabular-nums text-neutral-400 dark:text-neutral-500">
          {String(projects.length).padStart(2, '0')}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {projects.map((project) => (
          <ProjectCard item={project} category={category} key={project.slug || project.name} />
        ))}
      </div>
    </section>
  );
}

function FeaturedCard({ href, icon, title, subtitle }) {
  const external = href.startsWith('http');

  return (
    <a
      className="group flex items-center gap-3.5 rounded-xl border border-black/10 bg-white px-4 py-3.5 no-underline transition duration-200 hover:-translate-y-0.5 hover:border-black/30 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] dark:border-white/10 dark:bg-neutral-900 dark:hover:border-white/30 dark:hover:shadow-none"
      href={href}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      <img
        src={icon}
        alt=""
        width="44"
        height="44"
        className="h-11 w-11 shrink-0 rounded-[11px] border border-black/10 object-cover dark:border-white/10"
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold text-neutral-900 dark:text-neutral-50">
          {title}
        </span>
        <span className="mt-0.5 block truncate text-[13px] text-neutral-500 dark:text-neutral-400">
          {subtitle}
        </span>
      </span>
      <ArrowUpRight className="shrink-0 text-neutral-400 transition duration-200 group-hover:text-neutral-900 dark:text-neutral-500 dark:group-hover:text-neutral-50" />
    </a>
  );
}

function FeaturedLinks() {
  return (
    <section className="reveal reveal-2 flex flex-col gap-3" aria-label="Get started">
      <FeaturedCard
        href="https://relaxin.owngoal.dev"
        icon="/icons/relaxin.png"
        title="Jailbreak with Relaxin"
        subtitle="relaxin.owngoal.dev"
      />
      <FeaturedCard
        href="irisin://repository/add?url=https://apt.owngoal.dev"
        icon="/icons/irisin.png"
        title="Add to Irisin"
        subtitle="apt.owngoal.dev"
      />
    </section>
  );
}

function FooterLink({ href, children }) {
  const external = href.startsWith('http');

  return (
    <a
      className="text-neutral-500 underline decoration-neutral-300 underline-offset-4 transition hover:text-neutral-900 dark:text-neutral-400 dark:decoration-neutral-600 dark:hover:text-white"
      href={href}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
    >
      {children}
    </a>
  );
}

export default function App() {
  const [apps, setApps] = useState(appProjects);
  const [tweaks, setTweaks] = useState(tweakProjects);
  const [tools, setTools] = useState(toolProjects);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    fetchNewAptPackages(controller.signal)
      .then((extra) => {
        if (extra.apps.length > 0) {
          setApps([...appProjects, ...extra.apps].sort(byIconThenName));
        }
        if (extra.tweaks.length > 0) {
          setTweaks([...tweakProjects, ...extra.tweaks].sort(byIconThenName));
        }
        if (extra.tools.length > 0) {
          setTools([...toolProjects, ...extra.tools].sort(byIconThenName));
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, []);

  return (
    <div
      data-intro={settled ? 'done' : 'playing'}
      className="min-h-dvh bg-neutral-50 font-sans text-neutral-900 antialiased dark:bg-neutral-950 dark:text-neutral-50"
    >
      <a
        className="fixed top-4 left-4 z-50 -translate-y-24 rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium transition focus:translate-y-0 dark:border-white/10 dark:bg-neutral-900"
        href="#main"
      >
        Skip to content
      </a>

      <header className="after-intro relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5">
        <a
          href="/"
          className="flex items-center gap-2 no-underline"
          aria-label="OwnGoal Studio home"
        >
          <img src="/favicon.svg" alt="" width="20" height="20" className="h-5 w-5 dark:invert" />
          <span className="hidden text-sm font-semibold tracking-tight min-[375px]:inline">
            OwnGoal Studio
          </span>
        </a>
        <nav className="flex items-center gap-5 text-[13px] font-medium text-neutral-600 dark:text-neutral-300">
          <a
            className="relative no-underline transition hover:text-neutral-900 dark:hover:text-white"
            href="https://blog.owngoal.dev"
            target="_blank"
            rel="noreferrer"
          >
            Blog
            <BlogScribble />
          </a>
          <a
            className="no-underline transition hover:text-neutral-900 dark:hover:text-white"
            href="https://github.com/owngoal-dev"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
          <a
            className="no-underline transition hover:text-neutral-900 dark:hover:text-white"
            href="https://discord.gg/vqhDEep2mN"
            target="_blank"
            rel="noreferrer"
          >
            Discord
          </a>
        </nav>
      </header>

      <Hero onSettled={setSettled} />
      <Members />

      <main id="main" className="after-intro mx-auto w-full max-w-5xl px-6">
        <div className="mx-auto flex max-w-3xl flex-col gap-12 pb-20">
          <FeaturedLinks />
          <ProjectSection
            id="apps-title"
            category="apps"
            label="Apps"
            projects={apps}
            delayClass="reveal-2"
          />
          <ProjectSection
            id="tweaks-title"
            category="tweaks"
            label="Tweaks"
            projects={tweaks}
            delayClass="reveal-3"
          />
          <ProjectSection
            id="tools-title"
            category="tools"
            label="Tools"
            projects={tools}
            delayClass="reveal-4"
          />
        </div>

        <footer className="reveal reveal-5 border-t border-black/5 py-10 text-center text-[13px] text-neutral-400 dark:border-white/5 dark:text-neutral-500">
          <p className="m-0">
            OwnGoal Studio © {new Date().getFullYear()}
            <span aria-hidden="true" className="mx-2">
              ·
            </span>
            <FooterLink href="https://github.com/owngoal-dev">GitHub</FooterLink>
            <span aria-hidden="true" className="mx-2">
              ·
            </span>
            <FooterLink href="https://discord.gg/vqhDEep2mN">Discord</FooterLink>
            <span aria-hidden="true" className="mx-2">
              ·
            </span>
            <FooterLink href="mailto:not-gonna-reply@owngoal.dev">Email</FooterLink>
          </p>
        </footer>
      </main>
    </div>
  );
}
