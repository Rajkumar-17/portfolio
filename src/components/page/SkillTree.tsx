import { useMemo, useState } from 'react'
import type { SkillBranch } from '../../data/content'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

interface Props {
  branches: readonly SkillBranch[]
  rootLabel: string
  active: boolean
}

/* ---- Layout constants, in SVG user units ---- */
const VB_WIDTH = 340
const TRUNK_X = 34
const CHILD_X = 104
const ROOT_Y = 18
const BRANCH_GAP = 36
const CHILD_START = 28
const CHILD_STEP = 23
const TOOLTIP_W = 158

const accentColor: Record<SkillBranch['accent'], string> = {
  mana: '#A855F7',
  arcane: '#22D3EE',
  gold: '#FBBF24',
  ember: '#F0ABFC',
}

interface LaidOutNode {
  id: string
  label: string
  detail: string
  x: number
  y: number
  color: string
  /** Curve from the branch node to this leaf. */
  path: string
  order: number
}

interface LaidOutBranch {
  id: string
  label: string
  y: number
  color: string
  nodes: LaidOutNode[]
}

/** Greedy word wrap for SVG tooltip text, which has no automatic wrapping. */
function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word
    if (candidate.length > maxChars && line) {
      lines.push(line)
      line = word
    } else {
      line = candidate
    }
  }
  if (line) lines.push(line)
  return lines
}

/**
 * Node-graph skill tree.
 *
 * Drawn entirely in SVG so lines, nodes and labels scale together inside a page
 * whose width changes with the viewport. Connectors write themselves on arrival
 * and each node carries its own tooltip on hover or focus.
 */
