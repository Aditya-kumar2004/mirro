import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  ChevronDown,
  Database,
  FileText,
  Layers,
  Maximize2,
  Minus,
  Monitor,
  MousePointer2,
  Plus,
  RotateCcw,
  Server,
  Sparkles,
  Square,
  StickyNote,
  Trash2,
  Type,
  UserPlus,
  UserRound,
  Workflow,
  X,
} from 'lucide-react'

const INITIAL_STICKIES = [
  {
    id: 'sticky-title',
    text: 'URL Shortener\nArchitecture',
    x: 64,
    y: 24,
    w: 138,
    bg: '#FBEBA4',
    border: '#EBD788',
    rotate: -3,
    isTitle: true,
  },
  {
    id: 'sticky-analytics',
    text: 'Add\nanalytics',
    x: 78,
    y: 266,
    w: 78,
    bg: '#FBEBA4',
    border: '#EBD788',
    rotate: -2,
  },
  {
    id: 'sticky-rate',
    text: 'Rate\nlimiting',
    x: 172,
    y: 264,
    w: 78,
    bg: '#FBEBA4',
    border: '#EBD788',
    rotate: 1,
  },
  {
    id: 'sticky-expiry',
    text: 'Link\nexpiry',
    x: 266,
    y: 266,
    w: 78,
    bg: '#FBEBA4',
    border: '#EBD788',
    rotate: -2,
  },
]

const STICKY_PALETTES = [
  { bg: '#DCE9D9', border: '#BDD3B9' },
  { bg: '#F8D8CE', border: '#E8B8A8' },
  { bg: '#FBEBA4', border: '#EBD788' },
]

const INITIAL_NODES = [
  { id: 'user', label: 'User', sub: '', x: 64, y: 152, w: 72, icon: 'user' },
  { id: 'frontend', label: 'Frontend', sub: '(Next.js)', x: 158, y: 152, w: 96, icon: 'monitor' },
  { id: 'api', label: 'API Service', sub: '(Node.js)', x: 276, y: 152, w: 96, icon: 'server' },
  { id: 'db', label: 'Database', sub: '(PostgreSQL)', x: 400, y: 120, w: 100, icon: 'db' },
  { id: 'cache', label: 'Cache', sub: '(Redis)', x: 400, y: 184, w: 100, icon: 'cache' },
]

const NODE_ICONS = {
  user: UserRound,
  monitor: Monitor,
  server: Server,
  db: Database,
  cache: Layers,
}

const toolbarItems = [
  { id: 'select', icon: MousePointer2, label: 'Select & Drag' },
  { id: 'shape', icon: Square, label: 'Add Box' },
  { id: 'text', icon: Type, label: 'Add Text' },
  { id: 'sticky', icon: StickyNote, label: 'Add Sticky Note' },
  { id: 'connector', icon: ArrowUpRight, label: 'Add Flow Step' },
  { id: 'frame', icon: Layers, label: 'Group Notes' },
  { id: 'reset', icon: RotateCcw, label: 'Reset Board' },
]

const aiActions = [
  { id: 'cluster', icon: Layers, label: 'Cluster Notes' },
  { id: 'diagram', icon: Workflow, label: 'Text to Diagram' },
  { id: 'summary', icon: FileText, label: 'Summarize Board' },
]

const MIRRO_SELECT_CURSOR =
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='%23FAF8F4' stroke='%231F4D3A' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z'/%3E%3C/svg%3E") 4 4, default`

