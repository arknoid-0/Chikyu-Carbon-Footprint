/* ═══════════════════════════════════════════════════════
   CHIKYU — Game Logic
═══════════════════════════════════════════════════════ */

// ─── STATE ────────────────────────────────────────────
const SAVE_KEY = 'chikyu_v1';
let state = {
  exp: 0,
  mood: 50,
  purchased: [],
  equipped: [],
  completedTasks: {},   // { taskId: 'YYYY-MM-DD' }
  quizDone: false,
  quizAnswers: {},
  chatHistory: [],
  focusAreas: []        // categories to prioritize
};

function saveState() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}
function loadState() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (raw) {
    try { Object.assign(state, JSON.parse(raw)); } catch (e) {}
  }
}

// ─── DATA ─────────────────────────────────────────────
const QUIZ_QUESTIONS = [
  {
    id: 'transport',
    question: 'How do you usually get around? 🚗',
    options: [
      { icon: '🚗', label: 'Drive alone',         value: 1 },
      { icon: '🚌', label: 'Public transit',       value: 3 },
      { icon: '🚲', label: 'Bike or e-bike',       value: 4 },
      { icon: '🚶', label: 'Walk everywhere',      value: 4 },
    ]
  },
  {
    id: 'diet',
    question: 'What does your diet look like? 🥗',
    options: [
      { icon: '🥩', label: 'Meat every day',        value: 1 },
      { icon: '🍗', label: 'Meat a few times/week', value: 2 },
      { icon: '🥗', label: 'Rarely eat meat',       value: 3 },
      { icon: '🌱', label: 'Fully plant-based',     value: 4 },
    ]
  },
  {
    id: 'flying',
    question: 'How often do you fly per year? ✈️',
    options: [
      { icon: '✈️', label: 'Often (4+ times)',   value: 1 },
      { icon: '🛫', label: 'Sometimes (1–3)',    value: 2 },
      { icon: '🙅', label: 'Rarely',             value: 3 },
      { icon: '❌', label: 'Never',              value: 4 },
    ]
  },
  {
    id: 'energy',
    question: 'How do you power your home? ⚡',
    options: [
      { icon: '🔥', label: 'Gas or oil heating',   value: 1 },
      { icon: '⚡', label: 'Standard electricity', value: 2 },
      { icon: '🌿', label: 'Green energy plan',    value: 3 },
      { icon: '☀️', label: 'Solar / own renewable',value: 4 },
    ]
  },
  {
    id: 'shopping',
    question: 'What\'s your shopping style? 🛍️',
    options: [
      { icon: '🛒', label: 'Always buy new',          value: 1 },
      { icon: '♻️', label: 'Mix of new & used',       value: 2 },
      { icon: '👗', label: 'Mostly secondhand',        value: 3 },
      { icon: '🔧', label: 'Buy rarely, repair often', value: 4 },
    ]
  }
];

const ALL_TASKS = [
  // Transport
  { id: 't1', cat: 'transport', icon: '🚌', title: 'Ride public transit today',    desc: 'Skip the car for one journey',           exp: 25, mood: 6 },
  { id: 't2', cat: 'transport', icon: '🚲', title: 'Bike or walk to a destination', desc: 'Zero emissions, fresh air bonus!',       exp: 30, mood: 7 },
  { id: 't3', cat: 'transport', icon: '🗺️', title: 'Combine errands into one trip', desc: 'Plan smart, drive less',                 exp: 15, mood: 4 },
  { id: 't4', cat: 'transport', icon: '🚗', title: 'Try carpooling today',          desc: 'Share a ride, halve the emissions',      exp: 20, mood: 5 },
  // Food
  { id: 'f1', cat: 'food',      icon: '🌱', title: 'Eat a fully plant-based meal',  desc: 'One vegan meal = big impact',            exp: 20, mood: 5 },
  { id: 'f2', cat: 'food',      icon: '🍱', title: 'Cook from scratch today',        desc: 'Skip processed & packaged food',         exp: 15, mood: 4 },
  { id: 'f3', cat: 'food',      icon: '🥡', title: 'Use up leftovers',              desc: 'Food waste = wasted energy',             exp: 15, mood: 4 },
  { id: 'f4', cat: 'food',      icon: '🧺', title: 'Buy from a local market',       desc: 'Lower food miles, tastier food',         exp: 25, mood: 6 },
  { id: 'f5', cat: 'food',      icon: '🥬', title: 'Try a meatless day',            desc: 'One day without meat matters',           exp: 30, mood: 7 },
  // Energy
  { id: 'e1', cat: 'energy',    icon: '🔌', title: 'Unplug idle electronics',       desc: 'Phantom power is a silent drain',        exp: 10, mood: 3 },
  { id: 'e2', cat: 'energy',    icon: '🚿', title: 'Take a 5-minute shower',        desc: 'Save water AND the energy to heat it',   exp: 15, mood: 4 },
  { id: 'e3', cat: 'energy',    icon: '👕', title: 'Air-dry your laundry',          desc: 'No dryer = 5× less energy',             exp: 20, mood: 5 },
  { id: 'e4', cat: 'energy',    icon: '💡', title: 'Switch off lights when you leave', desc: 'A small habit, a meaningful change',  exp: 10, mood: 3 },
  { id: 'e5', cat: 'energy',    icon: '🌡️', title: 'Adjust thermostat by 2°',      desc: 'Can cut heating bills by 10%',          exp: 15, mood: 4 },
  // Shopping
  { id: 's1', cat: 'shopping',  icon: '🧵', title: 'Buy something secondhand',      desc: 'Thrift, swap, or borrow instead',       exp: 30, mood: 7 },
  { id: 's2', cat: 'shopping',  icon: '🪛', title: 'Repair instead of replace',     desc: 'Fix it and give it another life',       exp: 35, mood: 8 },
  { id: 's3', cat: 'shopping',  icon: '👜', title: 'Bring reusable bags',           desc: 'Refuse the plastic at checkout',        exp: 10, mood: 3 },
  { id: 's4', cat: 'shopping',  icon: '🚯', title: 'Refuse single-use plastic',     desc: 'Say no to straws, lids, cutlery',      exp: 20, mood: 5 },
];

