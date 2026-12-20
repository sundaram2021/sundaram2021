// Run with Node 22+ from anywhere. Set GH_TOKEN to read public GitHub activity.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

import { activity } from './activity.mjs';
import { definitions, timing, styles, scene } from './scene.mjs';

const assets = new URL('../assets/', import.meta.url);
const artwork = readFileSync(new URL('delhi.webp', assets), 'base64');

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
export function render(stats, mobile) {
  const { merges, repos, weekly, streak, today, mood } = stats;
  const [width, height] = mobile ? [544, 717] : [1086, 362];
  const description = `${merges} public pull requests merged across ${repos} other repositories. ${weekly} contributions in the last 7 days, including ${today} today. Streak: ${streak} days. Robot: ${mood}`;
  return `<svg id="still" xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
  <title id="title">Hi, I'm Sundaram. Software engineer.</title>
  <desc id="desc">A night of coding in Delhi. ${description}.</desc>
  <defs>
    <clipPath id="frame"><rect width="${width}" height="${height}" rx="18"/></clipPath>
    <linearGradient id="fade" x2="0" y2="1">
      <stop stop-color="#090c27"/><stop offset="1" stop-color="#090c27" stop-opacity="0"/>
    </linearGradient>
    <image id="room" width="2172" height="724" href="data:image/webp;base64,${artwork}"/>
    ${definitions}
    ${sparkle}
    ${name}
  </defs>
  <style>
    text {font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace}
    @media (prefers-reduced-motion: no-preference) {
      .twinkle {animation: twinkle 3.6s ease-in-out infinite alternate}
      .late {animation-delay: -2.4s}
      .meteor {animation: pass 12s linear infinite}
    }
    ${styles}
    ${timing()}
    #still:target * {animation: none !important}
    @keyframes twinkle {from {opacity: .18} to {opacity: 1}}
    @keyframes pass {
      0%, 72% {opacity: 0; transform: translate(74px,-24px)}
      73% {opacity: .9}
      80%, 100% {opacity: 0; transform: translate(-98px,36px)}
    }
  </style>
  <g clip-path="url(#frame)">
    <rect width="100%" height="100%" fill="#090c27"/>
    <g transform="translate(${mobile ? '-542 355' : '0 0'})">
      <g transform="scale(.5)">${scene(stats)}</g>
      <use href="#star" x="723" y="43" fill="#fffbd2" class="twinkle"/>
      <use href="#star" x="976" y="18" fill="#ffeba2" class="twinkle late"/>
      <path class="meteor" opacity="0" fill="#ffedc9" d="M751 46h3v3h-3zM754 46h5v1h-5zM759 44h6v1h-6zM765 42h5v1h-5z"/>
    </g>
    ${mobile ? '<rect y="355" width="544" height="50" fill="url(#fade)"/>' : ''}
    <g transform="${mobile ? 'translate(54 24) scale(1.13)' : 'translate(50 36)'}">
      <use href="#star" x="295" y="9" fill="#feba72" class="twinkle late"/>
      <use href="#star" x="346" y="25" fill="#98b4db" class="twinkle"/>
      <path d="M2 2h5v5h5v5h5v4h-5v5H7v5H2v-5h5v-5h5v-4H7V7H2z" fill="#67f5c3"/>
      <text x="32" y="23" font-size="26" fill="#74f0ca" font-weight="bold">hi, i'm</text>
      <use href="#wordmark" transform="translate(0 47) scale(6.5)"/>
      <text x="0" y="148" font-size="26" fill="#dae2ff" textLength="270" lengthAdjust="spacingAndGlyphs">Software engineer</text>
      <g font-size="21" fill="#c9d5ed">
        <g transform="translate(0 178)">
          <path fill="#6ff1c0" d="M0 6h4V2h3v4h10V2h3v4h4v19H0ZM3 12v10h18V12Z" fill-rule="evenodd"/>
          <path fill="#6ff1c0" d="M6 15h4v4H6zm8 0h4v4h-4Z"/>
          <text x="39" y="22"><tspan fill="#7bf8ca" font-weight="bold">${weekly}</tspan> ${weekly === 1 ? "contribution" : "contributions"} in 7 days</text>
        </g>
        <g transform="translate(0 222)">
          <path fill="#ff845b" d="M9 0h5v4h4v7h3V8h2v12h-3v4h-4v2H7v-2H3v-4H1v-8h4V8h4Z"/>
          <path fill="#ffe29a" d="M10 12h3v4h3v4h2v4h-3v2H9v-2H6v-5h4Z"/>
          <text x="39" y="22"><tspan fill="#ffbf7d" font-weight="bold">${streak}-day</tspan> streak</text>
        </g>
        <g transform="translate(0 268)">
          <g fill="none" stroke="#b6a0ff" stroke-width="2.8">
            <circle cx="5" cy="3" r="3.2"/><circle cx="5" cy="20" r="3.2"/><circle cx="20" cy="14" r="3.2"/>
            <path d="M5 6v11M5 6q2 8 12 8"/>
          </g>
          <text x="39" y="19"><tspan fill="#c2aeff" font-weight="bold">${merges}</tspan> merged PRs in <tspan font-weight="bold" fill="#c2aeff">${repos}</tspan> repos</text>
        </g>
      </g>
    </g>
  </g>
</svg>\n`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const stats = await activity();
  for (const mobile of [false, true]) {
    const output = new URL(mobile ? 'night-mobile.svg' : 'night.svg', assets);
    writeFileSync(output, render(stats, mobile).replace(/ +$/gm, ""));
  }
  console.log(stats);
}
