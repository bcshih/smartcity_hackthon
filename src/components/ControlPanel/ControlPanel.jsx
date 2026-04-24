import { useState } from 'react'
import { EDGES } from '../../constants/corridorData.js'

const TAB = { SEGMENTS: 'segments', NODES: 'nodes', AGENTS: 'agents' }

function SliderRow({ label, value, min, max, step = 1, unit = '', onChange, color }) {
  return (
    <div className="mb-2">
      <div className="flex justify-between text-[10px] mb-1">
        <span style={{ color: color || 'var(--text-secondary)' }}>{label}</span>
        <span className="mono" style={{ color: 'var(--text-primary)' }}>
          {typeof value === 'number' && !Number.isInteger(value) ? value.toFixed(2) : value}{unit}
        </span>
      </div>
      <input type="range" min={min} max={max} step={step}
        value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
      />
    </div>
  )
}

export default function ControlPanel({
  edges, nodes, agentGroups, segmentTypes, thresholds,
  onToggleSegment, onUpdateNode, onUpdateAgentGroup, onUpdateThreshold, onReset
}) {
  const [tab, setTab] = useState(TAB.SEGMENTS)

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-3 pt-3 pb-2 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="display text-xs font-bold tracking-widest uppercase"
          style={{ color: 'var(--accent)', letterSpacing: '0.15em' }}>
          PARAMETER CONTROL
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b text-[10px]" style={{ borderColor: 'var(--border)' }}>
        {[
          { key: TAB.SEGMENTS, label: '路段' },
          { key: TAB.NODES,    label: '節點' },
          { key: TAB.AGENTS,   label: 'Agent' },
        ].map(t => (
          <button key={t.key}
            className="flex-1 py-2 transition-colors"
            style={{
              color: tab === t.key ? 'var(--accent)' : 'var(--text-dim)',
              borderBottom: tab === t.key ? '1px solid var(--accent)' : '1px solid transparent',
              background: 'none', border: 'none', cursor: 'pointer',
              borderBottom: tab === t.key ? '2px solid var(--accent)' : '2px solid transparent',
            }}
            onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3">

        {/* Segments Tab */}
        {tab === TAB.SEGMENTS && (
          <div className="space-y-1">
            {edges.map((edge, i) => {
              const isElevated = segmentTypes[edge.id] === 'elevated'
              return (
                <button key={edge.id}
                  onClick={() => onToggleSegment(edge.id)}
                  className="w-full flex items-center justify-between px-2 py-2 rounded transition-all"
                  style={{
                    background: isElevated ? 'rgba(51,65,85,0.5)' : 'rgba(20,83,45,0.4)',
                    border: `1px solid ${isElevated ? '#475569' : '#16a34a'}`,
                    cursor: 'pointer',
                  }}>
                  <div className="text-left">
                    <div className="text-[10px]" style={{ color: 'var(--text-primary)' }}>
                      {edge.label}
                    </div>
                    <div className="text-[9px]" style={{ color: 'var(--text-dim)' }}>
                      {edge.length}m
                    </div>
                  </div>
                  <div className="text-[10px] mono"
                    style={{ color: isElevated ? '#94A3B8' : '#22C55E' }}>
                    {isElevated ? '▲ 高架' : '▽ 平面'}
                  </div>
                </button>
              )
            })}

            {/* Thresholds */}
            <div className="mt-3 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
              <div className="text-[9px] uppercase tracking-widest mb-2"
                style={{ color: 'var(--text-dim)' }}>最佳化閾值</div>
              <SliderRow
                label="最低高架使用率"
                value={Math.round(thresholds.minElevatedUsageRate * 100)}
                min={10} max={80} step={5} unit="%"
                onChange={v => onUpdateThreshold('minElevatedUsageRate', v / 100)}
              />
              <SliderRow
                label="最長碳回收年限"
                value={thresholds.maxCarbonPaybackYears}
                min={5} max={30} step={1} unit=" yr"
                onChange={v => onUpdateThreshold('maxCarbonPaybackYears', v)}
              />
            </div>
          </div>
        )}

        {/* Nodes Tab */}
        {tab === TAB.NODES && (
          <div className="space-y-3">
            {nodes.filter(n => n.TC_ground !== null).map(node => (
              <div key={node.id} className="rounded p-2"
                style={{ border: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}>
                <div className="text-[10px] font-bold mb-2"
                  style={{ color: 'var(--accent)' }}>{node.name}</div>
                <SliderRow
                  label="路口寬度 W (m)"
                  value={node.W} min={5} max={60} step={1} unit="m"
                  onChange={v => onUpdateNode(node.id, 'W', v)}
                />
                <SliderRow
                  label="POI 吸引力 P"
                  value={node.POI} min={0} max={250} step={5}
                  onChange={v => onUpdateNode(node.id, 'POI', v)}
                />
                <SliderRow
                  label="平面熱舒適 TC"
                  value={node.TC_ground} min={0} max={1} step={0.05}
                  color="#22C55E"
                  onChange={v => onUpdateNode(node.id, 'TC_ground', v)}
                />
                <SliderRow
                  label="高架熱舒適 TC"
                  value={node.TC_elevated} min={0} max={1} step={0.05}
                  color="#94A3B8"
                  onChange={v => onUpdateNode(node.id, 'TC_elevated', v)}
                />
              </div>
            ))}
          </div>
        )}

        {/* Agents Tab */}
        {tab === TAB.AGENTS && (
          <div className="space-y-3">
            {agentGroups.map(group => (
              <div key={group.id} className="rounded p-2"
                style={{ border: `1px solid ${group.color}33`, background: `${group.color}0a` }}>
                <div className="flex justify-between mb-2">
                  <div className="text-[11px] font-bold" style={{ color: group.color }}>
                    {group.label}
                  </div>
                  <div className="text-[9px] mono" style={{ color: 'var(--text-dim)' }}>
                    {group.count.toLocaleString()} 人
                  </div>
                </div>
                <SliderRow
                  label="人數"
                  value={group.count} min={100} max={6000} step={100} unit=""
                  color={group.color}
                  onChange={v => onUpdateAgentGroup(group.id, 'count', v)}
                />
                <SliderRow
                  label="POI 感知權重 Wp"
                  value={group.Wp} min={0} max={1} step={0.05}
                  color={group.color}
                  onChange={v => onUpdateAgentGroup(group.id, 'Wp', v)}
                />
                <SliderRow
                  label="時間焦慮度 Wt"
                  value={group.Wt} min={0} max={1} step={0.05}
                  color={group.color}
                  onChange={v => onUpdateAgentGroup(group.id, 'Wt', v)}
                />
                <SliderRow
                  label="體力耐受度 Te"
                  value={group.Te} min={0} max={1} step={0.05}
                  color={group.color}
                  onChange={v => onUpdateAgentGroup(group.id, 'Te', v)}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reset */}
      <div className="p-3 border-t" style={{ borderColor: 'var(--border)' }}>
        <button onClick={onReset}
          className="w-full py-2 rounded text-[10px] tracking-widest uppercase transition-colors"
          style={{
            background: 'rgba(239,68,68,0.1)',
            border: '1px solid rgba(239,68,68,0.3)',
            color: '#FCA5A5',
            cursor: 'pointer',
          }}>
          RESET ALL
        </button>
      </div>
    </div>
  )
}