const SHOP_ITEMS = [
  { id: 'sunglasses',  name: 'Sunglasses',    emoji: '🕶️',  cost: 80,  desc: 'Cool shades for a cool planet' },
  { id: 'tophat',      name: 'Top Hat',        emoji: '🎩',  cost: 120, desc: 'Fancy! Chikyu deserves it' },
  { id: 'flowercrown', name: 'Flower Crown',   emoji: '🌸',  cost: 100, desc: 'Blooming beautiful' },
  { id: 'scarf',       name: 'Rainbow Scarf',  emoji: '🌈',  cost: 90,  desc: 'Cosy and colourful' },
  { id: 'partyhat',    name: 'Party Hat',      emoji: '🎉',  cost: 60,  desc: 'Every day is a celebration!' },
  { id: 'halo',        name: 'Angel Halo',     emoji: '😇',  cost: 200, desc: 'For a truly angelic planet' },
];

const today = () => new Date().toISOString().split('T')[0];

// ─── CHIKYU SVG ───────────────────────────────────────
function getChikyuSVG(size = 200, equipped = []) {
  const s = size;
  const cx = s / 2, cy = s / 2 + (s * 0.025);
  const r  = s * 0.42;

  // mouth path depending on mood
  const moodScore = state.mood;
  let mouthPath;
  if (moodScore >= 65) {
    // big happy smile
    mouthPath = `M ${cx-18*s/200} ${cy+28*s/200} Q ${cx} ${cy+45*s/200} ${cx+18*s/200} ${cy+28*s/200}`;
  } else if (moodScore >= 35) {
    // gentle smile
    mouthPath = `M ${cx-14*s/200} ${cy+27*s/200} Q ${cx} ${cy+38*s/200} ${cx+14*s/200} ${cy+27*s/200}`;
  } else {
    // sad frown
    mouthPath = `M ${cx-14*s/200} ${cy+35*s/200} Q ${cx} ${cy+25*s/200} ${cx+14*s/200} ${cy+35*s/200}`;
  }

  // sparkle eyes when very happy
  const sparkle = moodScore >= 75;

  // teardrop when very sad
  const teardrop = moodScore < 25;

  const sc = (v) => v * s / 200;

  return `<svg viewBox="0 0 ${s} ${s+sc(20)}" xmlns="http://www.w3.org/2000/svg" style="overflow:visible">
  <!-- Shadow -->
  <ellipse cx="${cx}" cy="${s+sc(8)}" rx="${sc(55)}" ry="${sc(10)}" fill="rgba(0,0,0,0.07)"/>

  <!-- Body: ocean -->
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="#5BC8F5"/>

  <!-- Continent blobs -->
  <ellipse cx="${cx-sc(27)}" cy="${cy-sc(26)}" rx="${sc(24)}" ry="${sc(18)}" fill="#80D87A" transform="rotate(-20,${cx-sc(27)},${cy-sc(26)})"/>
  <ellipse cx="${cx+sc(26)}" cy="${cy-sc(18)}" rx="${sc(18)}" ry="${sc(14)}" fill="#80D87A" transform="rotate(15,${cx+sc(26)},${cy-sc(18)})"/>
  <ellipse cx="${cx-sc(10)}" cy="${cy+sc(25)}" rx="${sc(20)}" ry="${sc(14)}" fill="#80D87A" transform="rotate(-8,${cx-sc(10)},${cy+sc(25)})"/>
  <circle cx="${cx-sc(46)}" cy="${cy+sc(12)}" r="${sc(12)}" fill="#80D87A"/>
  <ellipse cx="${cx+sc(42)}" cy="${cy+sc(16)}" rx="${sc(13)}" ry="${sc(10)}" fill="#80D87A" transform="rotate(20,${cx+sc(42)},${cy+sc(16)})"/>

  <!-- Left arm -->
  <ellipse cx="${cx-sc(82)}" cy="${cy+sc(12)}" rx="${sc(20)}" ry="${sc(10)}" fill="#5BC8F5" transform="rotate(-30,${cx-sc(82)},${cy+sc(12)})"/>
  <ellipse cx="${cx-sc(82)}" cy="${cy+sc(4)}"  rx="${sc(10)}" ry="${sc(8)}"  fill="#80D87A" transform="rotate(-30,${cx-sc(82)},${cy+sc(4)})"/>

  <!-- Right arm -->
  <ellipse cx="${cx+sc(82)}" cy="${cy+sc(12)}" rx="${sc(20)}" ry="${sc(10)}" fill="#5BC8F5" transform="rotate(30,${cx+sc(82)},${cy+sc(12)})"/>
  <ellipse cx="${cx+sc(82)}" cy="${cy+sc(4)}"  rx="${sc(10)}" ry="${sc(8)}"  fill="#80D87A" transform="rotate(30,${cx+sc(82)},${cy+sc(4)})"/>

  <!-- Eye whites -->
  <circle cx="${cx-sc(22)}" cy="${cy-sc(4)}" r="${sc(18)}" fill="white"/>
  <circle cx="${cx+sc(22)}" cy="${cy-sc(4)}" r="${sc(18)}" fill="white"/>

  <!-- Iris (blue) -->
  <circle cx="${cx-sc(22)}" cy="${cy-sc(4)}" r="${sc(12)}" fill="#4A90D9"/>
  <circle cx="${cx+sc(22)}" cy="${cy-sc(4)}" r="${sc(12)}" fill="#4A90D9"/>

  <!-- Pupils -->
  <circle cx="${cx-sc(20)}" cy="${cy-sc(3)}" r="${sc(7)}" fill="#2C2C2C"/>
  <circle cx="${cx+sc(24)}" cy="${cy-sc(3)}" r="${sc(7)}" fill="#2C2C2C"/>

  <!-- Sparkle pupils (happy) -->
  ${sparkle ? `
  <path d="M ${cx-sc(20)} ${cy-sc(12)} L ${cx-sc(18)} ${cy-sc(8)} L ${cx-sc(14)} ${cy-sc(10)} L ${cx-sc(17)} ${cy-sc(6)} L ${cx-sc(14)} ${cy-sc(2)} L ${cx-sc(19)} ${cy-sc(4)} L ${cx-sc(20)} ${cy} L ${cx-sc(21)} ${cy-sc(4)} L ${cx-sc(26)} ${cy-sc(2)} L ${cx-sc(23)} ${cy-sc(6)} L ${cx-sc(26)} ${cy-sc(10)} L ${cx-sc(22)} ${cy-sc(8)} Z" fill="white" opacity="0.9"/>
  <path d="M ${cx+sc(24)} ${cy-sc(12)} L ${cx+sc(26)} ${cy-sc(8)} L ${cx+sc(30)} ${cy-sc(10)} L ${cx+sc(27)} ${cy-sc(6)} L ${cx+sc(30)} ${cy-sc(2)} L ${cx+sc(25)} ${cy-sc(4)} L ${cx+sc(24)} ${cy} L ${cx+sc(23)} ${cy-sc(4)} L ${cx+sc(18)} ${cy-sc(2)} L ${cx+sc(21)} ${cy-sc(6)} L ${cx+sc(18)} ${cy-sc(10)} L ${cx+sc(22)} ${cy-sc(8)} Z" fill="white" opacity="0.9"/>
  ` : `
  <!-- Eye shine -->
  <circle cx="${cx-sc(17)}" cy="${cy-sc(8)}" r="${sc(3.5)}" fill="white"/>
  <circle cx="${cx+sc(27)}" cy="${cy-sc(8)}" r="${sc(3.5)}" fill="white"/>
  <circle cx="${cx-sc(24)}" cy="${cy-sc(1)}" r="${sc(1.8)}" fill="white" opacity="0.7"/>
  <circle cx="${cx+sc(20)}" cy="${cy-sc(1)}" r="${sc(1.8)}" fill="white" opacity="0.7"/>
  `}

  <!-- Eyelashes (curved, top of eye) -->
  <path d="M ${cx-sc(40)} ${cy-sc(17)} Q ${cx-sc(22)} ${cy-sc(28)} ${cx-sc(4)} ${cy-sc(17)}" stroke="#3D3D3D" stroke-width="${sc(2.8)}" fill="none" stroke-linecap="round"/>
  <path d="M ${cx+sc(4)} ${cy-sc(17)} Q ${cx+sc(22)} ${cy-sc(28)} ${cx+sc(40)} ${cy-sc(17)}" stroke="#3D3D3D" stroke-width="${sc(2.8)}" fill="none" stroke-linecap="round"/>
  <!-- Small individual lashes -->
  <line x1="${cx-sc(36)}" y1="${cy-sc(19)}" x2="${cx-sc(39)}" y2="${cy-sc(27)}" stroke="#3D3D3D" stroke-width="${sc(1.5)}" stroke-linecap="round"/>
  <line x1="${cx-sc(26)}" y1="${cy-sc(25)}" x2="${cx-sc(27)}" y2="${cy-sc(33)}" stroke="#3D3D3D" stroke-width="${sc(1.5)}" stroke-linecap="round"/>
  <line x1="${cx-sc(8)}" y1="${cy-sc(19)}" x2="${cx-sc(7)}" y2="${cy-sc(27)}" stroke="#3D3D3D" stroke-width="${sc(1.5)}" stroke-linecap="round"/>
  <line x1="${cx+sc(8)}" y1="${cy-sc(19)}" x2="${cx+sc(7)}" y2="${cy-sc(27)}" stroke="#3D3D3D" stroke-width="${sc(1.5)}" stroke-linecap="round"/>
  <line x1="${cx+sc(26)}" y1="${cy-sc(25)}" x2="${cx+sc(27)}" y2="${cy-sc(33)}" stroke="#3D3D3D" stroke-width="${sc(1.5)}" stroke-linecap="round"/>
  <line x1="${cx+sc(36)}" y1="${cy-sc(19)}" x2="${cx+sc(39)}" y2="${cy-sc(27)}" stroke="#3D3D3D" stroke-width="${sc(1.5)}" stroke-linecap="round"/>

  <!-- Blink overlay (CSS animated) -->
  <rect class="eye-cover"   x="${cx-sc(40)}" y="${cy-sc(22)}" width="${sc(38)}" height="0" rx="${sc(10)}" fill="white"/>
  <rect class="eye-cover-r" x="${cx+sc(4)}"  y="${cy-sc(22)}" width="${sc(38)}" height="0" rx="${sc(10)}" fill="white"/>

  <!-- Teardrop (sad) -->
  ${teardrop ? `
  <ellipse cx="${cx-sc(28)}" cy="${cy+sc(20)}" rx="${sc(4)}" ry="${sc(6)}" fill="#87CEEB" opacity="0.8"/>
  <ellipse cx="${cx+sc(28)}" cy="${cy+sc(20)}" rx="${sc(4)}" ry="${sc(6)}" fill="#87CEEB" opacity="0.8"/>
  ` : ''}

  <!-- Nose (tiny dot) -->
  <circle cx="${cx}" cy="${cy+sc(12)}" r="${sc(3)}" fill="#FFB3C6" opacity="0.8"/>

  <!-- Blush -->
  <ellipse cx="${cx-sc(40)}" cy="${cy+sc(14)}" rx="${sc(13)}" ry="${sc(8)}" fill="#FFB3C6" opacity="0.5"/>
  <ellipse cx="${cx+sc(40)}" cy="${cy+sc(14)}" rx="${sc(13)}" ry="${sc(8)}" fill="#FFB3C6" opacity="0.5"/>

  <!-- Mouth -->
  <path d="${mouthPath}" stroke="#3D3D3D" stroke-width="${sc(3.5)}" fill="none" stroke-linecap="round"/>

  <!-- ══ ITEMS ══ -->

  <!-- Sunglasses -->
  <g id="item-sunglasses" style="display:${equipped.includes('sunglasses') ? 'block' : 'none'}">
    <rect x="${cx-sc(40)}" y="${cy-sc(14)}" width="${sc(32)}" height="${sc(18)}" rx="${sc(9)}" fill="#1A1A2E" opacity="0.88"/>
    <rect x="${cx+sc(8)}"  y="${cy-sc(14)}" width="${sc(32)}" height="${sc(18)}" rx="${sc(9)}" fill="#1A1A2E" opacity="0.88"/>
    <line x1="${cx-sc(8)}" y1="${cy-sc(5)}" x2="${cx+sc(8)}"  y2="${cy-sc(5)}" stroke="#1A1A2E" stroke-width="${sc(3)}"/>
    <line x1="${cx-sc(40)}" y1="${cy-sc(5)}" x2="${cx-sc(52)}" y2="${cy-sc(10)}" stroke="#1A1A2E" stroke-width="${sc(2.5)}"/>
    <line x1="${cx+sc(40)}" y1="${cy-sc(5)}" x2="${cx+sc(52)}" y2="${cy-sc(10)}" stroke="#1A1A2E" stroke-width="${sc(2.5)}"/>
    <!-- lens shine -->
    <ellipse cx="${cx-sc(32)}" cy="${cy-sc(10)}" rx="${sc(7)}" ry="${sc(4)}" fill="white" opacity="0.2" transform="rotate(-15,${cx-sc(32)},${cy-sc(10)})"/>
    <ellipse cx="${cx+sc(20)}" cy="${cy-sc(10)}" rx="${sc(7)}" ry="${sc(4)}" fill="white" opacity="0.2" transform="rotate(-15,${cx+sc(20)},${cy-sc(10)})"/>
  </g>

  <!-- Top Hat -->
  <g id="item-tophat" style="display:${equipped.includes('tophat') ? 'block' : 'none'}">
    <rect x="${cx-sc(30)}" y="${cy-sc(r+45)}" width="${sc(60)}" height="${sc(48)}" rx="${sc(4)}" fill="#2C2C3E"/>
    <rect x="${cx-sc(42)}" y="${cy-sc(r+1)}"  width="${sc(84)}" height="${sc(12)}" rx="${sc(5)}" fill="#2C2C3E"/>
    <rect x="${cx-sc(28)}" y="${cy-sc(r-1)}"  width="${sc(56)}" height="${sc(7)}"  rx="${sc(3)}" fill="#FF6B9D"/>
  </g>

  <!-- Flower Crown -->
  <g id="item-flowercrown" style="display:${equipped.includes('flowercrown') ? 'block' : 'none'}">
    <!-- green vine arc -->
    <path d="M ${cx-sc(r*0.85)} ${cy-sc(r*0.52)} Q ${cx} ${cy-sc(r*1.12)} ${cx+sc(r*0.85)} ${cy-sc(r*0.52)}" stroke="#7DD87A" stroke-width="${sc(4)}" fill="none"/>
    <!-- flowers -->
    <circle cx="${cx}" cy="${cy-sc(r*1.08)}" r="${sc(9)}" fill="#FFD6E0"/>
    <circle cx="${cx}" cy="${cy-sc(r*1.08)}" r="${sc(5)}" fill="#FFB3C6"/>
    <circle cx="${cx-sc(r*0.55)}" cy="${cy-sc(r*0.82)}" r="${sc(8)}" fill="#B5EAD7"/>
    <circle cx="${cx-sc(r*0.55)}" cy="${cy-sc(r*0.82)}" r="${sc(4)}" fill="#7DD87A"/>
    <circle cx="${cx+sc(r*0.55)}" cy="${cy-sc(r*0.82)}" r="${sc(8)}" fill="#FFDAC1"/>
    <circle cx="${cx+sc(r*0.55)}" cy="${cy-sc(r*0.82)}" r="${sc(4)}" fill="#FFA07A"/>
    <circle cx="${cx-sc(r*0.85)}" cy="${cy-sc(r*0.52)}" r="${sc(7)}" fill="#C7CEEA"/>
    <circle cx="${cx-sc(r*0.85)}" cy="${cy-sc(r*0.52)}" r="${sc(3.5)}" fill="#9B8EC4"/>
    <circle cx="${cx+sc(r*0.85)}" cy="${cy-sc(r*0.52)}" r="${sc(7)}" fill="#FFD6E0"/>
    <circle cx="${cx+sc(r*0.85)}" cy="${cy-sc(r*0.52)}" r="${sc(3.5)}" fill="#FFB3C6"/>
  </g>

  <!-- Rainbow Scarf -->
  <g id="item-scarf" style="display:${equipped.includes('scarf') ? 'block' : 'none'}">
    <path d="M ${cx-sc(r*0.9)} ${cy+sc(r*0.62)} Q ${cx} ${cy+sc(r*0.82)} ${cx+sc(r*0.9)} ${cy+sc(r*0.62)}" stroke="#FF6B6B" stroke-width="${sc(8)}" fill="none" stroke-linecap="round"/>
    <path d="M ${cx-sc(r*0.88)} ${cy+sc(r*0.70)} Q ${cx} ${cy+sc(r*0.90)} ${cx+sc(r*0.88)} ${cy+sc(r*0.70)}" stroke="#FFD93D" stroke-width="${sc(6)}" fill="none" stroke-linecap="round"/>
    <path d="M ${cx-sc(r*0.84)} ${cy+sc(r*0.77)} Q ${cx} ${cy+sc(r*0.96)} ${cx+sc(r*0.84)} ${cy+sc(r*0.77)}" stroke="#6BCB5A" stroke-width="${sc(5)}" fill="none" stroke-linecap="round"/>
    <!-- Tail -->
    <path d="M ${cx+sc(r*0.82)} ${cy+sc(r*0.64)} Q ${cx+sc(r*1.05)} ${cy+sc(r*0.90)} ${cx+sc(r*0.88)} ${cy+sc(r*1.15)}" stroke="#FF6B6B" stroke-width="${sc(9)}" fill="none" stroke-linecap="round"/>
    <path d="M ${cx+sc(r*0.82)} ${cy+sc(r*0.66)} Q ${cx+sc(r*1.03)} ${cy+sc(r*0.92)} ${cx+sc(r*0.86)} ${cy+sc(r*1.16)}" stroke="#FFD93D" stroke-width="${sc(6)}" fill="none" stroke-linecap="round"/>
  </g>

  <!-- Party Hat -->
  <g id="item-partyhat" style="display:${equipped.includes('partyhat') ? 'block' : 'none'}">
    <polygon points="${cx},${cy-sc(r+48)} ${cx-sc(34)},${cy-sc(r+2)} ${cx+sc(34)},${cy-sc(r+2)}" fill="#FF6B9D"/>
    <polygon points="${cx},${cy-sc(r+48)} ${cx-sc(34)},${cy-sc(r+2)} ${cx+sc(34)},${cy-sc(r+2)}" fill="url(#pstripes${size})" opacity="0.45"/>
    <circle cx="${cx}" cy="${cy-sc(r+48)}" r="${sc(5)}" fill="#FFD93D"/>
    <!-- pom pom lines -->
    <line x1="${cx}" y1="${cy-sc(r+48)}" x2="${cx-sc(6)}" y2="${cy-sc(r+58)}" stroke="#FFD93D" stroke-width="${sc(2)}"/>
    <line x1="${cx}" y1="${cy-sc(r+48)}" x2="${cx+sc(6)}" y2="${cy-sc(r+58)}" stroke="#FFD93D" stroke-width="${sc(2)}"/>
    <line x1="${cx}" y1="${cy-sc(r+48)}" x2="${cx}" y2="${cy-sc(r+60)}" stroke="#FFD93D" stroke-width="${sc(2)}"/>
    <circle cx="${cx-sc(6)}" cy="${cy-sc(r+58)}" r="${sc(4)}" fill="#FF6B6B"/>
    <circle cx="${cx+sc(6)}" cy="${cy-sc(r+58)}" r="${sc(4)}" fill="#B5EAD7"/>
    <circle cx="${cx}" cy="${cy-sc(r+60)}" r="${sc(4)}" fill="#FFB3C6"/>
    <rect x="${cx-sc(36)}" y="${cy-sc(r+4)}" width="${sc(72)}" height="${sc(8)}" rx="${sc(4)}" fill="#FFD93D"/>
    <defs>
      <pattern id="pstripes${size}" patternUnits="userSpaceOnUse" width="${sc(14)}" height="${sc(14)}" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="${sc(14)}" stroke="white" stroke-width="${sc(6)}"/>
      </pattern>
    </defs>
  </g>

  <!-- Angel Halo -->
  <g id="item-halo" style="display:${equipped.includes('halo') ? 'block' : 'none'}">
    <ellipse cx="${cx}" cy="${cy-sc(r+4)}" rx="${sc(38)}" ry="${sc(10)}" fill="none" stroke="#FFD700" stroke-width="${sc(7)}" opacity="0.92"/>
    <ellipse cx="${cx}" cy="${cy-sc(r+4)}" rx="${sc(38)}" ry="${sc(10)}" fill="none" stroke="#FFF8DC" stroke-width="${sc(3)}" opacity="0.6"/>
  </g>
</svg>`;
}

