export function feeling(value) {
  if (value < 25) return 'Seed'
  if (value < 50) return 'Sprout'
  if (value < 75) return 'Bud'
  return 'Bloom'
}

export function effort(price, energy) {
  if (price <= 0) return price < 0 && energy < 100 ? 'Restores' : 'Full energy'
  const band = price <= 5 ? 'Light' : price <= 10 ? 'Moderate' : 'Heavy'
  return price > energy ? `${band} · Needs energy` : `${band} effort`
}
