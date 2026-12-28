export const limits = [400, 600, 400, 600, 400]

export function distribute(online: boolean[], requests: number, leastLoad: boolean) {
  const assigned = online.map(() => 0)
  const active = online.map((_, i) => i).filter(i => online[i])
  for (let n = 0; active.length && n < requests; n++) {
    const index = leastLoad
      ? active.reduce((a, b) => (assigned[b] + 1) / limits[b] < (assigned[a] + 1) / limits[a] ? b : a)
      : active[n % active.length]
    assigned[index]++
  }
  const racks = assigned.map((count, i) => {
    const served = Math.min(count, limits[i])
    const ratio = served / limits[i]
    return {
      online: online[i], served, errors: count - served,
      usage: Math.round(ratio * 100), temperature: Math.round(24 + 46 * ratio),
    }
  })
  const total = racks.reduce((sum, rack) => sum + rack.served, 0)
  return { racks, total, errors: requests - total }
}