// ─── THEME ────────────────────────────────────────────
function applyTheme() {
  const hour = new Date().getHours();
  const body = document.body;
  body.classList.remove('theme-dawn', 'theme-morning', 'theme-afternoon', 'theme-sunset', 'theme-night');

  if (hour >= 5 && hour < 8)       body.classList.add('theme-dawn');
  else if (hour >= 8 && hour < 12) body.classList.add('theme-morning');
  else if (hour >= 12 && hour < 17) body.classList.add('theme-afternoon');
  else if (hour >= 17 && hour < 20) body.classList.add('theme-sunset');
  else                              body.classList.add('theme-night');

  renderStars(hour < 5 || hour >= 20);
}

function renderStars(visible) {
  const container = document.getElementById('bg-stars');
  if (!visible) { container.innerHTML = ''; return; }
  let html = '';
  for (let i = 0; i < 60; i++) {
    const x = Math.random() * 100;
    const y = Math.random() * 60;
    const s = 1.5 + Math.random() * 2.5;
    const delay = Math.random() * 4;
    html += `<div style="position:absolute;left:${x}%;top:${y}%;width:${s}px;height:${s}px;border-radius:50%;background:white;animation:twinkle ${2+Math.random()*2}s ease-in-out ${delay}s infinite;opacity:0.8"></div>`;
  }
  container.innerHTML = html;
}

