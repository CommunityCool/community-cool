import type { PhotoScene } from '../data/photos'

// Drawn "photos" shot wide: people are small shapes with no faces.
function people(n: number, y: number, seed: number, spread = 280, scale = 1) {
  let out = ''
  for (let i = 0; i < n; i++) {
    const x = 20 + ((i * 53 + seed * 37) % spread)
    const yy = y + ((i * 17 + seed * 11) % 14)
    const c = ['#2b2b45', '#3a2f55', '#1f3346', '#452b3a'][(i + seed) % 4]
    out += `<g transform="translate(${x} ${yy}) scale(${scale})"><circle cy="-15" r="4.5" fill="${c}"/><rect x="-5" y="-10" width="10" height="16" rx="4" fill="${c}"/></g>`
  }
  return out
}

function scene(s: PhotoScene, v: number) {
  switch (s) {
    case 'gym':
      return `<rect width="320" height="240" fill="#d9c7a6"/><rect width="320" height="110" fill="#8a7a9a"/>
        ${[0, 1, 2, 3].map((i) => `<rect x="0" y="${40 + i * 16}" width="110" height="10" fill="#5d5470"/>`).join('')}
        <rect x="200" y="30" width="60" height="40" fill="#fff" stroke="#333" stroke-width="2"/><rect x="220" y="68" width="20" height="4" fill="#ff7a1a"/>
        <polygon points="0,110 320,110 320,240 0,240" fill="#e2b87a"/><path d="M160 110 L130 240 M0 170 H320" stroke="#fff" stroke-width="2" opacity=".7"/>
        <ellipse cx="150" cy="190" rx="40" ry="10" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/>
        ${people(7 + v, 150, v, 280, 1.1)}${people(5, 66, v + 3, 90, 0.7)}`
    case 'library-room':
      return `<rect width="320" height="240" fill="#e9e1d4"/>
        ${[0, 1, 2].map((r) => Array.from({ length: 22 }, (_, i) => `<rect x="${10 + i * 14}" y="${20 + r * 36}" width="10" height="30" fill="${['#ff6b5e', '#3dd6ff', '#ffd23d', '#8b5cff', '#2ee6c5', '#ff3d8b'][(i + r + v) % 6]}"/>`).join('')).join('')}
        <rect y="128" width="320" height="112" fill="#c9b79a"/>
        <polygon points="40,170 140,170 150,200 30,200" fill="#8a6a4a"/><polygon points="180,160 280,160 292,192 170,192" fill="#8a6a4a"/>
        ${people(4 + v, 170, v, 120, 0.9)}${people(4, 160, v + 2, 110, 0.9).replace(/translate\((\d+)/g, (_m, x) => `translate(${+x + 160}`)}`
    case 'park':
      return `<rect width="320" height="240" fill="${['#9fd8ff', '#ffd9a8', '#bfe6ff'][v]}"/><circle cx="270" cy="44" r="20" fill="#fff6c2"/>
        <path d="M0 140 Q80 110 160 130 T320 120 V240 H0Z" fill="#6cc46a"/><path d="M0 170 Q120 150 320 175 V240 H0Z" fill="#4fa84f"/>
        <path d="M120 240 C150 200 190 180 230 140" stroke="#e8d9b0" stroke-width="18" fill="none"/>
        ${[30, 70, 260, 295].map((x, i) => `<path d="M${x} ${135 + i * 3} l14 -40 14 40z" fill="#2f7a3a"/>`).join('')}
        ${people(8 + v, 175, v, 280, 0.9)}`
    case 'museum-room':
      return `<rect width="320" height="240" fill="#ffe3d6"/><rect x="20" y="30" width="80" height="60" fill="#ff6b5e"/><rect x="120" y="40" width="60" height="50" fill="#3dd6ff"/><circle cx="240" cy="60" r="30" fill="#ffd23d"/>
        <rect y="140" width="320" height="100" fill="#f2c6b4"/>
        <rect x="40" y="160" width="40" height="40" fill="#8b5cff"/><rect x="84" y="160" width="40" height="40" fill="#2ee6c5"/><rect x="62" y="120" width="40" height="40" fill="#ff3d8b"/>
        ${people(6 + v, 190, v, 260, 1)}`
    case 'street':
      return `<rect width="320" height="240" fill="#b9dcff"/>
        ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${i * 54}" y="${40 + (i % 3) * 14}" width="50" height="120" fill="${['#c98b6b', '#a86a5a', '#d9b48a'][i % 3]}"/><rect x="${i * 54 + 10}" y="${70 + (i % 3) * 14}" width="12" height="16" fill="#fff8"/><rect x="${i * 54 + 30}" y="${70 + (i % 3) * 14}" width="12" height="16" fill="#fff8"/>`).join('')}
        <rect y="160" width="320" height="80" fill="#6b6b78"/><rect y="200" width="320" height="6" fill="#fff8"/>
        <rect x="${110 + v * 20}" y="160" width="90" height="34" rx="8" fill="#ff3d8b"/><circle cx="${130 + v * 20}" cy="196" r="7" fill="#222"/><circle cx="${180 + v * 20}" cy="196" r="7" fill="#222"/>
        ${people(14, 228, v, 300, 0.9)}${people(10, 152, v + 1, 300, 0.7)}`
    case 'classroom':
      return `<rect width="320" height="240" fill="#e6eef5"/><rect x="60" y="24" width="200" height="80" fill="#fff" stroke="#9aa" stroke-width="4"/>
        <path d="M80 50 h80 M80 66 h120 M80 82 h60" stroke="#3dd6ff" stroke-width="4"/>
        <rect y="130" width="320" height="110" fill="#cfd8e2"/>
        <rect x="30" y="170" width="110" height="14" fill="#8a9aaa"/><rect x="180" y="170" width="110" height="14" fill="#8a9aaa"/>
        ${people(4 + v, 168, v, 110, 0.95)}${people(4, 168, v + 2, 100, 0.95).replace(/translate\((\d+)/g, (_m, x) => `translate(${+x + 170}`)}`
  }
}

export function PhotoArt({ s, v }: { s: PhotoScene; v: number }) {
  return (
    <svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: scene(s, v) }} />
  )
}
