import { useRef, useEffect, useState, useCallback } from 'react'
import { EDGES } from '../../constants/corridorData.js'
import { createParticles, updateParticles, drawParticles } from '../../simulation/particleSystem.js'

const TOTAL_LENGTH = EDGES.reduce((s, e) => s + e.length, 0) // 1459m

export default function CorridorMap({ segmentTypes, flows, agentGroups, onToggle, analysis }) {
  const canvasRef   = useRef(null)
  const particlesRef = useRef([])
  const animRef     = useRef(null)
  const rectsRef    = useRef([])
  const [hovered, setHovered] = useState(null)

  // Build segment rects based on canvas size
  const buildRects = useCallback((W, H) => {
    const PAD_X = 20
    const usableW = W - PAD_X * 2
    const segH = 52
    const segY = (H - segH) / 2

    return EDGES.map((edge, i) => {
      const ratio = edge.length / TOTAL_LENGTH
      const x = PAD_X + EDGES.slice(0, i).reduce((s, e) => s + (e.length / TOTAL_LENGTH) * usableW, 0)
      const w = ratio * usableW
      return { x, y: segY, w, h: segH, edgeId: edge.id }
    })
  }, [])

  // Start animation loop
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    const resize = () => {
      canvas.width  = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
      rectsRef.current = buildRects(canvas.width, canvas.height)
      particlesRef.current = createParticles(rectsRef.current, flows, agentGroups)
    }

    resize()
    window.addEventListener('resize', resize)

    const draw = () => {
      const { width: W, height: H } = canvas
      ctx.clearRect(0, 0, W, H)

      const rects = rectsRef.current
      // Draw segment backgrounds
      EDGES.forEach((edge, i) => {
        const r = rects[i]
        if (!r) return
        const isElevated = segmentTypes[edge.id] === 'elevated'
        const flow = flows[i]
        const isProblematic = flow?.elevatedUnderused

        // Background
        ctx.fillStyle = isElevated
          ? isProblematic ? 'rgba(127, 29, 29, 0.5)' : 'rgba(51, 65, 85, 0.5)'
          : 'rgba(20, 83, 45, 0.4)'
        ctx.fillRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2)

        // Border
        ctx.strokeStyle = isProblematic
          ? '#EF4444'
          : isElevated ? '#64748B' : '#16a34a'
        ctx.lineWidth = isProblematic ? 1.5 : 1
        ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2)

        // Lane divider
        ctx.strokeStyle = 'rgba(255,255,255,0.06)'
        ctx.lineWidth = 1
        ctx.setLineDash([4, 4])
        ctx.beginPath()
        ctx.moveTo(r.x + 1, r.y + r.h / 2)
        ctx.lineTo(r.x + r.w - 1, r.y + r.h / 2)
        ctx.stroke()
        ctx.setLineDash([])

        // Label text
        ctx.fillStyle = isProblematic ? '#FCA5A5' : isElevated ? '#94A3B8' : '#86EFAC'
        ctx.font = '9px Space Mono, monospace'
        ctx.textAlign = 'center'
        const label = isElevated ? '▲ 高架' : '▽ 平面'
        ctx.fillText(label, r.x + r.w / 2, r.y + r.h - 6)

        // Hover highlight
        if (hovered === edge.id) {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.08)'
          ctx.fillRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2)
          ctx.strokeStyle = '#38BDF8'
          ctx.lineWidth = 1.5
          ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2)
        }
      })

      // Draw particles
      updateParticles(particlesRef.current)
      drawParticles(ctx, particlesRef.current, segmentTypes, EDGES)

      // Node dots + labels
      const NODE_NAMES = ['台南車站','民族路','衛民街','青年路','東門','府東街','樹林街','府連路','大同']
      const PAD_X = 20
      const usableW = W - PAD_X * 2
      let cumX = PAD_X
      const allNodeX = []
      EDGES.forEach((edge, i) => {
        allNodeX.push(cumX)
        cumX += (edge.length / TOTAL_LENGTH) * usableW
      })
      allNodeX.push(cumX)

      allNodeX.forEach((nodeX, i) => {
        ctx.fillStyle = '#38BDF8'
        ctx.shadowColor = '#38BDF8'
        ctx.shadowBlur = 6
        ctx.beginPath()
        ctx.arc(nodeX, H / 2, 3, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
        // Label above
        if (NODE_NAMES[i]) {
          ctx.fillStyle = '#475569'
          ctx.font = '8px Space Mono, monospace'
          ctx.textAlign = 'center'
          ctx.fillText(NODE_NAMES[i], nodeX, H / 2 - 32)
          // Vertical tick
          ctx.strokeStyle = 'rgba(56,189,248,0.2)'
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(nodeX, H / 2 - 28)
          ctx.lineTo(nodeX, H / 2 - 3)
          ctx.stroke()
        }
      })

      animRef.current = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      cancelAnimationFrame(animRef.current)
      window.removeEventListener('resize', resize)
    }
  }, [segmentTypes, flows, agentGroups, hovered, buildRects])

  // Recreate particles when flows change
  useEffect(() => {
    if (rectsRef.current.length > 0) {
      particlesRef.current = createParticles(rectsRef.current, flows, agentGroups)
    }
  }, [flows, agentGroups])

  // Handle click on canvas
  const handleClick = useCallback((e) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    rectsRef.current.forEach((r, i) => {
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        onToggle(EDGES[i].id)
      }
    })
  }, [onToggle])

  const handleMouseMove = useCallback((e) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    let found = null
    rectsRef.current.forEach((r, i) => {
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        found = EDGES[i].id
      }
    })
    setHovered(found)
  }, [])

  return (
    <div className="flex flex-col h-full">
      {/* Canvas */}
      <div className="relative flex-1">
        <canvas
          ref={canvasRef}
          className="w-full h-full cursor-pointer"
          style={{ display: 'block' }}
          onClick={handleClick}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHovered(null)}
        />
        {/* Instruction hint */}
        <div className="absolute bottom-1 right-2 text-[9px] text-slate-600 mono">
          點擊路段切換 高架 / 平面
        </div>
      </div>

      {/* Legend */}
      <div className="flex gap-4 px-4 pt-1 pb-2 text-[10px] text-slate-500">
        <span className="flex items-center gap-1">
          <span className="inline-block w-3 h-2 rounded-sm" style={{ background: '#475569' }}/>
          高架橋
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-3 h-2 rounded-sm" style={{ background: '#166534' }}/>
          平面植樹
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-3 h-2 rounded-sm border border-red-500"/>
          使用率不足
        </span>
        {['通勤者', '學生', '居民', '遊客'].map((label, i) => (
          <span key={i} className="flex items-center gap-1">
            <span className="inline-block w-2 h-2 rounded-full"
              style={{ background: ['#60A5FA', '#A78BFA', '#34D399', '#F472B6'][i] }}/>
            {label}
          </span>
        ))}
      </div>
    </div>
  )
}
