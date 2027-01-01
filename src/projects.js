// Every release shown on the site, grouped into Apps, Tweaks, and Tools.
//
// Havoc packages use icons from /public/icons/<slug>.png; APT packages include
// curated metadata from apt.owngoal.dev and live-sync newly added repos;
// GitHub-only projects pass an explicit icon path or null for
// the category's default icon.

function havocPackage(name, slug) {
  return {
    name,
    href: `https://havoc.app/package/${slug}`,
    source: 'Havoc',
    icon: `/icons/${slug}.png`,
  };
}

function githubRepo(name, icon = null) {
  return {
    name,
    href: `https://github.com/owngoal-dev/${name}`,
    source: 'GitHub',
    icon,
  };
}

function aptPackage(
  name,
  slug,
  description,
  icon = null,
  href = `https://github.com/${slug}`,
) {
  return {
    name,
    href,
    source: 'APT',
    description,
    icon,
    slug: slug.toLowerCase(),
  };
}

// Projects with an icon come first, A–Z by lowercase name; icon-less ones
// trail in the same order.
export function byIconThenName(a, b) {
  if (!!a.icon !== !!b.icon) return a.icon ? -1 : 1;
  return a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
}

export const appProjects = [
  aptPackage(
    'Apelin',
    'owngoal-dev/Apelin',
    'An on-device IDE where an agent writes, builds and installs tweaks.',
    'https://owngoal-dev.github.io/Apelin/icon.png',
  ),
  githubRepo('DayNightSwitch'),
  aptPackage(
    'Fila',
    'owngoal-dev/Fila',
    'Root file manager for iOS on custom firmware',
    'https://owngoal-dev.github.io/Fila/icon.png',
  ),
  aptPackage(
    'iGhostVT',
    'owngoal-dev/iGhostVT',
    'Ghostty-powered terminal for iOS on custom firmware',
    'https://owngoal-dev.github.io/iGhostVT/icon.png',
  ),
  aptPackage(
    'Inspector',
    'owngoal-dev/Inspector',
    'Live process inspector for iOS on custom firmware',
    'https://owngoal-dev.github.io/Inspector/icon.png',
  ),
  aptPackage(
    'IODump',
    'owngoal-dev/IODump',
    'Export sanitized Apple IODeviceTree (.iotd) archives from real iOS devices',
    'https://owngoal-dev.github.io/IODump/icon.png',
  ),
  aptPackage(
    'Irisin',
    'Lakr233/Irisin',
    'APT package manager for jailbroken iOS 15 and later',
    '/icons/irisin.png',
  ),
  havocPackage('Letterpress', 'letterpress'),
  githubRepo('TrollNFC', '/icons/trollnfc.png'),
  havocPackage('TrollRecorder', 'trollrecorder'),
  havocPackage('TrollVNC', 'trollvnc'),
  aptPackage(
    'Xrash',
    'owngoal-dev/Xrash',
    'Crash reporter and symbolicator',
    'https://owngoal-dev.github.io/Xrash/icon.png',
  ),
].sort(byIconThenName);

export const tweakProjects = [
  havocPackage('ColorfulWallpaperX', 'colorfulx'),
  aptPackage(
    'DuoStatusRing',
    'owngoal-dev/DuoStatusRing',
    'Fold the status bar into a ring when the Dynamic Island splits.',
    'https://owngoal-dev.github.io/DuoStatusRing/icon.png',
  ),
  havocPackage('IconRestore', 'iconrestore'),
  havocPackage('Kayoko', 'kayoko'),
  aptPackage(
    'LookInsideTweak',
    'LookInsideApp/LookInside-Tweak',
    'Load LookInside Server into the apps you choose, so LookInside on your Mac can inspect them over USB.',
    'https://lookinsideapp.github.io/LookInside-Tweak/icon.png',
  ),
  havocPackage('NoRedirect', 'noredirect'),
  havocPackage('OhMyInsets', 'ohmyinsets'),
  havocPackage('RemoveWidgetBackground', 'removewidgetbg'),
  githubRepo('Rose'),
  havocPackage('SingleMute', 'singlemute'),
  havocPackage('SingleVPN', 'singlevpn'),
  havocPackage('Touch-Viz', 'touchvis'),
  havocPackage('WriteNow', 'writenow'),
  githubRepo('WTVRBGLauncher'),
  havocPackage('XXTouchElite', 'xxtouchelite'),
].sort(byIconThenName);