function HeroPreview() {
  const canvasRef = useRef(null)
  const dragRef = useRef(null)

  const [activeTool, setActiveTool] = useState('select')
  const [stickies, setStickies] = useState(INITIAL_STICKIES)
  const [nodes, setNodes] = useState(INITIAL_NODES)
  const [texts, setTexts] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [zoom, setZoom] = useState(100)
  const [clustered, setClustered] = useState(false)
  const [showQueueNode, setShowQueueNode] = useState(false)
  const [showSummary, setShowSummary] = useState(false)
  const [toast, setToast] = useState(null)
  const [counter, setCounter] = useState(1)

  const flash = (msg) => {
    setToast(msg)
    window.clearTimeout(flash._t)
    flash._t = window.setTimeout(() => setToast(null), 2200)
  }

  const resetBoard = () => {
    setStickies(INITIAL_STICKIES)
    setNodes(INITIAL_NODES)
    setTexts([])
    setSelectedId(null)
    setEditingId(null)
    setZoom(100)
    setClustered(false)
    setShowQueueNode(false)
    setShowSummary(false)
    setActiveTool('select')
    flash('Sample board reset')
  }

  const getCanvasPoint = (e) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return { x: 180, y: 120 }
    const scale = zoom / 100
    return {
      x: (e.clientX - rect.left) / scale,
      y: (e.clientY - rect.top) / scale,
    }
  }

  const startDrag = (e, kind, item) => {
    if (editingId === item.id) return
    e.stopPropagation()
    setSelectedId(item.id)
    const pt = getCanvasPoint(e)
    dragRef.current = {
      kind,
      id: item.id,
      offsetX: pt.x - item.x,
      offsetY: pt.y - item.y,
    }
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }

  const onPointerMove = (e) => {
    const d = dragRef.current
    if (!d) return
    const pt = getCanvasPoint(e)
    const nx = Math.max(46, Math.min(470, pt.x - d.offsetX))
    const ny = Math.max(10, Math.min(296, pt.y - d.offsetY))

    if (d.kind === 'sticky') {
      setStickies((prev) =>
        prev.map((s) => (s.id === d.id ? { ...s, x: nx, y: ny } : s))
      )
    } else if (d.kind === 'node') {
      setNodes((prev) =>
        prev.map((n) => (n.id === d.id ? { ...n, x: nx, y: ny } : n))
      )
    } else if (d.kind === 'text') {
      setTexts((prev) =>
        prev.map((t) => (t.id === d.id ? { ...t, x: nx, y: ny } : t))
      )
    }
  }

  const stopDrag = () => {
    dragRef.current = null
  }

  const addStickyAt = (x = 220, y = 44) => {
    const pal = STICKY_PALETTES[counter % STICKY_PALETTES.length]
    const id = `sticky-new-${counter}`
    setCounter((c) => c + 1)
    setStickies((prev) => [
      ...prev,
      {
        id,
        text: `Idea #${counter}`,
        x: Math.max(54, Math.min(350, x)),
        y: Math.max(18, Math.min(250, y)),
        w: 84,
        bg: pal.bg,
        border: pal.border,
        rotate: counter % 2 === 0 ? -2 : 2,
      },
    ])
    setSelectedId(id)
    setEditingId(id)
    setActiveTool('select')
    flash('Double-click any note to edit')
  }

  const addNodeAt = (x = 276, y = 44) => {
    const id = `node-new-${counter}`
    setCounter((c) => c + 1)
    setNodes((prev) => [
      ...prev,
      {
        id,
        label: `Service ${counter}`,
        sub: '(Worker)',
        x: Math.max(54, Math.min(360, x)),
        y: Math.max(18, Math.min(260, y)),
        w: 96,
        icon: 'server',
      },
    ])
    setSelectedId(id)
    setActiveTool('select')
    flash('Added diagram box — drag to move')
  }

  const addTextAt = (x = 220, y = 30) => {
    const id = `text-new-${counter}`
    setCounter((c) => c + 1)
    setTexts((prev) => [
      ...prev,
      {
        id,
        text: 'New note label',
        x: Math.max(56, Math.min(350, x)),
        y: Math.max(18, Math.min(280, y)),
      },
    ])
    setSelectedId(id)
    setEditingId(id)
    setActiveTool('select')
  }

  const handleToolClick = (id) => {
    if (id === 'reset') {
      resetBoard()
      return
    }
    if (id === 'sticky') {
      addStickyAt(210 + (counter % 3) * 18, 34 + (counter % 2) * 14)
      return
    }
    if (id === 'shape') {
      addNodeAt(250 + (counter % 2) * 20, 42)
      return
    }
    if (id === 'text') {
      addTextAt(220, 32)
      return
    }
    if (id === 'connector') {
      setShowQueueNode(true)
      flash('Added connected Queue node')
      return
    }
    if (id === 'frame') {
      handleAiAction('cluster')
      return
    }
    setActiveTool(id)
  }

  const handleCanvasClick = (e) => {
    if (e.target !== canvasRef.current) return
    setSelectedId(null)
    setEditingId(null)
  }

  const handleDeleteSelected = () => {
    if (!selectedId) return
    setStickies((prev) => prev.filter((s) => s.id !== selectedId))
    setNodes((prev) => prev.filter((n) => n.id !== selectedId))
    setTexts((prev) => prev.filter((t) => t.id !== selectedId))
    setSelectedId(null)
    setEditingId(null)
  }

  const handleAiAction = (id) => {
    if (id === 'cluster') {
      const next = !clustered
      setClustered(next)
      if (next) {
        // Snap bottom feature notes neatly inside the cluster frame
        setStickies((prev) => {
          const clusterIds = ['sticky-analytics', 'sticky-rate', 'sticky-expiry']
          let idx = 0
          return prev.map((s) => {
            if (!clusterIds.includes(s.id)) return s
            const pos = { x: 74 + idx * 90, y: 264, rotate: 0 }
            idx += 1
            return { ...s, ...pos }
          })
        })
        flash('AI clustered 3 sticky notes')
      } else {
        flash('Cluster frame removed')
      }
      return
    }

    if (id === 'diagram') {
      const next = !showQueueNode
      setShowQueueNode(next)
      flash(
        next
          ? 'AI added Queue (BullMQ) to diagram'
          : 'AI extra node removed'
      )
      return
    }

    if (id === 'summary') {
      setShowSummary((s) => !s)
    }
  }

  // Helper to build clean connector paths between diagram nodes
  const getNodeById = (id) => nodes.find((n) => n.id === id)
  const renderConnector = (fromId, toId, elbow = false) => {
    const a = getNodeById(fromId)
    const b = getNodeById(toId)
    if (!a || !b) return null
    const x1 = a.x + a.w
    const y1 = a.y + 22
    const x2 = b.x
    const y2 = b.y + 22
    const midX = (x1 + x2) / 2
    const d = elbow
      ? `M ${x1} ${y1} H ${midX} V ${y2} H ${x2 - 2}`
      : `M ${x1} ${y1} L ${x2 - 2} ${y2}`
    return (
      <path
        key={`${fromId}-${toId}`}
        d={d}
        stroke="#4B5550"
        strokeWidth="1.35"
        fill="none"
        markerEnd="url(#hero-arrow)"
      />
    )
  }

  return (
    <div className="relative w-full pt-6 pb-10 lg:pr-4 select-none">
      {/* Subtle Terracotta Burst Top Right */}
      <svg
        viewBox="0 0 60 60"
        fill="none"
        className="hidden sm:block absolute -top-2 -right-3 w-12 h-12 text-[#B5563A]"
        aria-hidden="true"
      >
        <path
          d="M12 24L18 8M22 30L39 14M28 38L49 34"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>

      {/* Whiteboard Window */}
      <div className="relative rounded-xl border border-[#DFDDD6] bg-[#FAF9F6] shadow-[0_12px_36px_rgba(34,34,34,0.08)] overflow-visible">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-white border-b border-[#E8E6E0] rounded-t-xl">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/images/mirro-logo.png"
              alt="Mirro"
              className="h-5 w-auto object-contain mix-blend-multiply shrink-0"
            />
            <span className="h-4 w-px bg-[#E8E6E0] shrink-0" />
            <button
              type="button"
              onClick={resetBoard}
              title="Click to reset sample board"
              className="flex items-center gap-1.5 text-xs sm:text-[13px] font-medium text-[#222222] truncate hover:text-[#1F4D3A] cursor-pointer"
            >
              <span className="truncate">System Design – URL Shortener</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#6B6B65] shrink-0" />
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Collaborators */}
            <div className="hidden sm:flex items-center -space-x-1.5">
              <span className="w-6 h-6 rounded-full bg-[#B5563A] text-white text-[11px] font-semibold flex items-center justify-center ring-2 ring-white">
                A
              </span>
              <span className="w-6 h-6 rounded-full bg-[#6E5C3E] text-white text-[11px] font-semibold flex items-center justify-center ring-2 ring-white">
                R
              </span>
              <span className="w-6 h-6 rounded-full bg-[#1F4D3A] text-white text-[11px] font-semibold flex items-center justify-center ring-2 ring-white">
                P
              </span>
            </div>
            <span className="hidden sm:inline text-[11px] font-semibold text-[#555550] mr-1">
              +7
            </span>

            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#1F4D3A] hover:bg-[#16382A] transition-colors px-3 py-1.5 text-xs font-medium text-[#FAF8F4]"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Share</span>
            </Link>
          </div>
        </div>

        {/* Interactive Canvas Area */}
        <div className="canvas-grid relative h-[340px] sm:h-[360px] rounded-b-xl overflow-visible">
          {/* Small live pill hint */}
          {toast ? (
            <div className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 z-30 rounded-full bg-[#1F4D3A] px-3 py-1 text-[10.5px] font-semibold text-[#FAF8F4] shadow-sm whitespace-nowrap">
              {toast}
            </div>
          ) : (
            <div className="pointer-events-none absolute top-2.5 right-3 sm:right-[160px] z-10 inline-flex items-center gap-1.5 rounded-full border border-[#DCE9D9] bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold text-[#1F4D3A] shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1F4D3A] animate-pulse" />
              <span>Try me — drag & edit</span>
            </div>
          )}

          {/* Left Floating Toolbar */}
          <div className="absolute left-3 top-3 z-20 flex flex-col gap-1 rounded-lg border border-[#E8E6E0] bg-white p-1 shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
            {toolbarItems.map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                type="button"
                title={label}
                aria-label={label}
                onClick={() => handleToolClick(id)}
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                  activeTool === id
                    ? 'bg-[#1F4D3A] text-white'
                    : 'text-[#3A3A36] hover:bg-[#FAF8F4]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={1.8} />
              </button>
            ))}
          </div>

          {/* Delete pill when an item is selected */}
          {selectedId && !editingId && (
            <button
              type="button"
              onClick={handleDeleteSelected}
              title="Delete selected item"
              className="absolute left-14 bottom-3 z-30 inline-flex items-center gap-1 rounded-md border border-[#E8B8A8] bg-white px-2.5 py-1 text-[10.5px] font-semibold text-[#B5563A] shadow-xs hover:bg-[#FCF2EE] cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Delete</span>
            </button>
          )}

          {/* Clipped inner zoomable canvas */}
          <div className="absolute inset-0 overflow-hidden rounded-b-xl">
            <div
              ref={canvasRef}
              onClick={handleCanvasClick}
              onPointerMove={onPointerMove}
              onPointerUp={stopDrag}
              onPointerCancel={stopDrag}
              className="relative w-full h-full origin-top-left transition-transform duration-150"
              style={{
                transform: `scale(${zoom / 100})`,
                cursor: activeTool === 'select' ? MIRRO_SELECT_CURSOR : undefined,
              }}
            >
              {/* AI Cluster Frame */}
              {clustered && (
                <div className="pointer-events-none absolute left-[62px] top-[238px] w-[294px] h-[112px] rounded-xl border-2 border-dashed border-[#1F4D3A]/60 bg-[#DCE9D9]/35 transition-all duration-300">
                  <span className="inline-flex items-center gap-1 rounded-br-lg bg-[#1F4D3A] px-2.5 py-0.5 text-[9.5px] font-semibold text-[#FAF8F4]">
                    <Sparkles className="w-2.5 h-2.5" />
                    Core Product Ideas (3)
                  </span>
                </div>
              )}

              {/* SVG Connectors */}
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none"
                fill="none"
              >
                <defs>
                  <marker
                    id="hero-arrow"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="5"
                    markerHeight="5"
                    orient="auto-start-reverse"
                  >
                    <path
                      d="M1 1L9 5L1 9"
                      stroke="#4B5550"
                      strokeWidth="1.6"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </marker>
                </defs>
                {renderConnector('user', 'frontend')}
                {renderConnector('frontend', 'api')}
                {renderConnector('api', 'db', true)}
                {renderConnector('api', 'cache', true)}
                {showQueueNode && (() => {
                  const api = getNodeById('api')
                  if (!api) return null
                  const x1 = api.x + api.w / 2
                  const y1 = api.y
                  return (
                    <path
                      d={`M ${x1} ${y1} V 90`}
                      stroke="#B5563A"
                      strokeWidth="1.4"
                      strokeDasharray="4 3"
                      markerEnd="url(#hero-arrow)"
                    />
                  )
                })()}
              </svg>

              {/* AI-Generated Extra Queue Node */}
              {showQueueNode && (
                <div
                  className="absolute rounded-md border border-[#B5563A] bg-[#FCF2EE] px-2.5 h-[40px] flex items-center gap-1.5 shadow-sm"
                  style={{ left: 274, top: 48, width: 108 }}
                >
                  <Workflow className="w-3.5 h-3.5 text-[#B5563A] shrink-0" />
                  <div className="leading-tight">
                    <p className="text-[10px] font-semibold text-[#222222]">
                      AI Queue
                    </p>
                    <p className="text-[8.5px] text-[#7A4332]">(BullMQ)</p>
                  </div>
                </div>
              )}

              {/* Diagram Nodes (Draggable) */}
              {nodes.map((node) => {
                const Icon = NODE_ICONS[node.icon] || Server
                const isSelected = selectedId === node.id
                return (
                  <div
                    key={node.id}
                    onPointerDown={(e) => startDrag(e, 'node', node)}
                    style={{
                      left: node.x,
                      top: node.y,
                      width: node.w,
                    }}
                    className={`absolute h-[44px] rounded-md border bg-white px-2 flex items-center gap-1.5 shadow-[0_2px_6px_rgba(34,34,34,0.05)] cursor-grab active:cursor-grabbing ${
                      isSelected
                        ? 'border-[#1F4D3A] ring-2 ring-[#1F4D3A]/20 z-20'
                        : 'border-[#5B655F] hover:border-[#1F4D3A]'
                    } ${node.icon === 'user' ? 'justify-center' : ''}`}
                  >
                    <Icon className="w-3.5 h-3.5 text-[#1F4D3A] shrink-0" />
                    <div className="leading-tight min-w-0">
                      <p className="text-[10px] font-semibold text-[#222222] truncate">
                        {node.label}
                      </p>
                      {node.sub && (
                        <p className="text-[8.5px] text-[#666660] truncate">
                          {node.sub}
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}

              {/* Sticky Notes (Draggable + Double-Click to Edit) */}
              {stickies.map((sticky) => {
                const isSelected = selectedId === sticky.id
                const isEditing = editingId === sticky.id
                return (
                  <div
                    key={sticky.id}
                    onPointerDown={(e) => startDrag(e, 'sticky', sticky)}
                    onDoubleClick={(e) => {
                      e.stopPropagation()
                      setSelectedId(sticky.id)
                      setEditingId(sticky.id)
                    }}
                    style={{
                      left: sticky.x,
                      top: sticky.y,
                      width: sticky.w,
                      backgroundColor: sticky.bg,
                      borderColor: isSelected ? '#1F4D3A' : sticky.border,
                      transform: `rotate(${sticky.rotate}deg)`,
                    }}
                    className={`absolute border shadow-[0_3px_8px_rgba(34,34,34,0.08)] flex items-center justify-center text-center transition-shadow cursor-grab active:cursor-grabbing ${
                      sticky.isTitle ? 'px-3 py-3' : 'min-h-[68px] p-2'
                    } ${
                      isSelected ? 'ring-2 ring-[#1F4D3A]/25 z-20' : 'z-10'
                    }`}
                  >
                    {isEditing ? (
                      <textarea
                        autoFocus
                        rows={2}
                        value={sticky.text}
                        onPointerDown={(e) => e.stopPropagation()}
                        onChange={(e) =>
                          setStickies((prev) =>
                            prev.map((s) =>
                              s.id === sticky.id
                                ? { ...s, text: e.target.value }
                                : s
                            )
                          )
                        }
                        onBlur={() => setEditingId(null)}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') setEditingId(null)
                        }}
                        className="w-full bg-transparent text-center text-[10.5px] font-semibold leading-tight text-[#222222] outline-none resize-none"
                      />
                    ) : (
                      <span
                        className={`${
                          sticky.isTitle
                            ? 'text-[11px] sm:text-xs'
                            : 'text-[10px] sm:text-[11px]'
                        } font-semibold leading-snug text-[#222222] whitespace-pre-line`}
                      >
                        {sticky.text}
                      </span>
                    )}
                  </div>
                )
              })}

              {/* Extra Added Text Labels */}
              {texts.map((t) => {
                const isEditing = editingId === t.id
                return (
                  <div
                    key={t.id}
                    onPointerDown={(e) => startDrag(e, 'text', t)}
                    onDoubleClick={(e) => {
                      e.stopPropagation()
                      setEditingId(t.id)
                    }}
                    style={{ left: t.x, top: t.y }}
                    className={`absolute px-1.5 py-0.5 rounded cursor-grab active:cursor-grabbing z-20 ${
                      selectedId === t.id
                        ? 'ring-1 ring-[#1F4D3A] bg-white/80'
                        : ''
                    }`}
                  >
                    {isEditing ? (
                      <input
                        autoFocus
                        value={t.text}
                        onPointerDown={(e) => e.stopPropagation()}
                        onChange={(e) =>
                          setTexts((prev) =>
                            prev.map((item) =>
                              item.id === t.id
                                ? { ...item, text: e.target.value }
                                : item
                            )
                          )
                        }
                        onBlur={() => setEditingId(null)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === 'Escape') {
                            setEditingId(null)
                          }
                        }}
                        className="w-28 bg-white text-[11px] font-semibold text-[#1F4D3A] outline-none border border-[#1F4D3A]/40 rounded px-1"
                      />
                    ) : (
                      <span className="text-[11px] font-semibold text-[#1F4D3A] whitespace-nowrap">
                        {t.text}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Interactive Floating AI Facilitator Panel */}
          <div className="hidden sm:block absolute -right-4 top-12 z-20 w-[166px] rounded-xl border border-[#E8E6E0] bg-white p-3 shadow-[0_10px_28px_rgba(34,34,34,0.08)]">
            <div className="flex items-center gap-1.5 pb-2 mb-2 border-b border-[#E8E6E0]">
              <Sparkles className="w-3.5 h-3.5 text-[#B5563A]" />
              <span className="text-xs font-semibold text-[#222222]">
                AI Facilitator
              </span>
            </div>

            <div className="space-y-1">
              {aiActions.map(({ id, icon: Icon, label }) => {
                const isActive =
                  (id === 'cluster' && clustered) ||
                  (id === 'diagram' && showQueueNode) ||
                  (id === 'summary' && showSummary)
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleAiAction(id)}
                    className={`w-full flex items-center gap-2 rounded-md px-1.5 py-1.5 text-[11.5px] font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#DCE9D9] text-[#1F4D3A]'
                        : 'text-[#333330] hover:bg-[#FAF8F4]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 text-[#1F4D3A] shrink-0" />
                    <span>{label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Mini AI Summary Popover */}
          {showSummary && (
            <div className="hidden sm:block absolute right-[162px] bottom-12 z-30 w-[220px] rounded-xl border border-[#DCE9D9] bg-white p-3 shadow-[0_10px_28px_rgba(34,34,34,0.12)]">
              <div className="flex items-center justify-between mb-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1F4D3A]">
                  <Sparkles className="w-3 h-3 text-[#B5563A]" />
                  Board Summary
                </span>
                <button
                  type="button"
                  onClick={() => setShowSummary(false)}
                  className="text-[#6B6B65] hover:text-[#222222] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <ul className="space-y-1 text-[10px] leading-snug text-[#444440]">
                <li>• <strong>Flow:</strong> User → Frontend → API → DB & Redis</li>
                <li>• <strong>Ideas:</strong> Analytics, rate limiting & expiry</li>
                <li>• <strong>Next:</strong> Sign up free to run real Gemini AI</li>
              </ul>
            </div>
          )}

          {/* Bottom-Right Zoom Pill (Working) */}
          <div className="absolute right-3 bottom-3 z-20 flex items-center gap-1.5 rounded-lg border border-[#E8E6E0] bg-white px-2 py-1 text-[11px] font-medium text-[#333330] shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => setZoom((z) => Math.max(70, z - 10))}
              className="p-0.5 text-[#6B6B65] hover:text-[#1F4D3A] cursor-pointer"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="w-9 text-center tabular-nums">{zoom}%</span>
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => setZoom((z) => Math.min(130, z + 10))}
              className="p-0.5 text-[#6B6B65] hover:text-[#1F4D3A] cursor-pointer"
            >
              <Plus className="w-3 h-3" />
            </button>
            <span className="h-3.5 w-px bg-[#E8E6E0]" />
            <button
              type="button"
              aria-label="Reset zoom"
              title="Reset zoom to 100%"
              onClick={() => setZoom(100)}
              className="p-0.5 text-[#6B6B65] hover:text-[#1F4D3A] cursor-pointer"
            >
              <Maximize2 className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Curved Forest Green Loop Arrow */}
      <svg
        viewBox="0 0 110 80"
        fill="none"
        className="hidden sm:block absolute left-14 -bottom-6 w-20 h-14 text-[#1F4D3A]"
        aria-hidden="true"
      >
        <path
          d="M10 68C48 70 60 40 48 34C38 29 36 52 58 46C74 42 86 24 94 12"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M84 15L94 11L96 22"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  )
}

export default HeroPreview
