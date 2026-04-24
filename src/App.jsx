import { useSimulation } from './hooks/useSimulation.js'
import CorridorMap from './components/CorridorMap/CorridorMap.jsx'
import ControlPanel from './components/ControlPanel/ControlPanel.jsx'
import AgentPanel from './components/AgentPanel/AgentPanel.jsx'
import CarbonPanel from './components/CarbonPanel/CarbonPanel.jsx'
import OptimizationPanel from './components/OptimizationPanel/OptimizationPanel.jsx'

export default function App() {
  const sim = useSimulation()

  const elevatedCount = Object.values(sim.segmentTypes).filter(t => t === 'elevated').length
  const groundCount   = Object.values(sim.segmentTypes).filter(t => t === 'ground').length
  const totalIssues   = sim.analysis.issues.length

  return (
    <div className="scanlines" style={{
      width: '100vw', height: '100vh',
      display: 'grid',
      gridTemplateRows: '42px 1fr 1fr',
      gridTemplateColumns: '220px 1fr 200px',
      gap: '1px',
      background: '#0A0F1A',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background grid pattern */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 0,
        backgroundImage: `
          linear-gradient(rgba(56,189,248,0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(56,189,248,0.03) 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px',
        pointerEvents: 'none',
      }} />

      {/* HEADER — spans all columns */}
      <header style={{
        gridColumn: '1 / -1',
        gridRow: '1',
        background: '#0D1525',
        borderBottom: '1px solid #1E293B',
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        gap: 16,
        position: 'relative',
        zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span style={{
            fontFamily: 'Syne, sans-serif',
            fontWeight: 800,
            fontSize: 15,
            color: '#38BDF8',
            letterSpacing: '0.1em',
          }}>
            臺南綠園道
          </span>
          <span style={{
            fontFamily: 'Space Mono, monospace',
            fontSize: 9,
            color: '#475569',
            letterSpacing: '0.2em',
          }}>
            MULTI-AGENT URBAN SIMULATION
          </span>
        </div>

        <div style={{ display: 'flex', gap: 6, marginLeft: 8 }}>
          <Pill label="高架" value={elevatedCount} color="#64748B" />
          <Pill label="平面" value={groundCount} color="#22C55E" />
          <Pill label="問題" value={totalIssues} color={totalIssues > 0 ? '#EF4444' : '#475569'} />
        </div>

        <div style={{ marginLeft: 'auto', display: 'flex', gap: 16, alignItems: 'center' }}>
          <StatChip label="AGENTS" value={sim.agentGroups.reduce((s, g) => s + g.count, 0).toLocaleString()} />
          <StatChip label="PAYBACK"
            value={isFinite(sim.carbon.paybackYears) ? `${sim.carbon.paybackYears.toFixed(1)}yr` : '∞'}
            warn={sim.carbon.paybackYears > sim.thresholds.maxCarbonPaybackYears}
          />
          <StatChip label="EC TOTAL" value={`${sim.carbon.EC_total.toFixed(0)} tCO₂`} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <div className="pulse" style={{
              width: 6, height: 6, borderRadius: '50%',
              background: '#22C55E',
              boxShadow: '0 0 6px #22C55E',
            }} />
            <span style={{ fontFamily: 'Space Mono', fontSize: 9, color: '#22C55E' }}>LIVE</span>
          </div>
        </div>
      </header>

      {/* LEFT PANEL — Control (spans 2 rows) */}
      <aside style={{
        gridColumn: '1',
        gridRow: '2 / 4',
        background: '#0D1525',
        borderRight: '1px solid #1E293B',
        position: 'relative',
        zIndex: 5,
        overflow: 'hidden',
      }}>
        <ControlPanel
          edges={sim.edges}
          nodes={sim.nodes}
          agentGroups={sim.agentGroups}
          segmentTypes={sim.segmentTypes}
          thresholds={sim.thresholds}
          onToggleSegment={sim.toggleSegment}
          onUpdateNode={sim.updateNode}
          onUpdateAgentGroup={sim.updateAgentGroup}
          onUpdateThreshold={sim.updateThreshold}
          onReset={sim.resetAll}
        />
      </aside>

      {/* CENTER TOP — Corridor Visualization */}
      <main style={{
        gridColumn: '2',
        gridRow: '2',
        background: '#070B14',
        position: 'relative',
        zIndex: 5,
        borderBottom: '1px solid #1E293B',
        overflow: 'hidden',
      }}>
        <SectionLabel text="CORRIDOR MAP — 2km 綠園道模擬" color="#38BDF8" />
        <div style={{ position: 'absolute', inset: '22px 0 0 0' }}>
          <CorridorMap
            segmentTypes={sim.segmentTypes}
            flows={sim.flows}
            agentGroups={sim.agentGroups}
            onToggle={sim.toggleSegment}
            analysis={sim.analysis}
          />
        </div>
      </main>

      {/* RIGHT TOP — Agent Panel */}
      <aside style={{
        gridColumn: '3',
        gridRow: '2',
        background: '#0D1525',
        borderLeft: '1px solid #1E293B',
        borderBottom: '1px solid #1E293B',
        position: 'relative',
        zIndex: 5,
        overflow: 'hidden',
      }}>
        <AgentPanel flows={sim.flows} agentGroups={sim.agentGroups} />
      </aside>

      {/* CENTER BOTTOM — Carbon Panel */}
      <section style={{
        gridColumn: '2',
        gridRow: '3',
        background: '#0D1525',
        position: 'relative',
        zIndex: 5,
        overflow: 'hidden',
        borderTop: '1px solid #1E293B',
      }}>
        <CarbonPanel
          carbon={sim.carbon}
          segmentTypes={sim.segmentTypes}
          thresholds={sim.thresholds}
        />
      </section>

      {/* RIGHT BOTTOM — Optimization Panel */}
      <aside style={{
        gridColumn: '3',
        gridRow: '3',
        background: '#0D1525',
        borderLeft: '1px solid #1E293B',
        borderTop: '1px solid #1E293B',
        position: 'relative',
        zIndex: 5,
        overflow: 'hidden',
      }}>
        <OptimizationPanel
          analysis={sim.analysis}
          segmentTypes={sim.segmentTypes}
          thresholds={sim.thresholds}
          onApplyRecommendation={sim.applyRecommendation}
          onApplyOptimal={sim.applyOptimal}
        />
      </aside>
    </div>
  )
}

function Pill({ label, value, color }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 4,
      padding: '2px 8px', borderRadius: 3,
      background: `${color}15`,
      border: `1px solid ${color}44`,
    }}>
      <span style={{ fontFamily: 'Space Mono', fontSize: 9, color: '#475569' }}>{label}</span>
      <span style={{ fontFamily: 'Space Mono', fontSize: 11, fontWeight: 700, color }}>
        {value}
      </span>
    </div>
  )
}

function StatChip({ label, value, warn }) {
  return (
    <div style={{ textAlign: 'right' }}>
      <div style={{ fontFamily: 'Space Mono', fontSize: 7, color: '#334155', letterSpacing: '0.15em' }}>
        {label}
      </div>
      <div style={{
        fontFamily: 'Space Mono', fontSize: 11, fontWeight: 700,
        color: warn ? '#EF4444' : '#94A3B8',
      }}>
        {value}
      </div>
    </div>
  )
}

function SectionLabel({ text, color }) {
  return (
    <div style={{
      position: 'absolute', top: 0, left: 0, right: 0, height: 22,
      display: 'flex', alignItems: 'center', padding: '0 12px',
      borderBottom: '1px solid #1E293B',
      zIndex: 2,
      background: '#070B14',
    }}>
      <span style={{
        fontFamily: 'Space Mono', fontSize: 8,
        color: color || '#475569',
        letterSpacing: '0.2em',
      }}>{text}</span>
    </div>
  )
}
