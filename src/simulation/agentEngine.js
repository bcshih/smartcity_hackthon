// Pure simulation logic — no React imports

/**
 * Compute U_ground and U_elevated for one agent group at one node.
 */
export function computeUtility(node, group) {
  if (node.TC_ground === null) {
    return { U_ground: 1, U_elevated: 0, prefersGround: true }
  }
  const U_ground   = (node.POI * group.Wp) + node.TC_ground - (node.W * group.Wt)
  const U_elevated = node.TC_elevated - (node.Vc * (1 - group.Te))
  return { U_ground, U_elevated, prefersGround: U_ground > U_elevated }
}

/**
 * For each edge, for each agent group, compute flow split.
 * Returns array of per-edge results.
 */
export function computeAgentFlows(edges, nodes, agentGroups, segmentTypes, thresholds) {
  const nodeMap = Object.fromEntries(nodes.map(n => [n.id, n]))
  const totalAgents = agentGroups.reduce((s, g) => s + g.count, 0)

  return edges.map(edge => {
    const node    = nodeMap[edge.to]
    const segType = segmentTypes[edge.id]

    const groupResults = agentGroups.map(group => {
      const { U_ground, U_elevated, prefersGround } = computeUtility(node, group)
      return {
        groupId:              group.id,
        groupLabel:           group.label,
        color:                group.color,
        count:                group.count,
        U_ground,
        U_elevated,
        prefersGround,
        preferGroundCount:    prefersGround ? group.count : 0,
        preferElevatedCount:  prefersGround ? 0 : group.count,
      }
    })

    const preferGround   = groupResults.reduce((s, g) => s + g.preferGroundCount, 0)
    const preferElevated = groupResults.reduce((s, g) => s + g.preferElevatedCount, 0)
    const elevatedUsageRate = preferElevated / totalAgents

    return {
      edgeId: edge.id,
      label:  edge.label,
      segType,
      totalAgents,
      preferGround,
      preferElevated,
      elevatedUsageRate,
      groundUsageRate: preferGround / totalAgents,
      groupResults,
      elevatedUnderused: segType === 'elevated' && elevatedUsageRate < thresholds.minElevatedUsageRate,
    }
  })
}
