import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const GROUP_COLORS = {
  commuter: '#60A5FA',
  student:  '#A78BFA',
  resident: '#34D399',
  tourist:  '#F472B6',
}

function UsageBar({ label, elevated, ground, total, isProblematic }) {
  const elevPct = total > 0 ? (elevated / total) * 100 : 0
  const groundPct = 100 - elevPct
  return (
    <div className="mb-2">
      <div className="flex justify-between text-[9px] mb-1">
        <span style={{ color: isProblematic ? '#FCA5A5' : 'var(--text-secondary)' }}
          className="truncate max-w-[120px]">{label}</span>
        <span className="mono" style={{ color: isProblematic ? '#EF4444' : 'var(--text-dim)' }}>
          ▲{elevPct.toFixed(0)}% / ▽{groundPct.toFixed(0)}%
        </span>
      </div>
      <div className="h-3 rounded-sm overflow-hidden flex" style={{ background: 'var(--border)' }}>
        <div style={{ width: `${elevPct}%`, background: isProblematic ? '#EF4444' : '#64748B',
          transition: 'width 0.4s ease' }} />
        <div style={{ width: `${groundPct}%`, background: '#166534',
          transition: 'width 0.4s ease' }} />
      </div>
    </div>
  )
}

function GroupBreakdown({ flow }) {
  if (!flow) return null
  const data = flow.groupResults.map(g => ({
    name: g.groupLabel,
    ground: g.preferGroundCount,
    elevated: g.preferElevatedCount,
    color: GROUP_COLORS[g.groupId],
  }))

  return (
    <div className="mt-1">
      <div style={{ height: 60, minWidth: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 2, right: 2, bottom: 2, left: -20 }}>
            <XAxis dataKey="name" tick={{ fontSize: 8, fill: '#475569' }} />
            <YAxis tick={{ fontSize: 7, fill: '#475569' }} />
            <Tooltip
              contentStyle={{ background: '#0D1525', border: '1px solid #1E293B', fontSize: 10 }}
              itemStyle={{ color: '#E2E8F0' }}
            />
            <Bar dataKey="ground" name="平面" stackId="a" fill="#166534" />
            <Bar dataKey="elevated" name="高架" stackId="a">
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.color} opacity={0.85} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default function AgentPanel({ flows, agentGroups }) {
  const totalAgents = agentGroups.reduce((s, g) => s + g.count, 0)

  // Summary counts
  const totalElevated = flows.reduce((s, f) => s + f.preferElevated, 0) / Math.max(flows.length, 1)
  const totalGround   = totalAgents - totalElevated

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-3 pt-3 pb-2 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="display text-xs font-bold tracking-widest uppercase"
          style={{ color: 'var(--accent)', letterSpacing: '0.15em' }}>
          AGENT BEHAVIOR
        </div>
        {/* Totals */}
        <div className="flex gap-3 mt-2">
          <div className="text-center">
            <div className="text-[18px] mono font-bold" style={{ color: 'var(--text-primary)' }}>
              {totalAgents.toLocaleString()}
            </div>
            <div className="text-[9px]" style={{ color: 'var(--text-dim)' }}>總 Agent 數</div>
          </div>
          {agentGroups.map(g => (
            <div key={g.id} className="text-center">
              <div className="text-[13px] mono font-bold" style={{ color: g.color }}>
                {g.count.toLocaleString()}
              </div>
              <div className="text-[8px]" style={{ color: 'var(--text-dim)' }}>{g.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Per-segment usage bars */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="text-[9px] uppercase tracking-widest mb-2"
          style={{ color: 'var(--text-dim)' }}>各路段人流分布</div>

        {flows.map((flow, i) => (
          <UsageBar key={flow.edgeId}
            label={flow.label}
            elevated={flow.preferElevated}
            ground={flow.preferGround}
            total={flow.totalAgents}
            isProblematic={flow.elevatedUnderused}
          />
        ))}

        {/* Group color legend */}
        <div className="mt-3 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
          <div className="text-[9px] uppercase tracking-widest mb-2"
            style={{ color: 'var(--text-dim)' }}>族群效用分析 — E_01</div>
          <GroupBreakdown flow={flows[0]} />

          <div className="mt-3 grid grid-cols-2 gap-1">
            {agentGroups.map(g => (
              <div key={g.id} className="rounded px-2 py-1"
                style={{ background: `${g.color}10`, border: `1px solid ${g.color}30` }}>
                <div className="text-[9px] font-bold" style={{ color: g.color }}>{g.label}</div>
                <div className="text-[8px]" style={{ color: 'var(--text-dim)' }}>
                  Wp={g.Wp} Wt={g.Wt} Te={g.Te}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Utility formulas */}
        <div className="mt-3 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
          <div className="text-[8px]" style={{ color: 'var(--text-dim)', lineHeight: 1.8 }}>
            <div>U_ground = P×Wp + TC_g - W×Wt</div>
            <div>U_elevated = TC_e - Vc×(1-Te)</div>
            <div style={{ color: 'var(--accent)', marginTop: 4 }}>
              → U_ground {'>'} U_elevated ⟹ 走平面
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
