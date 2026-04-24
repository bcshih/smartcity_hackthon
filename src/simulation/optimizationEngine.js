import { computeAgentFlows } from './agentEngine.js'
import { computeCarbonMetrics } from './carbonEngine.js'

/**
 * Analyze current config and return optimization recommendations.
 */
export function analyzeConfiguration(edges, nodes, agentGroups, segmentTypes, thresholds) {
  const flows  = computeAgentFlows(edges, nodes, agentGroups, segmentTypes, thresholds)
  const carbon = computeCarbonMetrics(edges, segmentTypes)

  const issues = []
  const recommendations = {}

  // Check each elevated segment for underuse
  flows.forEach(flow => {
    if (flow.segType === 'elevated' && flow.elevatedUsageRate < thresholds.minElevatedUsageRate) {
      issues.push({
        type: 'underuse',
        edgeId: flow.edgeId,
        label: flow.label,
        usageRate: flow.elevatedUsageRate,
        message: `高架使用率僅 ${(flow.elevatedUsageRate * 100).toFixed(1)}% (閾值 ${(thresholds.minElevatedUsageRate * 100).toFixed(0)}%)`,
      })
      recommendations[flow.edgeId] = 'ground'
    } else {
      recommendations[flow.edgeId] = segmentTypes[flow.edgeId]
    }
  })

  // Check payback period
  if (carbon.paybackYears > thresholds.maxCarbonPaybackYears && carbon.paybackYears !== Infinity) {
    issues.push({
      type: 'payback',
      edgeId: null,
      message: `碳回收年限 ${carbon.paybackYears.toFixed(1)} 年超過閾值 ${thresholds.maxCarbonPaybackYears} 年`,
    })
  }

  // Score: 0-100 composite
  const usageScore = flows
    .filter(f => f.segType === 'elevated')
    .reduce((acc, f) => acc + Math.min(f.elevatedUsageRate / thresholds.minElevatedUsageRate, 1), 0)
  const paybackScore = carbon.paybackYears === Infinity ? 100 :
    Math.max(0, 100 - (carbon.paybackYears / thresholds.maxCarbonPaybackYears) * 50)
  const overallScore = Math.round((usageScore + paybackScore / 100) * 50)

  return { issues, recommendations, overallScore, flows, carbon }
}

/**
 * Find the optimal segment configuration using greedy search.
 * Tests all 2^8 = 256 combinations (brute force for small n).
 */
export function findOptimalConfig(edges, nodes, agentGroups, thresholds) {
  const n = edges.length
  let bestScore = -Infinity
  let bestConfig = null

  for (let mask = 0; mask < (1 << n); mask++) {
    const config = {}
    edges.forEach((e, i) => {
      config[e.id] = (mask >> i) & 1 ? 'elevated' : 'ground'
    })

    const flows  = computeAgentFlows(edges, nodes, agentGroups, config, thresholds)
    const carbon = computeCarbonMetrics(edges, config)

    // Score: maximize usage compliance + minimize payback
    let score = 0
    flows.forEach(f => {
      if (f.segType === 'elevated') {
        score += f.elevatedUsageRate >= thresholds.minElevatedUsageRate ? 20 : -10
      }
    })
    if (carbon.paybackYears <= thresholds.maxCarbonPaybackYears) score += 30
    score += carbon.Sink_total * 100  // bonus for carbon sinks

    if (score > bestScore) {
      bestScore = score
      bestConfig = config
    }
  }

  return bestConfig
}