// ─── SCREEN MANAGEMENT ────────────────────────────────
let currentScreen = 'quiz';

function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(`screen-${name}`).classList.add('active');

  const nav = document.getElementById('bottom-nav');
  if (name === 'quiz') {
    nav.classList.add('hidden');
  } else {
    nav.classList.remove('hidden');
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    const btn = document.getElementById(`nav-${name}`);
    if (btn) btn.classList.add('active');
  }

  currentScreen = name;
  if (name === 'main')  renderMain();
  if (name === 'shop')  renderShop();
  if (name === 'chat')  renderChatHeader();
}

// ─── QUIZ ─────────────────────────────────────────────
let quizStep = -1;  // -1 = intro screen
const quizAnswers = {};

function startQuiz() {
  document.getElementById('quiz-start-btn').style.display = 'none';
  quizStep = 0;
  renderQuizQuestion();
}

function renderQuizQuestion() {
  const dotsEl = document.getElementById('quiz-dots');
  const optsEl = document.getElementById('quiz-options');
  const textEl = document.getElementById('quiz-text');

  // dots
  dotsEl.innerHTML = QUIZ_QUESTIONS.map((_, i) => {
    let cls = 'dot';
    if (i < quizStep) cls += ' done';
    if (i === quizStep) cls += ' active';
    return `<div class="${cls}"></div>`;
  }).join('');

  const q = QUIZ_QUESTIONS[quizStep];
  textEl.innerHTML = q.question;

  optsEl.innerHTML = q.options.map(o => `
    <button class="option-btn" onclick="answerQuiz('${q.id}', ${o.value})">
      <span class="opt-icon">${o.icon}</span>
      <span class="opt-label">${o.label}</span>
    </button>
  `).join('');

  // update chikyu in quiz
  renderChikyuIn('quiz-chikyu', 160, []);
}

