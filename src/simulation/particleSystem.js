// Particle system for canvas-based agent animation

export function createParticles(segmentRects, agentFlows, agentGroups) {
  const particles = []
  const PARTICLES_PER_SEGMENT = 18

  segmentRects.forEach((rect, segIdx) => {
    const flow = agentFlows[segIdx]
    if (!flow || !rect) return

    const totalAgents = flow.totalAgents
    for (let i = 0; i < PARTICLES_PER_SEGMENT; i++) {
      // Pick a group based on weighted probability
      const rand = Math.random() * totalAgents
      let cumulative = 0
      let group = agentGroups[0]
      for (const g of agentGroups) {
        cumulative += g.count
        if (rand < cumulative) { group = g; break }
      }

      // Determine if this particle prefers ground or elevated
      const groupFlow = flow.groupResults.find(gr => gr.groupId === group.id)
      const prefersGround = groupFlow ? groupFlow.prefersGround : true

      // Speed proportional to time anxiety (Wt)
      const speed = 0.4 + group.Wt * 0.8

      // Y offset: elevated particles go in upper lane, ground in lower lane
      const laneY = prefersGround
        ? rect.y + rect.h * 0.65 + (Math.random() - 0.5) * rect.h * 0.2
        : rect.y + rect.h * 0.35 + (Math.random() - 0.5) * rect.h * 0.2

      particles.push({
        segIdx,
        x: rect.x + Math.random() * rect.w,
        y: laneY,
        baseY: laneY,
        vx: speed * (0.8 + Math.random() * 0.4),
        vy: (Math.random() - 0.5) * 0.2,
        color: group.color,
        alpha: 0.6 + Math.random() * 0.4,
        size: 1.5 + Math.random(),
        prefersGround,
        rect,
      })
    }
  })

  return particles
}

export function updateParticles(particles) {
  particles.forEach(p => {
    p.x += p.vx
    p.y += p.vy * 0.5
    // Drift back to lane center
    p.y += (p.baseY - p.y) * 0.02

    // Wrap around within segment
    if (p.x > p.rect.x + p.rect.w + 4) {
      p.x = p.rect.x - 2
    }
  })
}

export function drawParticles(ctx, particles, segmentTypes, edges) {
  particles.forEach(p => {
    const segType = segmentTypes[edges[p.segIdx]?.id]
    // Only draw elevated-preferring particles brighter on elevated segments
    const isActive = segType === 'elevated' ? !p.prefersGround : p.prefersGround
    const alpha = isActive ? p.alpha : p.alpha * 0.3

    ctx.save()
    ctx.globalAlpha = alpha
    ctx.fillStyle = p.color
    ctx.shadowColor = p.color
    ctx.shadowBlur = isActive ? 4 : 1

    ctx.beginPath()
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  })
}
