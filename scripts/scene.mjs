// One shared timeline drives finger joints, wrists, keys, terminal and the robot.
// Each entry is [time in percent, hand, finger, struck key x, struck key y].
const strokes = [
  [7, 'L', 1, 565, 298], [13, 'R', 2, 903, 218], [19, 'L', 2, 623, 266],
  [25, 'R', 0, 955, 275], [33, 'R', 3, 1030, 206], [39, 'R', 1, 877, 239],
  [45, 'L', 0, 505, 316], [51, 'R', 1, 877, 239], [60, 'R', 3, 1030, 206],
];
const keys = (name, timeline) => `@keyframes ${name}{${timeline.join('')}}`;
const frames = (t, value) => `${t}%{${value}}`;
const motion = (name, events, fn) => keys(name, events.flatMap(([t]) => fn(t)));
const rest = 'transform:none';
const shade = '#170f27';
const skin = '#c4592f';
const gold = '#ffd17d';

export function timing() {
  const rules = [];
  for (const hand of ['L','R']) {
    const hits = strokes.filter(s => s[1] === hand);
    rules.push(motion('wrist'+hand, hits, t => [
      frames(t-3, rest), frames(t-1, 'transform:translate(7px,-24px)'),
      frames(t, 'transform:translate(-6px,6px)'), frames(t+2, rest)
    ]));
    for (let i=0; i<4; i++) {
      const taps = hits.filter(s => s[2] === i);
      if (!taps.length) continue;
      rules.push(motion('bend'+hand+i, taps, t => [
        frames(t-3, rest), frames(t-1, 'transform:rotate(16deg)'),
        frames(t, 'transform:rotate(-10deg)'), frames(t+2, rest)
      ]));
    }
  }
  for (const [t] of strokes) rules.push(keys('flash'+t, [
    frames(0,'opacity:0'),frames(t-1,'opacity:0'),frames(t,'opacity:1'),frames(t+4,'opacity:0')
  ]));
  const letters = strokes.slice(0,8);
  rules.push(keys('reveal', [
    frames(0,'transform:translateX(-150px)'),
    ...letters.map(([t],i) => frames(t,`transform:translateX(${(i-7)*18.75}px)`)),
    frames(91,'transform:translateX(-150px)')
  ]));
  return rules.join('\n    ');
}

const style = (name, origin='') =>
  `style="animation-name:${name};${origin ? 'transform-origin:'+origin : ''}"`;

// Four independently articulated fingers per hand. The fingertip arcs around
// its knuckle, contacting the key just as the wrist comes back down.
function finger(hand,i,x,y,size) {
  return `<g transform="translate(${x} ${y}) scale(${size})">
    <g class="tap" ${style('bend'+hand+i)}>
      <path d="M18 35H-33L-68 12H-88L-125 46H-153V36H-162V13L-106-40H-60L16-16Z" fill="${shade}"/>
      <path d="M18 26H-20L-64 1H-91L-124 33H-148V14L-102-32H-61L18-9Z" fill="#8b3626"/>
      <path d="M30 18H-12L-60-12H-99L-133 17H-146L-102-32H-61L21-10Z" fill="${skin}"/>
      <path d="M-146 13L-102-32H-61L-30-23H-65L-98-21Z" fill="${gold}"/>
      <path d="M-55-16H-34L-2 5H-17Z" fill="#f8863b"/>
    </g>
  </g>`;
}

function hand(side) {
  const left = side==='L';
  const digits = left ? [[648,278,1],[706,230,1],[756,200,.86],[816,198,.7]]
                      : [[1060,278,.94],[1030,211,1.06],[1061,180,.95],[1114,170,.8]];
  const palm = left ? 'M615 270L678 213L767 170L825 197L884 342L703 405L640 338Z'
                    : 'M969 223L1039 149L1114 148L1225 232L1102 340L991 313Z';
  return `<g class="tap" ${style('wrist'+side)}>
    <path d="${palm}" fill="${skin}" stroke="${shade}" stroke-width="20" stroke-linejoin="round"/>
    ${digits.map((p,i)=>finger(side,i,...p)).reverse().join('')}
    ${left ? `
    <path fill="${skin}" d="M635 274L661 268L714 223H756L800 197L827 208L879 331L696 387L644 313Z"/>
    <path fill="${gold}" d="M775 185L823 201L859 267L879 328L861 306L818 214Z"/>
    <path fill="#923523" d="M637 305L699 356L770 347L680 394Z"/>
    <path fill="#ff963e" d="M690 233H716L742 259L730 261ZM766 208L793 217L806 252Z"/>`
    : `
    <path fill="${skin}" d="M999 207L1054 178L1102 151L1138 174L1216 239L1100 324L1001 300L971 268L1027 261Z"/>
    <path fill="${gold}" d="M1096 142L1134 158L1207 223L1173 204L1125 170Z"/>
    <path fill="#923523" d="M992 278L1092 303L1172 260L1101 338L1002 308Z"/>
    <path fill="#fd9c43" d="M1045 185L1073 192L1095 215L1076 210ZM1101 168L1140 202L1129 197L1091 173Z"/>`}
  </g>`;
}

