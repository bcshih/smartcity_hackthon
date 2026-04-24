import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine
} from 'recharts'
import { EDGES } from '../../constants/corridorData.js'

function MetricCard({ label, value, unit, sublabel, color, warn, large }) {
  return (
    <div className="rounded p-2"
      style={{
        background: warn ? 'rgba(239,68,68,0.08)' : 'rgba(255,255,255,0.02)',
        border: `1px solid ${warn ? '#EF444444' : 'var(--border)'}`,
      }}>
      <div className="text-[9px] uppercase tracking-widest mb-1"
        style={{ color: 'var(--text-dim)' }}>{label}</div>
      <div className={`mono font-bold ${large ? 'text-xl' : 'text-base'}`}
        style={{ color: warn ? '#EF4444' : (color || 'var(--text-primary)') }}>
        {typeof value === 'number' ? value.toFixed(1) : value}
        <span className="text-[10px] ml-1 font-normal">{unit}</span>
      </div>
      {sublabel && (
        <div className="text-[9px] mt-0.5" style={{ color: 'var(--text-dim)' }}>{sublabel}</div>
      )}
    </div>
  )
}

function PaybackGauge({ years, maxYears }) {
  const pct = Math.min(years / (maxYears * 2), 1)
  const isInfinite = !isFinite(years)
  const isWarn = years > maxYears

  return (
    <div className="rounded p-2" style={{ border: '1px solid var(--border)' }}>
      <div className="text-[9px] uppercase tracking-widest mb-2"
        style={{ color: 'var(--text-dim)' }}>碳回收年限</div>
      <div className="flex items-end gap-2 mb-2">
        <div className="mono text-xl font-bold"
          style={{ color: isInfinite ? '#475569' : isWarn ? '#EF4444' : '#22C55E' }}>
          {isInfinite ? '∞' : years.toFixed(1)}
        </div>
        <div className="text-[10px] pb-1" style={{ color: 'var(--text-dim)' }}>年</div>
        <div className="text-[9px] pb-1 ml-auto"
          style={{ color: isWarn ? '#EF4444' : 'var(--text-dim)' }}>
          閾值: {maxYears}yr
        </div>
      </div>
      {/* Bar */}
      <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
        {!isInfinite && (
          <div style={{
            width: `${pct * 100}%`,
            height: '100%',
            background: isWarn
              ? 'linear-gradient(90deg, #F97316, #EF4444)'
              : 'linear-gradient(90deg, #22C55E, #38BDF8)',
            transition: 'width 0.5s ease',
          }} />
        )}
      </div>
      {/* Threshold marker */}
      {!isInfinite && (
        <div className="relative h-1 mt-0.5">
          <div style={{
            position: 'absolute',
            left: `${(maxYears / (maxYears * 2)) * 100}%`,
            top: 0,
            width: 1,
            height: 6,
            background: '#EF4444',
            marginTop: -3,
          }} />
        </div>
      )}
    </div>
  )
}

export default function CarbonPanel({ carbon, segmentTypes, thresholds }) {
  // Chart data per segment
  const chartData = EDGES.map(edge => {
    const seg = carbon.perSegment.find(s => s.edgeId === edge.id)
    return {
      name: edge.id,
      EC: parseFloat((seg?.EC || 0).toFixed(1)),
      CS: parseFloat((seg?.CS || 0).toFixed(1)),
      Sink: parseFloat((seg?.Sink || 0).toFixed(4)),
      isElevated: seg?.isElevated,
    }
  })

  const isOverPayback = carbon.paybackYears > thresholds.maxCarbonPaybackYears

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-3 pt-3 pb-2 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="display text-xs font-bold tracking-widest uppercase"
          style={{ color: '#22C55E', letterSpacing: '0.15em' }}>
          CARBON ANALYSIS
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {/* Key metrics */}
        <div className="grid grid-cols-2 gap-2">
          <MetricCard
            label="蘊含碳排 EC"
            value={carbon.EC_total}
            unit="tCO₂"
            sublabel={`高架 ${carbon.elevatedLength}m`}
            color="#F97316"
          />
          <PaybackGauge
            years={carbon.paybackYears}
            maxYears={thresholds.maxCarbonPaybackYears}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <MetricCard
            label="年省碳 (太陽能)"
            value={carbon.CS_total}
            unit="tCO₂/yr"
            color="#38BDF8"
            sublabel={`${(carbon.Solar_total / 1000).toFixed(0)} MWh/yr`}
          />
          <MetricCard
            label="植樹碳匯"
            value={carbon.Sink_total}
            unit="tCO₂/yr"
            color="#22C55E"
            sublabel={`平面 ${carbon.groundLength}m`}
          />
        </div>

        <MetricCard
          label="年總減碳"
          value={carbon.annualBenefit}
          unit="tCO₂/yr"
          color={isOverPayback ? '#F97316' : '#22C55E'}
          sublabel="太陽能省碳 + 植樹碳匯"
          large
        />

        {/* Segment chart */}
        <div className="mt-1">
          <div className="text-[9px] uppercase tracking-widest mb-1"
            style={{ color: 'var(--text-dim)' }}>各路段碳排 vs 省碳 (tCO₂)</div>
          <div style={{ height: 90, minWidth: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 2, right: 2, bottom: 2, left: -24 }}>
                <XAxis dataKey="name" tick={{ fontSize: 7, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 7, fill: '#475569' }} />
                <Tooltip
                  contentStyle={{ background: '#0D1525', border: '1px solid #1E293B', fontSize: 9 }}
                  itemStyle={{ color: '#E2E8F0' }}
                  formatter={(v, n) => [v.toFixed(1), n]}
                />
                <Bar dataKey="EC" name="蘊含碳排" fill="#F97316" opacity={0.8} />
                <Bar dataKey="CS" name="年省碳" fill="#38BDF8" opacity={0.8} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Formula reference */}
        <div className="rounded p-2 text-[8px]"
          style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)',
            color: 'var(--text-dim)', lineHeight: 1.8 }}>
          <div>EC = L × 8.334 tCO₂/m (高架)</div>
          <div>CS = L × 0.6135 tCO₂/m/yr (太陽能)</div>
          <div>Sink = L × 0.00143 tCO₂/m/yr (平面植樹)</div>
          <div style={{ color: 'var(--accent)', marginTop: 2 }}>
            Payback = EC_total / CS_total
          </div>
        </div>
      </div>
    </div>
  )
}
