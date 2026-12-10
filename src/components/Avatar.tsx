// Preset avatars only. Kids never upload photos of themselves.
// Gradient tiles with the teen's first initial (like many apps' default avatars).
const designs = [
  ['#ff5f6d', '#ffc371'], ['#7f5af0', '#2cb1bc'], ['#11998e', '#38ef7d'], ['#232526', '#5a5f66'],
  ['#ee0979', '#ff6a00'], ['#4568dc', '#b06ab3'], ['#f7971e', '#ffd200'], ['#00c6ff', '#0072ff'],
]
export const avatarCount = designs.length

export function Avatar({ n, size = 64, initial = 'J' }: { n: number; size?: number; initial?: string }) {
  const [a, b] = designs[n % designs.length]
  return (
    <span className="avatar" aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.44, background: `linear-gradient(135deg, ${a}, ${b})` }}>
      {initial}
    </span>
  )
}
