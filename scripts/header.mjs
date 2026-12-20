// Run with Node 22+ from anywhere. No third-party packages or personal token needed.
import { readFileSync, writeFileSync } from 'node:fs';

const assets = new URL('../assets/', import.meta.url);
const artwork = readFileSync(new URL('delhi.webp', assets), 'base64');
const query = 'is:pr is:merged is:public author:sundaram2021 -user:sundaram2021';

async function mergedPRs() {
  const results = new Map();
  for (let page = 1; page <= 10; page++) {
    const params = new URLSearchParams({ q: query, per_page: 100, page });
    const response = await fetch('https://api.github.com/search/issues?' + params, {
      headers: { 'User-Agent': 'sundaram2021-profile' },
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) throw Error('GitHub search returned ' + response.status);
    const { items, total_count, incomplete_results } = await response.json();
    if (incomplete_results || !total_count || total_count > 1000) break;
    for (const pr of items) {
      if (!pr.pull_request?.merged_at || !pr.repository_url) throw Error('Invalid PR');
      results.set(pr.html_url, pr);
    }
    if (results.size === total_count) return [...results.values()];
    if (items.length < 100) break;
  }
  throw Error('Incomplete GitHub search. Keeping the existing headers.');
}

// One light per public repository, ordered by the first merged PR.
// Brightness increases at two, four and eight merges. Only counts reach the SVG.
function activity(pulls) {
  const repos = new Map();
  pulls.sort((a, b) => a.pull_request.merged_at.localeCompare(b.pull_request.merged_at));
  for (const pr of pulls) {
    const key = pr.repository_url.toLowerCase();
    repos.set(key, (repos.get(key) ?? 0) + 1);
  }
  const step = 376 / repos.size;
  const lights = [...repos.values()].map((count, i) => {
    const color = ['#315169', '#287e89', '#35b6a3', '#70f4bf'][Math.min(3, Math.floor(Math.log2(count)))];
    return `<rect x="${(i * step).toFixed(2)}" y="0" width="${(step * 0.79).toFixed(2)}" height="12" fill="${color}"/>`;
  });
  return { merges: pulls.length, repos: repos.size, lights: lights.join('\n      ') };
}

// Hand-lettered on a nine-unit pixel grid, so the name needs no web font.
const name = `
  <g id="wordmark" fill="#fff3d7" fill-rule="evenodd">
    <path d="M1 0H6V1H7V3H5V2H2V3.5H6V4.5H7V8H6V9H1V8H0V6H2V7H5V5.5H1V4.5H0V1H1Z"/>
    <path transform="translate(8)" d="M0 2H2V7H4V2H6V9H1V8H0Z"/>
    <path transform="translate(15)" d="M0 2H5V3H6V9H4V4H2V9H0Z"/>
    <path transform="translate(22)" d="M4 0H6V9H1V8H0V3H1V2H4ZM2 4V7H4V4Z"/>
    <path id="a" transform="translate(29)" d="M1 2H5V3H6V9H1V8H0V6H1V5H4V4H1ZM2 6V7.5H4V6Z"/>
    <path transform="translate(36)" d="M0 2H2V3H3V2H5V4H3V5H2V9H0Z"/>
    <use href="#a" x="13"/>
    <path transform="translate(49)" d="M0 2H8V3H9V9H7V4H5.5V9H3.5V4H2V9H0Z"/>
  </g>`;

const sparkle = '<path id="star" d="M-1-5H1V-1H5V1H1V5H-1V1H-5V-1H-1Z"/>';
function render({ merges, repos, lights }, mobile) {
  const [width, height] = mobile ? [544, 670] : [1086, 362];
  const description = `${merges} public pull requests merged across ${repos} other repositories`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
  <title id="title">Hi, I'm Sundaram. Software engineer.</title>
  <desc id="desc">A night of coding in Delhi. ${description}. Each light is one repository. Brighter lights mean more merges.</desc>
  <defs>
    <clipPath id="frame"><rect width="${width}" height="${height}" rx="18"/></clipPath>
    <linearGradient id="fade" x2="0" y2="1">
      <stop stop-color="#090c27"/><stop offset="1" stop-color="#090c27" stop-opacity="0"/>
    </linearGradient>
    ${sparkle}
    ${name}
  </defs>
  <style>
    text {font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace}
    @media (prefers-reduced-motion: no-preference) {
      .twinkle {animation: twinkle 3.6s ease-in-out infinite alternate}
      .late {animation-delay: -2.4s}
      .eyes {animation: blink 6s steps(1) infinite}
      .cursor {animation: pulse 2s steps(1) infinite}
      .meteor {animation: pass 12s linear infinite}
    }
    #still:target * {animation: none}
    @keyframes twinkle {from {opacity: .18} to {opacity: 1}}
    @keyframes blink {0%, 95%, 98%, 100% {opacity: 0} 96% {opacity: 1}}
    @keyframes pulse {0%, 57% {opacity: 0} 58%, 100% {opacity: 1}}
    @keyframes pass {
      0%, 72% {opacity: 0; transform: translate(74px,-24px)}
      73% {opacity: .9}
      80%, 100% {opacity: 0; transform: translate(-98px,36px)}
    }
  </style>
  <g id="still" clip-path="url(#frame)">
    <rect width="100%" height="100%" fill="#090c27"/>
    <g transform="translate(${mobile ? '-542 308' : '0 0'})">
      <image width="1086" height="362" href="data:image/webp;base64,${artwork}"/>
      <g class="eyes" opacity="0">
        <path fill="#0b1f2e" d="M638 117h26v16h-26z"/>
        <path stroke="#65ffbc" stroke-width="2" d="M640 126h6m10 0h6"/>
      </g>
      <path class="cursor" opacity="0" fill="#0a2531" d="M647 200h18v7h-18z"/>
      <use href="#star" x="723" y="43" fill="#fffbd2" class="twinkle"/>
      <use href="#star" x="976" y="18" fill="#ffeba2" class="twinkle late"/>
      <circle cx="626.5" cy="90.5" r="3" fill="#75ffbc" class="twinkle"/>
      <path class="meteor" opacity="0" fill="#ffedc9" d="M751 46h3v3h-3zM754 46h5v1h-5zM759 44h6v1h-6zM765 42h5v1h-5z"/>
    </g>
    ${mobile ? '<rect y="308" width="544" height="50" fill="url(#fade)"/>' : ''}
    <g transform="${mobile ? 'translate(53 32) scale(1.13)' : 'translate(50 55)'}">
      <use href="#star" x="295" y="9" fill="#feba72" class="twinkle late"/>
      <use href="#star" x="346" y="25" fill="#98b4db" class="twinkle"/>
      <path d="M2 2h5v5h5v5h5v4h-5v5H7v5H2v-5h5v-5h5v-4H7V7H2z" fill="#67f5c3"/>
      <text x="32" y="23" font-size="26" fill="#74f0ca" font-weight="bold">hi, i'm</text>
      <use href="#wordmark" transform="translate(0 47) scale(6.5)"/>
      <text x="0" y="148" font-size="26" fill="#dae2ff" textLength="270" lengthAdjust="spacingAndGlyphs">Software engineer</text>
      <g transform="translate(0 190)" fill="#bdcce5" font-size="20">
        <g fill="none" stroke="#71e9be" stroke-width="2.5">
          <circle cx="5" cy="3" r="3.2"/><circle cx="5" cy="19" r="3.2"/><circle cx="19" cy="14" r="3.2"/>
          <path d="M5 6v10M5 6q2 8 11 8"/>
        </g>
        <text x="33" y="18"><tspan fill="#f8f9ff" font-weight="bold">${merges}</tspan> merged PRs</text>
        <g transform="translate(237 0)" fill="none" stroke="#ffbe7d" stroke-width="2.2">
          <path d="M19 16H5a3 3 0 0 0 0 6h14V1H5a3 3 0 0 0-3 3v15M16 16v6"/>
          <path d="M7 5v7l3-2 3 2V5z" fill="#ffbe7d" stroke="none"/>
        </g>
        <text x="268" y="18"><tspan fill="#f8f9ff" font-weight="bold">${repos}</tspan> repos</text>
      </g>
      <g transform="translate(0 229)">
      ${lights}
      </g>
    </g>
  </g>
</svg>\n`;
}

const stats = activity(await mergedPRs());
for (const mobile of [false, true]) {
  const output = new URL(mobile ? 'night-mobile.svg' : 'night.svg', assets);
  writeFileSync(output, render(stats, mobile));
}
console.log(`${stats.merges} merged PRs across ${stats.repos} external repositories`);