function keyboard() {
  // The local coordinate system follows the diagonal rows of the keyboard.
  return `<g transform="translate(1270 515) scale(.3333333)">
    <path fill="#231a30" d="M514 248L659 157H858L935 117H1152L1222 230L500 277Z"/>
    <path d="M454 244L1116 172L1204 278L571 372L505 345Z" fill="${shade}"/>
    <path d="M577 367L1160 288L1117 356L565 422L614 396Z" fill="#684239"/>
    <g transform="matrix(1 -.106 1 .79 406 243)">
      ${[0,1,2,3].map(row => `<use href="#keys" x="${row%2*10}" y="${row*40}"/>`).join('')}
    </g>
    ${strokes.map(([t,,,x,y])=>`<path class="glow" opacity="0" ${style('flash'+t)} fill="#8effdb" d="M${x-39} ${y+6}l73-8 29 23-73 8z"/>`).join('')}
    ${hand('R')}
    ${hand('L')}
    <path fill="#07182a" d="M650 460L666 384L712 342L801 323L889 323L933 349L951 393L859 393L720 454L671 506Z"/>
    <path fill="#10404b" d="M682 386L735 345L810 329H892L909 369L796 376L691 440Z"/>
    <path fill="#ffbf61" d="M817 327H898L926 354L906 354L886 336Z"/>
    <path fill="#08192b" d="M1091 328L1152 254L1211 228L1250 243L1176 375L1085 383Z"/>
    <path fill="#0c3743" d="M1116 313L1172 256L1225 242L1197 284L1112 362Z"/>
    <path fill="#ffbf61" d="M1175 248L1207 226H1241L1225 244L1194 241L1173 258Z"/>
    <path fill="#0c2833" d="M1079 421L1177 296L1242 212L1280 222L1174 396Z"/>
    <path fill="#ffbd62" d="M1079 421L1177 296L1242 212L1258 211L1168 329Z"/>
  </g>`;
}

export const definitions = `
  <g id="keys">
    <path id="key" fill="#ffdc92" stroke="#432638" stroke-width="8" paint-order="stroke" d="M0 0h58v26H0Z"/>
    ${Array.from({length:9},(_,i)=>`<use href="#key" x="${(i+1)*71}"/>`).join('')}
  </g>
  <clipPath id="typing"><rect class="typed" width="150" height="46"/></clipPath>
  <path id="heart" d="M-9-6H-3V-3H3V-6H9V-3H12V3H9V6H6V9H3V12H-3V9H-6V6H-9V3H-12V-3H-9Z"/>
  <clipPath id="helmet"><path d="M1217 229L1225 218L1253 209H1324L1339 223V279L1327 287H1225L1217 279Z"/></clipPath>`;

function terminal() {
  return `<g transform="translate(1227 346) skewY(-2) skewX(4)">
    <path fill="#082534" d="M2 5H182L194 22V158L181 170H6Z"/>
    <path fill="#6affc6" d="M7 27h6v6h6v6h6v6h-6v6h-6v6H7V51h6V45h6V39h-6v-6H7Z"/>
    <g transform="translate(32 20)" fill="#71ffcf">
      <g clip-path="url(#typing)"><text x="0" y="34" font-weight="bold" font-size="31" textLength="150" lengthAdjust="spacingAndGlyphs">git push</text></g>
    </g>
    <g fill="#69eabc"><path class="load" d="M17 85H170V95H17Z"/>
      <path class="done" d="M18 123H28V133H38V123H48V113H58V103H68V116H58V126H48V136H38V145H28V136H18Z"/>
      <path class="done" d="M81 118H148V127H81ZM81 136H127V144H81Z"/></g>
  </g>`;
}