function answerQuiz(qId, value) {
  quizAnswers[qId] = value;

  // animate button out
  document.querySelectorAll('.option-btn').forEach(b => {
    b.style.transition = 'all 0.2s';
    b.style.opacity = '0';
    b.style.transform = 'translateX(-8px)';
  });

  setTimeout(() => {
    quizStep++;
    if (quizStep < QUIZ_QUESTIONS.length) {
      renderQuizQuestion();
    } else {
      finishQuiz(quizAnswers);
    }
  }, 220);
}

function finishQuiz(answers) {
  const total = Object.values(answers).reduce((a, b) => a + b, 0);
  const max = QUIZ_QUESTIONS.length * 4;
  const pct = total / max;

  // set initial mood
  state.mood = Math.round(20 + pct * 50);
  state.quizDone = true;
  state.quizAnswers = answers;

  // decide focus areas (questions with score <= 2 are weak areas)
  state.focusAreas = QUIZ_QUESTIONS
    .filter(q => (answers[q.id] || 1) <= 2)
    .map(q => q.id)
    .map(id => ({'transport':'transport','diet':'food','flying':'transport','energy':'energy','shopping':'shopping'}[id]));

  saveState();

  // show result message before transitioning
  document.getElementById('quiz-text').innerHTML = pct >= 0.75
    ? `Wow, you're already so eco-friendly! 🌟<br/>Let me show you some ways to keep it up!`
    : pct >= 0.45
    ? `Thanks for sharing! 🌍<br/>Together we can do even better!`
    : `I really need your help! 🥺<br/>Let's start with some easy steps!`;

  document.getElementById('quiz-options').innerHTML = '';
  document.getElementById('quiz-dots').innerHTML = '';

  // bounce Chikyu
  triggerAnimation('quiz-chikyu', 'bounce');

  setTimeout(() => {
    showScreen('main');
    showToast(`Welcome! You've earned your first tasks 🌱`);
  }, 1800);
}