export function SkillTree({ branches, rootLabel, active }: Props) {
  const reducedMotion = usePrefersReducedMotion()
  const [hovered, setHovered] = useState<string | null>(null)

  const { layout, height } = useMemo(() => {
    const result: LaidOutBranch[] = []
    let cursor = ROOT_Y + BRANCH_GAP
    let order = 0

    for (const branch of branches) {
      const color = accentColor[branch.accent]
      const branchY = cursor

      const nodes = branch.nodes.map((node, index) => {
        const y = branchY + CHILD_START + index * CHILD_STEP
        const midY = (branchY + y) / 2
        order += 1
        return {
          id: node.id,
          label: node.label,
          detail: node.detail,
          x: CHILD_X,
          y,
          color,
          path: `M ${TRUNK_X} ${branchY} C ${TRUNK_X} ${midY}, ${CHILD_X - 34} ${y}, ${CHILD_X} ${y}`,
          order,
        }
      })

      result.push({ id: branch.id, label: branch.label, y: branchY, color, nodes })
      const lastNode = nodes[nodes.length - 1]
      cursor = (lastNode ? lastNode.y : branchY) + BRANCH_GAP
    }

    return { layout: result, height: cursor }
  }, [branches])

  const trunkPath = `M ${TRUNK_X} ${ROOT_Y} L ${TRUNK_X} ${layout[layout.length - 1]?.y ?? ROOT_Y}`

  const drawStyle = (length: number, delay: number) =>
    active && !reducedMotion
      ? {
          strokeDasharray: length,
          strokeDashoffset: length,
          animation: `grim-draw 700ms ease-out ${delay}ms forwards`,
        }
      : undefined

  const tooltipFor = (node: LaidOutNode) => {
    const lines = wrapText(node.detail, 30)
    const boxH = 22 + lines.length * 11
    const flip = node.x + 40 + TOOLTIP_W > VB_WIDTH
    const boxX = flip ? node.x - TOOLTIP_W - 14 : node.x + 14
    const boxY = Math.max(2, node.y - boxH / 2)

    return (
      <g pointerEvents="none">
        <rect
          x={boxX}
          y={boxY}
          width={TOOLTIP_W}
          height={boxH}
          fill="#0A0718"
          fillOpacity={0.97}
          stroke={node.color}
          strokeOpacity={0.7}
          strokeWidth={0.8}
        />
        <text
          x={boxX + 8}
          y={boxY + 12}
          fill={node.color}
          fontSize={7}
          fontWeight={700}
          letterSpacing={1.2}
          className="font-system uppercase"
        >
          {node.label}
        </text>
        {lines.map((line, index) => (
          <text
            key={index}
            x={boxX + 8}
            y={boxY + 24 + index * 11}
            fill="#C4B5D8"
            fontSize={7.4}
            className="font-body"
          >
            {line}
          </text>
        ))}
      </g>
    )
  }

  const hoveredNode = layout.flatMap((branch) => branch.nodes).find((node) => node.id === hovered)

  return (
    <svg
      viewBox={`0 0 ${VB_WIDTH} ${height}`}
      width="100%"
      className="block h-auto w-full"
      role="list"
      aria-label={`${rootLabel} skill tree`}
    >
      {/* Trunk */}
      <path
        d={trunkPath}
        fill="none"
        stroke="#A855F7"
        strokeOpacity={0.4}
        strokeWidth={1.2}
        strokeLinecap="round"
        style={drawStyle(height, 0)}
      />

      {/* Root */}
      <g aria-hidden="true">
        <circle cx={TRUNK_X} cy={ROOT_Y} r={7} fill="#0A0718" stroke="#A855F7" strokeWidth={1.4} />
        <circle cx={TRUNK_X} cy={ROOT_Y} r={3} fill="#F0ABFC" />
        <text
          x={TRUNK_X + 14}
          y={ROOT_Y + 3.5}
          fill="#FFFFFF"
          fontSize={11}
          fontWeight={700}
          letterSpacing={2.6}
          className="font-display uppercase"
        >
          {rootLabel}
        </text>
      </g>

      {layout.map((branch) => (
        <g key={branch.id} role="listitem" aria-label={`${branch.label} branch`}>
          {/* Branch node */}
          <circle
            cx={TRUNK_X}
            cy={branch.y}
            r={5.5}
            fill="#0A0718"
            stroke={branch.color}
            strokeWidth={1.3}
            style={
              active && !reducedMotion
                ? { animation: `sigil-breathe ${4 + branch.y / 400}s ease-in-out infinite` }
                : undefined
            }
          />
          <text
            x={TRUNK_X + 12}
            y={branch.y + 3}
            fill={branch.color}
            fontSize={8.4}
            fontWeight={700}
            letterSpacing={2}
            className="font-system uppercase"
          >
            {branch.label}
          </text>

          <g role="list">
            {branch.nodes.map((node) => {
              const isOn = hovered === node.id
              return (
                <g key={node.id}>
                  <path
                    d={node.path}
                    fill="none"
                    stroke={node.color}
                    strokeOpacity={isOn ? 0.85 : 0.32}
                    strokeWidth={isOn ? 1.2 : 0.9}
                    style={drawStyle(120, 200 + node.order * 55)}
                  />
                  <g
                    role="listitem"
                    tabIndex={0}
                    aria-label={`${node.label}. ${node.detail}`}
                    className="cursor-help focus:outline-none"
                    onMouseEnter={() => setHovered(node.id)}
                    onMouseLeave={() => setHovered((id) => (id === node.id ? null : id))}
                    onFocus={() => setHovered(node.id)}
                    onBlur={() => setHovered((id) => (id === node.id ? null : id))}
                  >
                    {/* Generous invisible hit area */}
                    <rect
                      x={node.x - 8}
                      y={node.y - 10}
                      width={VB_WIDTH - node.x}
                      height={20}
                      fill="transparent"
                    />
                    {isOn ? (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={8}
                        fill="none"
                        stroke={node.color}
                        strokeOpacity={0.55}
                        strokeWidth={0.8}
                      />
                    ) : null}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isOn ? 4.4 : 3.4}
                      fill={isOn ? node.color : '#0A0718'}
                      stroke={node.color}
                      strokeWidth={1.1}
                      style={{ transition: reducedMotion ? 'none' : 'all 160ms ease-out' }}
                    />
                    <text
                      x={node.x + 11}
                      y={node.y + 3}
                      fill={isOn ? '#FFFFFF' : '#C4B5D8'}
                      fontSize={8.6}
                      letterSpacing={0.4}
                      className="font-body"
                    >
                      {node.label}
                    </text>
                  </g>
                </g>
              )
            })}
          </g>
        </g>
      ))}

      {hoveredNode ? tooltipFor(hoveredNode) : null}
    </svg>
  )
}