export const toolProjects = [
  aptPackage(
    'claude',
    'owngoal-dev/claude',
    'Unofficial Claude Code packaging for iOS on custom firmware',
  ),
  aptPackage(
    'codex',
    'owngoal-dev/codex',
    'OpenAI Codex CLI for iOS on custom firmware',
  ),
  aptPackage(
    'fastfetch',
    'owngoal-dev/fastfetch',
    'fastfetch system information tool for iOS on custom firmware',
  ),
  aptPackage(
    'fish',
    'owngoal-dev/fish',
    'forkless fish shell for iOS on custom firmware',
  ),
  aptPackage(
    'grok',
    'owngoal-dev/grok',
    'Grok Build CLI for iOS on custom firmware',
  ),
  aptPackage(
    'idownload-cli',
    'owngoal-dev/idownload-cli',
    'idownloadd kernel debugging client for jailbroken iOS',
    'https://owngoal-dev.github.io/idownload-cli/icon.png',
  ),
  aptPackage(
    'kk',
    'owngoal-dev/kk',
    'Swift-native coding agent for iOS on custom firmware',
  ),
  aptPackage(
    'uutils coreutils',
    'owngoal-dev/coreutils',
    'GNU coreutils rewritten in Rust, for iOS on custom firmware',
  ),
].sort(byIconThenName);

// Mirrored upstream dependencies in apt.owngoal.dev/manifest.json that do not
// publish a top-level manifest.json; skip fetching them in live sync.
const KNOWN_NON_MANIFEST_SLUGS = new Set([
  'owngoal-dev/alderis',
  'owngoal-dev/altlist',
  'owngoal-dev/ccsupport',
  'owngoal-dev/choicy',
  'owngoal-dev/comet',
  'owngoal-dev/devicehubenabler',
  'owngoal-dev/dynamicpatches',
  'owngoal-dev/ellekit',
  'owngoal-dev/icli',
  'owngoal-dev/igvt-font-maple-mono-cn',
  'owngoal-dev/libcephei',
  'owngoal-dev/libsandy',
  'owngoal-dev/mako',
  'owngoal-dev/oldabi-c',
  'owngoal-dev/orion',
  'owngoal-dev/patchloader',
  'owngoal-dev/preferenceloader',
  'owngoal-dev/roothidepatcher',
  'owngoal-dev/rootless-patcher',
  'owngoal-dev/trollstore',
  'owngoal-dev/umbra',
]);

const KNOWN_SLUGS = new Set([
  ...appProjects.map((item) => item.slug).filter(Boolean),
  ...tweakProjects.map((item) => item.slug).filter(Boolean),
  ...toolProjects.map((item) => item.slug).filter(Boolean),
  ...KNOWN_NON_MANIFEST_SLUGS,
]);

function slugOf(repository) {
  return repository
    .replace(/^https?:\/\/github\.com\//, '')
    .replace(/^git@github\.com:/, '')
    .replace(/\.git$/, '')
    .replace(/\/$/, '');
}

function classifyPackage(manifest, slug) {
  const explicit = String(manifest.category || '').toLowerCase();
  if (explicit === 'apps' || explicit === 'app') return 'apps';
  if (explicit === 'tweaks' || explicit === 'tweak') return 'tweaks';
  if (explicit === 'tools' || explicit === 'tool') return 'tools';

  const text = `${manifest.name} ${slug} ${manifest.description || ''}`.toLowerCase();
  if (/\btweak\b/.test(text) || /tweak$/.test(manifest.name.toLowerCase())) {
    return 'tweaks';
  }
  return manifest.icon ? 'apps' : 'tools';
}

export async function fetchNewAptPackages(signal) {
  const response = await fetch('https://apt.owngoal.dev/manifest.json', { signal });
  if (!response.ok) return { apps: [], tweaks: [], tools: [] };

  const index = await response.json();
  const candidates = (index.packages || [])
    .map((entry) => slugOf(entry.repository || ''))
    .filter((slug) => slug && !KNOWN_SLUGS.has(slug.toLowerCase()));

  if (candidates.length === 0) {
    return { apps: [], tweaks: [], tools: [] };
  }

  const results = await Promise.allSettled(
    candidates.map(async (slug) => {
      const res = await fetch(
        `https://raw.githubusercontent.com/${slug}/HEAD/manifest.json`,
        { signal },
      );
      if (!res.ok) return null;
      const manifest = await res.json();
      if (typeof manifest.name !== 'string' || !manifest.name) return null;

      return {
        category: classifyPackage(manifest, slug),
        item: aptPackage(
          manifest.name,
          slug,
          manifest.description || '',
          manifest.icon || null,
          manifest.homepage || `https://github.com/${slug}`,
        ),
      };
    }),
  );

  const grouped = { apps: [], tweaks: [], tools: [] };
  for (const result of results) {
    if (result.status === 'fulfilled' && result.value) {
      grouped[result.value.category].push(result.value.item);
    }
  }
  return grouped;
}