// ─── RENDER HELPERS ───────────────────────────────────
function renderChikyuIn(containerId, size, equippedOverride) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const eq = equippedOverride !== undefined ? equippedOverride : state.equipped;
  container.innerHTML = getChikyuSVG(size, eq);
}

function triggerAnimation(containerId, anim) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.classList.remove('bounce', 'wiggle');
  void el.offsetWidth;
  el.classList.add(anim);
  setTimeout(() => el.classList.remove(anim), 600);
}

// ─── MAIN SCREEN ──────────────────────────────────────
function renderMain() {
  renderChikyuIn('main-chikyu', 90, state.equipped);
  updateBars();
  renderTasks();
}

function updateBars() {
  const moodFill = document.getElementById('mood-fill');
  const expFill  = document.getElementById('exp-fill');
  const moodVal  = document.getElementById('mood-val');
  const expVal   = document.getElementById('exp-val');
  const shopExp  = document.getElementById('shop-exp-val');

  if (moodFill) moodFill.style.width = `${state.mood}%`;
  if (expFill)  expFill.style.width  = `${Math.min((state.exp % 100), 100)}%`;
  if (moodVal)  moodVal.textContent  = state.mood;
  if (expVal)   expVal.textContent   = state.exp;
  if (shopExp)  shopExp.textContent  = state.exp;
}

