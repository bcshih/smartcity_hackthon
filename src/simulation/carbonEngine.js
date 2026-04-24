import { CONSTANTS } from '../constants/corridorData.js'

/**
 * Compute all carbon metrics for the current segment configuration.
 */
export function computeCarbonMetrics(edges, segmentTypes) {
  let EC_total   = 0  // tCO2 — embodied carbon
  let CS_total   = 0  // tCO2/yr — solar carbon saving
  let Solar_total = 0 // kWh/yr
  let Sink_total  = 0 // tCO2/yr — carbon sink
  let elevatedLength = 0
  let groundLength   = 0

  const perSegment = edges.map(edge => {
    const isElevated = segmentTypes[edge.id] === 'elevated'
    const L = edge.length

    if (isElevated) {
      const ec   = L * CONSTANTS.EC_per_m
      const cs   = L * CONSTANTS.CS_per_m
      const sol  = L * CONSTANTS.Solar_per_m
      EC_total   += ec
      CS_total   += cs
      Solar_total += sol
      elevatedLength += L
      return { edgeId: edge.id, isElevated, EC: ec, CS: cs, Solar: sol, Sink: 0, length: L }
    } else {
      const sink = L * CONSTANTS.Sink_per_m
      Sink_total += sink
      groundLength += L
      return { edgeId: edge.id, isElevated, EC: 0, CS: 0, Solar: 0, Sink: sink, length: L }
    }
  })

  // Payback period: years to recoup embodied carbon via solar savings
  const paybackYears = CS_total > 0 ? EC_total / CS_total : Infinity

  // Net annual benefit: solar saving + carbon sink
  const annualBenefit = CS_total + Sink_total

  return {
    EC_total,
    CS_total,
    Solar_total,
    Sink_total,
    paybackYears,
    annualBenefit,
    elevatedLength,
    groundLength,
    perSegment,
  }
}
