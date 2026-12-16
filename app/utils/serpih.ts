/** Scattered but fixed values for the n-th small piece (confetti, leaf, bubble), so the static HTML and the browser agree. */
export const serpih = (n: number) => ({
  '--x': `${(n * 37 + 11) % 100}%`,
  '--lama': `${7 + (n * 29) % 70 / 10}s`,
  '--tunda': `${-((n * 53) % 130) / 10}s`,
  '--putar': `${(n * 137) % 360}deg`,
  '--besar': `${0.6 + (n * 17) % 9 / 10}`,
})
