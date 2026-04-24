import { useState } from 'react'
import { EDGES } from '../../constants/corridorData.js'

export default function OptimizationPanel({
  analysis, segmentTypes, thresholds, onApplyRecommendation, onApplyOptimal
}) {
  const { issues, recommendations, overallScore } = analysis
  const [running, setRunning] = useState(false)

  const handleOptimal = async () => {
    setRunning(true)
    setTimeout(() => {
      onApplyOptimal()
      setRunning(false)
    }, 600)
  }

  const scoreColor = overallScore >= 70 ? '#22C55E' : overallScore >= 40 ? '#F97316' : '#EF4444'
  const hasIssues = issues.length > 0

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-3 pt-3 pb-2 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="display text-xs font-bold tracking-widest uppercase"
          style={{ color: '#F472B6', letterSpacing: '0.15em' }}>
          OPTIMIZATION
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {/* Score */}
        <div className="rounded p-3 text-center"
          style={{ background: 'rgba(255,255,255,0.02)', border: `1px solid ${scoreColor}44` }}>
          <div className="text-[9px] uppercase tracking-widest mb-1"
            style={{ color: 'var(--text-dim)' }}>方案評分</div>
          <div className="mono text-3xl font-bold" style={{ color: scoreColor }}>
            {overallScore}
          </div>
          <div className="text-[9px] mt-1" style={{ color: 'var(--text-dim)' }}>/ 100</div>
          {/* Score bar */}
          <div className="h-1.5 rounded-full mt-2 overflow-hidden"
            style={{ background: 'var(--border)' }}>
            <div style={{
              width: `${overallScore}%`,
              height: '100%',
              background: `linear-gradient(90deg, ${scoreColor}88, ${scoreColor})`,
              transition: 'width 0.5s ease',
            }} />
          </div>
        </div>

        {/* Issues */}
        {hasIssues ? (
          <div>
            <div className="text-[9px] uppercase tracking-widest mb-1"
              style={{ color: '#EF4444' }}>⚠ 問題診斷 ({issues.length})</div>
            <div className="space-y-1">
              {issues.map((issue, i) => (
                <div key={i} className="rounded px-2 py-1.5 text-[9px]"
                  style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)' }}>
                  <div style={{ color: '#FCA5A5' }}>
                    {issue.edgeId && <span className="mono mr-1">[{issue.edgeId}]</span>}
                    {issue.message}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded px-2 py-2 text-[9px]"
            style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.25)' }}>
            <div style={{ color: '#86EFAC' }}>✓ 目前方案無問題</div>
          </div>
        )}

        {/* Current config summary */}
        <div>
          <div className="text-[9px] uppercase tracking-widest mb-1"
            style={{ color: 'var(--text-dim)' }}>路段配置</div>
          <div className="grid grid-cols-4 gap-1">
            {EDGES.map(edge => {
              const isElevated = segmentTypes[edge.id] === 'elevated'
              const isIssue = issues.some(is => is.edgeId === edge.id)
              return (
                <div key={edge.id} className="rounded text-center py-1 text-[8px]"
                  style={{
                    background: isIssue ? 'rgba(239,68,68,0.15)'
                      : isElevated ? 'rgba(51,65,85,0.5)' : 'rgba(20,83,45,0.4)',
                    border: `1px solid ${isIssue ? '#EF4444' : isElevated ? '#475569' : '#16a34a'}`,
                    color: isIssue ? '#FCA5A5' : isElevated ? '#94A3B8' : '#86EFAC',
                  }}>
                  <div className="mono">{edge.id.replace('E_', '')}</div>
                  <div>{isElevated ? '▲' : '▽'}</div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Apply recommendation */}
        {hasIssues && (
          <button onClick={() => onApplyRecommendation(recommendations)}
            className="w-full py-2 rounded text-[10px] tracking-wider uppercase transition-all"
            style={{
              background: 'rgba(56,189,248,0.1)',
              border: '1px solid rgba(56,189,248,0.4)',
              color: '#38BDF8',
              cursor: 'pointer',
            }}>
            套用建議配置
          </button>
        )}

        {/* Find optimal */}
        <button onClick={handleOptimal} disabled={running}
          className="w-full py-2 rounded text-[10px] tracking-wider uppercase transition-all"
          style={{
            background: running ? 'rgba(244,114,182,0.05)' : 'rgba(244,114,182,0.1)',
            border: `1px solid rgba(244,114,182,${running ? 0.2 : 0.4})`,
            color: running ? '#9CA3AF' : '#F472B6',
            cursor: running ? 'not-allowed' : 'pointer',
          }}>
          {running ? '計算中...' : '▶ 尋找全域最佳解'}
        </button>

        {/* Pareto explanation */}
        <div className="rounded p-2 text-[8px]"
          style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)',
            color: 'var(--text-dim)', lineHeight: 1.8 }}>
          <div className="text-[9px] mb-1" style={{ color: 'var(--text-secondary)' }}>
            最佳化目標 (雙目標)
          </div>
          <div>① 高架使用率 ≥ {(thresholds.minElevatedUsageRate * 100).toFixed(0)}%</div>
          <div>② 碳回收年限 ≤ {thresholds.maxCarbonPaybackYears} 年</div>
          <div style={{ color: 'var(--accent)', marginTop: 4 }}>
            暴力搜尋 2^8 = 256 種組合
          </div>
        </div>
      </div>
    </div>
  )
}