function robot({today, mood}) {
  const sleepy = mood==='asleep', quiet = mood==='resting', hearts = mood==='hearts';
  const color = hearts ? '#ff8899' : sleepy ? '#b3b6ff' : '#77ffce';
  const message = sleepy ? 'zzz' : quiet ? 'idle' : today+' today';
  const chip = Math.max(156, 47 + message.length * 19);
  const eyes = hearts ? '<use href="#heart" x="1286" y="247"/><use href="#heart" x="1317" y="247"/>'
    : sleepy ? '<path d="M1276 251h18v5h-18zm32 0h18v5h-18Z"/>'
    : mood==='excited' ? '<path d="M1274 253v-10h6v-6h11v6h6v10h-6v-8h-11v8zm31 0v-10h6v-6h11v6h6v10h-6v-8h-11v8Z"/>'
    : '<rect x="1280" y="237" width="12" height="24" rx="4"/><rect x="1311" y="237" width="12" height="24" rx="4"/>';
  return `<g>
    <path fill="#161739" d="M1217 260h123v26h-14v3h-100v-4h-9Z"/>
    <path fill="#6b443d" d="M1267 259h46v30h-46Z"/>
    <path fill="#bb7148" d="M1269 272h41v5h-41zm0 10h41v4h-41Z"/>
    <g class="${sleepy || quiet ? 'breathe' : 'bounce'}">
      <g clip-path="url(#helmet)"><use href="#room"/></g>
      <rect x="1268" y="225" width="65" height="48" rx="11" fill="#081928"/>
      <g class="${sleepy ? '' : 'look'}" fill="${color}">${eyes}</g>
      ${!quiet && !sleepy ? '<path fill="#aaffda" d="M1295 260h4v3h6v-3h4v5h-4v2h-6v-2h-4Z"/>' : ''}
    </g>
    <circle cx="1252" cy="182" r="9" fill="${color}" class="twinkle"/>
    <g class="bubble" transform="translate(1362 153)">
      <path fill="#0b122a" stroke="#ffedc6" stroke-width="4" d="M9 0H${chip-9}v7h9v42h-9v7H27L5 77V56H0V8h9Z"/>
      <text x="${chip/2}" y="39" text-anchor="middle" font-size="31" font-weight="bold" fill="${color}">${message}</text>
    </g>
    ${today ? `<g class="cheer" opacity="0" fill="${color}"><use href="${hearts ? '#heart' : '#star'}" transform="translate(1221 191) scale(1.4)"/><use href="#star" transform="translate(1190 207) scale(1.7)"/></g>` : ''}
  </g>`;
}

export function scene(stats) {
  return `<use href="#room"/>${terminal()}${keyboard()}${robot(stats)}`;
}

export const styles = `
  @media (prefers-reduced-motion: no-preference) {
    .tap,.glow,.typed,.load,.done,.cheer,.bounce,.look,.breathe {
      animation-duration: 5.8s; animation-iteration-count:infinite; animation-timing-function: steps(3,end)
    }
    .glow {animation-timing-function:linear}
    .typed {animation-name:reveal;animation-timing-function:steps(1)}
    .load {animation-name:progress;transform-origin:17px 85px;animation-timing-function:steps(8)}
    .done {animation-name:success;animation-timing-function:steps(1)}
    .look {animation-name:glance;transform-origin:1300px 249px}
    .cheer {animation-name:float;animation-timing-function:linear}
    .bounce {animation-name:hop;transform-origin:1280px 292px}
    .breathe {animation-name:breathe}
  }
  @keyframes progress {0%,60%,100% {transform:scaleX(0)} 72%,91% {transform:scaleX(1)} 92% {transform:scaleX(0)}}
  @keyframes success {0%,72%,92%,100% {opacity:0} 73%,91% {opacity:1}}
  @keyframes glance {
    0%,34%,54%,72%,100% {transform:translate(0,0)}
    17%,31% {transform:translate(2px,4px)}
    52%,53% {transform:scaleY(.14)}
    77%,89% {transform:scale(1.13)}
  }
  @keyframes hop {
    0%,13%,36%,72%,93%,100% {transform:none}
    19%,30% {transform:rotate(4deg)}
    76%,86% {transform:translateY(-13px) rotate(-4deg)}
    81%,90% {transform:translateY(2px)}
  }
  @keyframes breathe {50%{transform:translateY(-4px)}}
  @keyframes float {
    0%,72% {opacity:0;transform:translateY(10px)}
    76%,85% {opacity:1}
    98%,100% {opacity:0;transform:translate(-12px,-76px)}
  }`;