function renderTasks() {
  const container = document.getElementById('tasks-list');
  if (!container) return;

  const todayStr = today();

  // sort: focusAreas first, then uncompleted first
  const sorted = [...ALL_TASKS].sort((a, b) => {
    const aFocus = state.focusAreas.includes(a.cat) ? 0 : 1;
    const bFocus = state.focusAreas.includes(b.cat) ? 0 : 1;
    const aDone  = state.completedTasks[a.id] === todayStr ? 1 : 0;
    const bDone  = state.completedTasks[b.id] === todayStr ? 1 : 0;
    return (aFocus - bFocus) || (aDone - bDone);
  });

  const subtitle = document.getElementById('tasks-subtitle');
  const done = sorted.filter(t => state.completedTasks[t.id] === todayStr).length;
  if (subtitle) {
    subtitle.textContent = done === 0
      ? 'Complete tasks to make Chikyu happier 🌱'
      : done === sorted.length
      ? `All done today! You're amazing! 🎉`
      : `${done}/${sorted.length} tasks done today — keep going!`;
  }

  container.innerHTML = sorted.map(task => {
    const isDone = state.completedTasks[task.id] === todayStr;
    return `
      <div class="task-card cat-${task.cat} ${isDone ? 'completed' : ''}" onclick="${isDone ? '' : `completeTask('${task.id}')`}">
        <span class="task-icon">${task.icon}</span>
        <div class="task-body">
          <div class="task-title">${task.title}</div>
          <div class="task-desc">${task.desc}</div>
        </div>
        <div class="task-reward">
          <span class="task-exp">+${task.exp}</span>
          <span class="task-exp-label">EXP</span>
        </div>
        <div class="task-check">${isDone ? '✓' : ''}</div>
      </div>`;
  }).join('');
}

function completeTask(taskId) {
  const task = ALL_TASKS.find(t => t.id === taskId);
  if (!task) return;
  if (state.completedTasks[taskId] === today()) return;

  state.completedTasks[taskId] = today();
  state.exp  = Math.max(0, state.exp + task.exp);
  state.mood = Math.min(100, state.mood + task.mood);

  saveState();
  renderMain();
  updateBars();
  renderChikyuIn('main-chikyu', 90, state.equipped);
  triggerAnimation('main-chikyu', 'bounce');
  showConfetti();
  showToast(`+${task.exp} EXP! ${task.icon} ${getMoodMessage()}`);
}

function getMoodMessage() {
  if (state.mood >= 75) return 'Chikyu is so happy! 🌟';
  if (state.mood >= 50) return 'Chikyu is smiling! 😊';
  if (state.mood >= 30) return 'Chikyu feels a bit better 🌱';
  return 'Keep going, Chikyu needs you! 💚';
}

// ─── SHOP ─────────────────────────────────────────────
let shopPreviewEquipped = null;

function renderShop() {
  document.getElementById('shop-exp-val').textContent = state.exp;
  renderShopPreview();

  const container = document.getElementById('shop-items');
  container.innerHTML = SHOP_ITEMS.map(item => {
    const owned    = state.purchased.includes(item.id);
    const equipped = state.equipped.includes(item.id);
    const canAfford = state.exp >= item.cost;

    let statusBadge = '';
    if (equipped)  statusBadge = `<span class="shop-item-badge badge-equipped">On!</span>`;
    else if (owned) statusBadge = `<span class="shop-item-badge badge-owned">Owned</span>`;

    let cls = 'shop-item';
    if (equipped)  cls += ' equipped';
    else if (owned) cls += ' owned';
    else if (!canAfford) cls += ' insufficient';

    let action;
    if (equipped)   action = `unequipItem('${item.id}')`;
    else if (owned) action = `equipItem('${item.id}')`;
    else            action = `buyItem('${item.id}')`;

    return `
      <div class="${cls}" onclick="${action}">
        ${statusBadge}
        <div class="shop-item-emoji">${item.emoji}</div>
        <div class="shop-item-name">${item.name}</div>
        <div class="shop-item-cost">
          ${owned ? (equipped ? '✓ Equipped' : 'Tap to equip') : `⚡ ${item.cost} EXP`}
        </div>
      </div>`;
  }).join('');
}

function renderShopPreview() {
  const eq = shopPreviewEquipped !== null ? shopPreviewEquipped : state.equipped;
  renderChikyuIn('shop-chikyu', 140, eq);
}

