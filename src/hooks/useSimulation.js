import { useState, useMemo, useCallback } from 'react'
import {
  EDGES, NODES, AGENT_GROUPS, THRESHOLDS, DEFAULT_SEGMENT_TYPES
} from '../constants/corridorData.js'
import { computeAgentFlows } from '../simulation/agentEngine.js'
import { computeCarbonMetrics } from '../simulation/carbonEngine.js'
import { analyzeConfiguration, findOptimalConfig } from '../simulation/optimizationEngine.js'

export function useSimulation() {
  // Mutable state
  const [segmentTypes, setSegmentTypes]     = useState({ ...DEFAULT_SEGMENT_TYPES })
  const [nodes, setNodes]                   = useState(NODES.map(n => ({ ...n })))
  const [agentGroups, setAgentGroups]       = useState(AGENT_GROUPS.map(g => ({ ...g })))
  const [thresholds, setThresholds]         = useState({ ...THRESHOLDS })

  // Toggle a segment type
  const toggleSegment = useCallback((edgeId) => {
    setSegmentTypes(prev => ({
      ...prev,
      [edgeId]: prev[edgeId] === 'elevated' ? 'ground' : 'elevated',
    }))
  }, [])

  // Update node parameter
  const updateNode = useCallback((nodeId, field, value) => {
    setNodes(prev => prev.map(n => n.id === nodeId ? { ...n, [field]: value } : n))
  }, [])

  // Update agent group parameter
  const updateAgentGroup = useCallback((groupId, field, value) => {
    setAgentGroups(prev => prev.map(g => g.id === groupId ? { ...g, [field]: value } : g))
  }, [])

  // Update threshold
  const updateThreshold = useCallback((field, value) => {
    setThresholds(prev => ({ ...prev, [field]: value }))
  }, [])

  // Apply recommended configuration
  const applyRecommendation = useCallback((recommendations) => {
    setSegmentTypes(prev => ({ ...prev, ...recommendations }))
  }, [])

  // Find and apply optimal config
  const applyOptimal = useCallback(() => {
    const optimal = findOptimalConfig(EDGES, nodes, agentGroups, thresholds)
    if (optimal) setSegmentTypes(optimal)
  }, [nodes, agentGroups, thresholds])

  // Reset to all ground
  const resetAll = useCallback(() => {
    setSegmentTypes({ ...DEFAULT_SEGMENT_TYPES })
    setNodes(NODES.map(n => ({ ...n })))
    setAgentGroups(AGENT_GROUPS.map(g => ({ ...g })))
    setThresholds({ ...THRESHOLDS })
  }, [])

  // Derived simulation results (recomputed on any state change)
  const flows  = useMemo(() =>
    computeAgentFlows(EDGES, nodes, agentGroups, segmentTypes, thresholds),
    [nodes, agentGroups, segmentTypes, thresholds]
  )

  const carbon = useMemo(() =>
    computeCarbonMetrics(EDGES, segmentTypes),
    [segmentTypes]
  )

  const analysis = useMemo(() =>
    analyzeConfiguration(EDGES, nodes, agentGroups, segmentTypes, thresholds),
    [nodes, agentGroups, segmentTypes, thresholds]
  )

  return {
    // State
    edges: EDGES,
    nodes,
    agentGroups,
    segmentTypes,
    thresholds,
    // Results
    flows,
    carbon,
    analysis,
    // Actions
    toggleSegment,
    updateNode,
    updateAgentGroup,
    updateThreshold,
    applyRecommendation,
    applyOptimal,
    resetAll,
  }
}