function previewItem(itemId) {
  const owned = state.purchased.includes(itemId);
  if (owned) return;
  shopPreviewEquipped = state.equipped.includes(itemId) ? [] : [itemId];
  renderShopPreview();
}

function buyItem(itemId) {
  const item = SHOP_ITEMS.find(i => i.id === itemId);
  if (!item || state.purchased.includes(itemId)) return;
  if (state.exp < item.cost) {
    showToast(`Need ${item.cost - state.exp} more EXP! Keep completing tasks 💪`);
    return;
  }
  state.exp -= item.cost;
  state.purchased.push(itemId);
  state.equipped.push(itemId);
  shopPreviewEquipped = null;
  saveState();
  renderShop();
  updateBars();
  showToast(`${item.emoji} ${item.name} unlocked! Chikyu loves it!`);
  showConfetti();
}

function equipItem(itemId) {
  if (!state.purchased.includes(itemId)) return;
  if (!state.equipped.includes(itemId)) {
    state.equipped.push(itemId);
  }
  shopPreviewEquipped = null;
  saveState();
  renderShop();
  renderChikyuIn('main-chikyu', 90, state.equipped);
}

function unequipItem(itemId) {
  state.equipped = state.equipped.filter(id => id !== itemId);
  shopPreviewEquipped = null;
  saveState();
  renderShop();
  renderChikyuIn('main-chikyu', 90, state.equipped);
}

// ─── CHAT ─────────────────────────────────────────────
function renderChatHeader() {
  renderChikyuIn('chat-chikyu', 80, state.equipped);
  if (document.getElementById('chat-messages').children.length === 0) {
    addChatMessage("Hi there! I'm Chikyu 🌍 I'm so happy you're here to help the planet! How are you feeling today?", false);
  }
}

async function sendChat() {
  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (!text) return;

  input.value = '';
  addChatMessage(text, true);
  state.chatHistory.push({ role: 'user', content: text });

  // show typing indicator
  const typingEl = document.createElement('div');
  typingEl.className = 'chat-msg chikyu-msg';
  typingEl.id = 'chat-typing';
  typingEl.innerHTML = `
    <div class="chat-avatar">${getChikyuSVG(32, state.equipped)}</div>
    <div class="chat-bubble">
      <div class="chat-typing"><span></span><span></span><span></span></div>
    </div>`;
  document.getElementById('chat-messages').appendChild(typingEl);
  scrollChat();

  try {
    const resp = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: text,
        mood: state.mood,
        exp: state.exp,
        history: state.chatHistory.slice(-10)
      })
    });
    const data = await resp.json();
    document.getElementById('chat-typing')?.remove();

    if (data.response) {
      addChatMessage(data.response, false);
      state.chatHistory.push({ role: 'assistant', content: data.response });
      if (state.chatHistory.length > 20) state.chatHistory = state.chatHistory.slice(-20);
      saveState();
    } else {
      addChatMessage("Hmm, I got a little lost in the atmosphere... Try again? 🌍", false);
    }
  } catch (err) {
    document.getElementById('chat-typing')?.remove();
    addChatMessage("Oh no, I couldn't reach you! Check your connection 🌊", false);
  }
}

function addChatMessage(text, isUser) {
  const messages = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = `chat-msg ${isUser ? 'user-msg' : 'chikyu-msg'}`;

  if (isUser) {
    div.innerHTML = `<div class="chat-bubble">${escHtml(text)}</div>`;
  } else {
    div.innerHTML = `
      <div class="chat-avatar">${getChikyuSVG(32, state.equipped)}</div>
      <div class="chat-bubble">${escHtml(text)}</div>`;
  }

  messages.appendChild(div);
  scrollChat();
}

function scrollChat() {
  const m = document.getElementById('chat-messages');
  if (m) m.scrollTop = m.scrollHeight;
}

function escHtml(str) {
  return str
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/\n/g,'<br/>');
}

// ─── TOAST ────────────────────────────────────────────
let toastTimer;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
}

// ─── CONFETTI ─────────────────────────────────────────
function showConfetti() {
  const container = document.getElementById('confetti-container');
  const colors = ['#B5EAD7','#FFD6E0','#C7CEEA','#FFDAC1','#FFE066','#87CEEB','#FFB3C6'];
  for (let i = 0; i < 40; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left        = `${Math.random() * 100}%`;
    piece.style.background  = colors[Math.floor(Math.random() * colors.length)];
    piece.style.width        = `${6 + Math.random() * 8}px`;
    piece.style.height       = `${6 + Math.random() * 8}px`;
    piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    piece.style.animationDuration  = `${1.2 + Math.random() * 1.5}s`;
    piece.style.animationDelay     = `${Math.random() * 0.4}s`;
    container.appendChild(piece);
    piece.addEventListener('animationend', () => piece.remove());
  }
}

// ─── KEYBOARD ─────────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && currentScreen === 'chat') sendChat();
});

// ─── INIT ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  applyTheme();
  // refresh theme every 5 minutes
  setInterval(applyTheme, 5 * 60 * 1000);

  if (state.quizDone) {
    showScreen('main');
  } else {
    // Show intro Chikyu
    renderChikyuIn('quiz-chikyu', 160, []);
    document.getElementById('quiz-dots').innerHTML = '';
    document.getElementById('quiz-options').innerHTML = '';
    document.getElementById('quiz-start-btn').style.display = 'block';
  }
});
