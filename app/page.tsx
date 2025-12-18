'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import {
  BarChart3,
  ChevronDown,
  Download,
  Zap,
  Brain,
  Database,
  Settings,
  DollarSign,
  TrendingUp,
  Info,
  RefreshCw
} from 'lucide-react'

// Types for Cost Breakdown
interface SetupCost {
  agents: number
  knowledgeBases: number
  tools: number
  raiCreation: number
  total: number
}

interface PerInteractionCost {
  retrieval: number
  memory: number
  tokens: number
  total: number
}

interface MonthlyCost {
  setupCosts: number
  perInteractionCosts: number
  estimatedInteractions: number
  total: number
}

interface ArchitectureComponent {
  id: string
  name: string
  type: 'agent' | 'kb' | 'tool'
  connections: string[]
}

interface ArchitectureData {
  components: ArchitectureComponent[]
  totalAgents: number
  totalKBs: number
  totalTools: number
}

interface CostData {
  setup: SetupCost
  perInteraction: PerInteractionCost
  monthly: MonthlyCost
  architecture: ArchitectureData
}

// Pricing constants (Lyzr pricing structure)
const LYZR_PRICING = {
  agents: {
    creation: 5,
    perMonth: 2
  },
  knowledgeBases: {
    creation: 10,
    perMonth: 5,
    storagePerGB: 1
  },
  tools: {
    creation: 3,
    perMonth: 1
  },
  retrieval: {
    perQuery: 0.02
  },
  memory: {
    storagePerMB: 0.01,
    baseMonthly: 5
  },
  tokens: {
    gpt5: 0.15,
    gptMini: 0.05,
    gptNano: 0.01
  },
  raiCreation: 50
}

// Sample architecture data
const SAMPLE_ARCHITECTURE: ArchitectureData = {
  components: [
    { id: 'agent1', name: 'Main Agent', type: 'agent', connections: ['kb1', 'tool1'] },
    { id: 'agent2', name: 'Research Agent', type: 'agent', connections: ['kb1', 'kb2'] },
    { id: 'kb1', name: 'Product KB', type: 'kb', connections: [] },
    { id: 'kb2', name: 'Documentation', type: 'kb', connections: [] },
    { id: 'tool1', name: 'API Tool', type: 'tool', connections: [] }
  ],
  totalAgents: 2,
  totalKBs: 2,
  totalTools: 1
}

// Calculate setup costs based on architecture
const calculateSetupCosts = (architecture: ArchitectureData): SetupCost => {
  const agentsCost = architecture.totalAgents * LYZR_PRICING.agents.creation
  const kbsCost = architecture.totalKBs * LYZR_PRICING.knowledgeBases.creation
  const toolsCost = architecture.totalTools * LYZR_PRICING.tools.creation
  const raiCost = LYZR_PRICING.raiCreation

  return {
    agents: agentsCost,
    knowledgeBases: kbsCost,
    tools: toolsCost,
    raiCreation: raiCost,
    total: agentsCost + kbsCost + toolsCost + raiCost
  }
}

// Calculate per-interaction costs
const calculatePerInteractionCosts = (model: string): PerInteractionCost => {
  let tokenCost = LYZR_PRICING.tokens.gpt5
  if (model === 'mini') tokenCost = LYZR_PRICING.tokens.gptMini
  if (model === 'nano') tokenCost = LYZR_PRICING.tokens.gptNano

  const retrieval = LYZR_PRICING.retrieval.perQuery * 5 // average 5 retrievals per interaction
  const memory = LYZR_PRICING.memory.baseMonthly / 1000 // per interaction cost
  const tokens = tokenCost * 100 // average 100 tokens per interaction

  return {
    retrieval: parseFloat(retrieval.toFixed(4)),
    memory: parseFloat(memory.toFixed(4)),
    tokens: parseFloat(tokens.toFixed(4)),
    total: parseFloat((retrieval + memory + tokens).toFixed(4))
  }
}

// Calculate monthly costs
const calculateMonthlyCosts = (
  architecture: ArchitectureData,
  model: string,
  interactions: number
): MonthlyCost => {
  const setupCosts = calculateSetupCosts(architecture)
  const perInteractionCost = calculatePerInteractionCosts(model)

  const monthlySetup =
    architecture.totalAgents * LYZR_PRICING.agents.perMonth +
    architecture.totalKBs * LYZR_PRICING.knowledgeBases.perMonth +
    architecture.totalTools * LYZR_PRICING.tools.perMonth +
    LYZR_PRICING.memory.baseMonthly

  const monthlyInteractions = perInteractionCost.total * interactions

  return {
    setupCosts: parseFloat(monthlySetup.toFixed(2)),
    perInteractionCosts: parseFloat(monthlyInteractions.toFixed(2)),
    estimatedInteractions: interactions,
    total: parseFloat((monthlySetup + monthlyInteractions).toFixed(2))
  }
}

// Architecture Diagram Component
function ArchitectureDiagram({ architecture }: { architecture: ArchitectureData }) {
  return (
    <Card className="h-full border-slate-700 bg-slate-800/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-blue-400">
          <Brain size={20} />
          Architecture Design
        </CardTitle>
        <CardDescription className="text-slate-400">
          {architecture.totalAgents} Agents · {architecture.totalKBs} KBs · {architecture.totalTools} Tools
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="relative w-full h-96 bg-slate-900 rounded-lg border border-slate-700 p-4 overflow-auto">
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 600 400"
            className="min-w-full min-h-full"
          >
            {/* Grid background */}
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="600" height="400" fill="url(#grid)" />

            {/* Draw connections */}
            {architecture.components.map((component) =>
              component.connections.map((targetId) => {
                const source = architecture.components.find((c) => c.id === component.id)
                const target = architecture.components.find((c) => c.id === targetId)
                if (!source || !target) return null

                const sourceX = (source.id.charCodeAt(0) % 3) * 150 + 100
                const sourceY = (source.id.charCodeAt(1) % 2) * 150 + 100
                const targetX = (target.id.charCodeAt(0) % 3) * 150 + 100
                const targetY = (target.id.charCodeAt(1) % 2) * 150 + 100

                return (
                  <line
                    key={`${component.id}-${targetId}`}
                    x1={sourceX}
                    y1={sourceY}
                    x2={targetX}
                    y2={targetY}
                    stroke="#0066ff"
                    strokeWidth="2"
                    opacity="0.6"
                  />
                )
              })
            )}

            {/* Draw components */}
            {architecture.components.map((component, idx) => {
              const x = (idx % 3) * 150 + 100
              const y = Math.floor(idx / 3) * 150 + 100
              const isAgent = component.type === 'agent'
              const isKB = component.type === 'kb'
              const isTool = component.type === 'tool'

              return (
                <g key={component.id}>
                  {isAgent && (
                    <circle cx={x} cy={y} r="40" fill="#0066ff" fillOpacity="0.2" stroke="#0066ff" strokeWidth="2" />
                  )}
                  {isKB && (
                    <rect
                      x={x - 35}
                      y={y - 35}
                      width="70"
                      height="70"
                      fill="#00cc88"
                      fillOpacity="0.2"
                      stroke="#00cc88"
                      strokeWidth="2"
                    />
                  )}
                  {isTool && (
                    <polygon
                      points={`${x},${y - 35} ${x + 35},${y + 20} ${x - 35},${y + 20}`}
                      fill="#ff6b35"
                      fillOpacity="0.2"
                      stroke="#ff6b35"
                      strokeWidth="2"
                    />
                  )}
                  <text
                    x={x}
                    y={y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="text-xs font-semibold fill-white"
                    style={{ pointerEvents: 'none' }}
                  >
                    {component.name}
                  </text>
                </g>
              )
            })}
          </svg>

          {/* Legend */}
          <div className="absolute bottom-2 left-2 text-xs space-y-1 bg-slate-900/80 p-2 rounded border border-slate-700">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span className="text-slate-300">Agent</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-emerald-500"></div>
              <span className="text-slate-300">KB</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-orange-500"></div>
              <span className="text-slate-300">Tool</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Cost Breakdown Component
function CostBreakdown({ costs, model }: { costs: CostData; model: string }) {
  const modelLabels = {
    'gpt5': 'GPT-5',
    'mini': 'GPT-Mini',
    'nano': 'GPT-Nano'
  }

  return (
    <div className="space-y-4 h-full overflow-auto">
      {/* Setup Costs Card */}
      <Card className="border-slate-700 bg-slate-800/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-400 text-lg">
            <Settings size={18} />
            Setup Costs (One-Time)
          </CardTitle>
          <CardDescription className="text-slate-400">Initial deployment expenses</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-700/50 p-3 rounded-lg">
              <div className="text-xs text-slate-400 mb-1">Agents</div>
              <div className="text-xl font-bold text-emerald-400">${costs.setup.agents.toFixed(2)}</div>
              <div className="text-xs text-slate-500">{costs.architecture.totalAgents} agents</div>
            </div>
            <div className="bg-slate-700/50 p-3 rounded-lg">
              <div className="text-xs text-slate-400 mb-1">Knowledge Bases</div>
              <div className="text-xl font-bold text-emerald-400">${costs.setup.knowledgeBases.toFixed(2)}</div>
              <div className="text-xs text-slate-500">{costs.architecture.totalKBs} KBs</div>
            </div>
            <div className="bg-slate-700/50 p-3 rounded-lg">
              <div className="text-xs text-slate-400 mb-1">Tools</div>
              <div className="text-xl font-bold text-emerald-400">${costs.setup.tools.toFixed(2)}</div>
              <div className="text-xs text-slate-500">{costs.architecture.totalTools} tools</div>
            </div>
            <div className="bg-slate-700/50 p-3 rounded-lg">
              <div className="text-xs text-slate-400 mb-1">RAI Creation</div>
              <div className="text-xl font-bold text-emerald-400">${costs.setup.raiCreation.toFixed(2)}</div>
              <div className="text-xs text-slate-500">One-time setup</div>
            </div>
          </div>
          <Separator className="bg-slate-700" />
          <div className="flex justify-between items-center">
            <span className="font-semibold text-slate-200">Total Setup Cost</span>
            <span className="text-2xl font-bold text-blue-400">${costs.setup.total.toFixed(2)}</span>
          </div>
        </CardContent>
      </Card>

      {/* Per-Interaction Costs Card */}
      <Card className="border-slate-700 bg-slate-800/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-400 text-lg">
            <Zap size={18} />
            Per-Interaction Costs ({modelLabels[model as keyof typeof modelLabels]})
          </CardTitle>
          <CardDescription className="text-slate-400">Cost per user interaction</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-700/50 p-3 rounded-lg">
              <div className="text-xs text-slate-400 mb-1">Retrieval</div>
              <div className="text-lg font-bold text-amber-400">${costs.perInteraction.retrieval.toFixed(4)}</div>
            </div>
            <div className="bg-slate-700/50 p-3 rounded-lg">
              <div className="text-xs text-slate-400 mb-1">Memory</div>
              <div className="text-lg font-bold text-amber-400">${costs.perInteraction.memory.toFixed(4)}</div>
            </div>
            <div className="bg-slate-700/50 p-3 rounded-lg">
              <div className="text-xs text-slate-400 mb-1">Tokens</div>
              <div className="text-lg font-bold text-amber-400">${costs.perInteraction.tokens.toFixed(4)}</div>
            </div>
          </div>
          <Separator className="bg-slate-700" />
          <div className="flex justify-between items-center">
            <span className="font-semibold text-slate-200">Per Interaction</span>
            <span className="text-xl font-bold text-amber-400">${costs.perInteraction.total.toFixed(4)}</span>
          </div>
        </CardContent>
      </Card>

      {/* Monthly Estimate Card */}
      <Card className="border-slate-700 bg-slate-800/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-400 text-lg">
            <TrendingUp size={18} />
            Monthly Estimate
          </CardTitle>
          <CardDescription className="text-slate-400">Projected monthly costs</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <div className="text-sm text-slate-400">Monthly Infrastructure</div>
            <div className="text-xl font-bold text-green-400">${costs.monthly.setupCosts.toFixed(2)}</div>
          </div>

          <div className="space-y-3 mt-4">
            <div className="text-sm text-slate-400">Monthly Interactions</div>
            <div className="flex items-center gap-2">
              <Slider
                value={[costs.monthly.estimatedInteractions]}
                min={100}
                max={10000}
                step={100}
                onValueChange={(value) => {
                  // This will be handled by parent component
                }}
                className="flex-1"
              />
              <span className="text-sm font-semibold text-slate-300 min-w-fit">
                {costs.monthly.estimatedInteractions.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="text-sm text-slate-400 mt-3">
            ({costs.monthly.estimatedInteractions.toLocaleString()} interactions ×{' '}
            ${costs.perInteraction.total.toFixed(4)})
          </div>
          <div className="text-xl font-bold text-green-400">${costs.monthly.perInteractionCosts.toFixed(2)}</div>

          <Separator className="bg-slate-700 my-3" />

          <div className="flex justify-between items-center bg-slate-900/50 p-3 rounded-lg">
            <span className="font-semibold text-slate-200">Total Monthly Cost</span>
            <div className="text-right">
              <div className="text-xs text-slate-400 mb-1">Est. Monthly</div>
              <div className="text-3xl font-bold text-blue-400">${costs.monthly.total.toFixed(2)}</div>
            </div>
          </div>

          <div className="text-xs text-slate-400 mt-3 p-2 bg-slate-900/30 rounded">
            First month: ${(costs.setup.total + costs.monthly.total).toFixed(2)} (includes one-time setup)
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Pricing Reference Component
function PricingReference() {
  return (
    <Collapsible defaultOpen={false} className="w-full">
      <CollapsibleTrigger asChild>
        <Button
          variant="outline"
          className="w-full border-slate-700 bg-slate-800/50 hover:bg-slate-700/50 text-slate-200 justify-between"
        >
          <div className="flex items-center gap-2">
            <BarChart3 size={16} />
            <span>Lyzr Pricing Reference</span>
          </div>
          <ChevronDown size={16} />
        </Button>
      </CollapsibleTrigger>

      <CollapsibleContent className="mt-2 p-4 bg-slate-800/50 border border-slate-700 rounded-lg">
        <ScrollArea className="h-96 pr-4">
          <div className="space-y-4 text-sm text-slate-300">
            <div>
              <h3 className="font-semibold text-slate-200 mb-2">Agents</h3>
              <div className="space-y-1 text-xs bg-slate-900/50 p-2 rounded">
                <div>Creation: ${LYZR_PRICING.agents.creation}/agent</div>
                <div>Monthly: ${LYZR_PRICING.agents.perMonth}/agent</div>
              </div>
            </div>

            <Separator className="bg-slate-700" />

            <div>
              <h3 className="font-semibold text-slate-200 mb-2">Knowledge Bases</h3>
              <div className="space-y-1 text-xs bg-slate-900/50 p-2 rounded">
                <div>Creation: ${LYZR_PRICING.knowledgeBases.creation}/KB</div>
                <div>Monthly: ${LYZR_PRICING.knowledgeBases.perMonth}/KB</div>
                <div>Storage: ${LYZR_PRICING.knowledgeBases.storagePerGB}/GB</div>
              </div>
            </div>

            <Separator className="bg-slate-700" />

            <div>
              <h3 className="font-semibold text-slate-200 mb-2">Tools</h3>
              <div className="space-y-1 text-xs bg-slate-900/50 p-2 rounded">
                <div>Creation: ${LYZR_PRICING.tools.creation}/tool</div>
                <div>Monthly: ${LYZR_PRICING.tools.perMonth}/tool</div>
              </div>
            </div>

            <Separator className="bg-slate-700" />

            <div>
              <h3 className="font-semibold text-slate-200 mb-2">Retrieval & Processing</h3>
              <div className="space-y-1 text-xs bg-slate-900/50 p-2 rounded">
                <div>Per Query: ${LYZR_PRICING.retrieval.perQuery}</div>
                <div>Memory Base: ${LYZR_PRICING.memory.baseMonthly}/month</div>
              </div>
            </div>

            <Separator className="bg-slate-700" />

            <div>
              <h3 className="font-semibold text-slate-200 mb-2">Tokens (Per 100 Tokens)</h3>
              <div className="space-y-1 text-xs bg-slate-900/50 p-2 rounded">
                <div>GPT-5: ${LYZR_PRICING.tokens.gpt5}</div>
                <div>GPT-Mini: ${LYZR_PRICING.tokens.gptMini}</div>
                <div>GPT-Nano: ${LYZR_PRICING.tokens.gptNano}</div>
              </div>
            </div>

            <Separator className="bg-slate-700" />

            <div>
              <h3 className="font-semibold text-slate-200 mb-2">RAI Creation</h3>
              <div className="space-y-1 text-xs bg-slate-900/50 p-2 rounded">
                <div>One-time: ${LYZR_PRICING.raiCreation}</div>
              </div>
            </div>
          </div>
        </ScrollArea>
      </CollapsibleContent>
    </Collapsible>
  )
}

// Main Page Component
export default function CreditCalculatorPage() {
  const [problemStatement, setProblemStatement] = useState('')
  const [selectedModel, setSelectedModel] = useState('gpt5')
  const [interactionCount, setInteractionCount] = useState(1000)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [architecture, setArchitecture] = useState<ArchitectureData>(SAMPLE_ARCHITECTURE)
  const [showSampleData, setShowSampleData] = useState(true)

  // Calculate costs based on current state
  const costs = useMemo<CostData>(() => {
    const setup = calculateSetupCosts(architecture)
    const perInteraction = calculatePerInteractionCosts(selectedModel)
    const monthly = calculateMonthlyCosts(architecture, selectedModel, interactionCount)

    return {
      setup,
      perInteraction,
      monthly,
      architecture
    }
  }, [architecture, selectedModel, interactionCount])

  const handleAnalyze = async () => {
    if (!problemStatement.trim()) {
      setError('Please enter a problem statement')
      return
    }

    setLoading(true)
    setError(null)
    setShowSampleData(false)

    try {
      // Call the Cost Calculator Manager agent
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent_id: '694469c878787390cded74e0', // Cost Calculator Manager
          message: `Analyze this problem and design an optimal Lyzr architecture with cost estimates: "${problemStatement}"`,
          user_id: 'calculator-user',
          session_id: `session-${Date.now()}`
        })
      })

      const data = await response.json()

      if (data.success && data.response) {
        // Update architecture and costs based on agent response
        // For now, we'll keep the sample architecture and let the agent guide updates
        const agentResponse = data.response

        // If agent provides architecture data, update it
        if (
          agentResponse.result &&
          agentResponse.result.data &&
          agentResponse.result.data.architecture
        ) {
          setArchitecture(agentResponse.result.data.architecture)
        }

        // Reset interactions to default for new calculation
        setInteractionCount(1000)
      } else {
        setError('Failed to analyze problem statement. Using sample data.')
      }
    } catch (err) {
      setError('Error calling analysis service. Using sample data.')
      console.error('Analysis error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleExportPDF = () => {
    // Generate PDF content
    const pdfContent = `
LYZR CREDIT COST CALCULATOR - ESTIMATE

Problem Statement:
${problemStatement || 'Sample Problem: Build an AI assistant for customer support'}

=== ARCHITECTURE ===
Agents: ${architecture.totalAgents}
Knowledge Bases: ${architecture.totalKBs}
Tools: ${architecture.totalTools}

=== SETUP COSTS (ONE-TIME) ===
Agents: $${costs.setup.agents.toFixed(2)}
Knowledge Bases: $${costs.setup.knowledgeBases.toFixed(2)}
Tools: $${costs.setup.tools.toFixed(2)}
RAI Creation: $${costs.setup.raiCreation.toFixed(2)}
Total: $${costs.setup.total.toFixed(2)}

=== PER-INTERACTION COSTS ===
Model: ${selectedModel.toUpperCase()}
Retrieval: $${costs.perInteraction.retrieval.toFixed(4)}
Memory: $${costs.perInteraction.memory.toFixed(4)}
Tokens: $${costs.perInteraction.tokens.toFixed(4)}
Total per interaction: $${costs.perInteraction.total.toFixed(4)}

=== MONTHLY ESTIMATE ===
Monthly interactions: ${costs.monthly.estimatedInteractions.toLocaleString()}
Monthly infrastructure: $${costs.monthly.setupCosts.toFixed(2)}
Monthly interactions cost: $${costs.monthly.perInteractionCosts.toFixed(2)}
Total monthly: $${costs.monthly.total.toFixed(2)}

First month total (with setup): $${(costs.setup.total + costs.monthly.total).toFixed(2)}

Generated: ${new Date().toISOString()}
`

    // Create and download file
    const element = document.createElement('a')
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(pdfContent))
    element.setAttribute('download', `lyzr-cost-estimate-${Date.now()}.txt`)
    element.style.display = 'none'
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-slate-50">
      {/* Header */}
      <div className="sticky top-0 z-40 border-b border-slate-700 bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <DollarSign size={20} className="text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Lyzr Cost Calculator</h1>
                <p className="text-sm text-slate-400">Design architectures & estimate costs</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={handleExportPDF}
                variant="outline"
                size="sm"
                className="border-slate-700 bg-slate-800/50 hover:bg-slate-700/50"
              >
                <Download size={16} className="mr-2" />
                Export
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-4 space-y-6">
        {/* Input Section */}
        <Card className="border-slate-700 bg-slate-800/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-400">
              <Brain size={20} />
              Define Your Problem
            </CardTitle>
            <CardDescription className="text-slate-400">
              Describe what you want to build with Lyzr
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="problem" className="text-slate-200">
                Problem Statement
              </Label>
              <Textarea
                id="problem"
                placeholder="E.g., Build an AI assistant that answers customer support questions by searching our product documentation and knowledge base..."
                value={problemStatement}
                onChange={(e) => setProblemStatement(e.target.value)}
                className="min-h-24 resize-none bg-slate-900 border-slate-700 text-slate-50 placeholder:text-slate-500"
              />
              <div className="flex justify-between items-center text-xs text-slate-400">
                <span>Describe your use case in detail</span>
                <span>{problemStatement.length} characters</span>
              </div>
            </div>

            {error && (
              <div className="bg-red-900/20 border border-red-800 rounded-lg p-3 flex items-start gap-2">
                <Info size={16} className="text-red-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-red-300">{error}</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="model" className="text-slate-200">
                  AI Model
                </Label>
                <Select value={selectedModel} onValueChange={setSelectedModel}>
                  <SelectTrigger className="bg-slate-900 border-slate-700 text-slate-50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-slate-700">
                    <SelectItem value="gpt5">GPT-5</SelectItem>
                    <SelectItem value="mini">GPT-Mini</SelectItem>
                    <SelectItem value="nano">GPT-Nano</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-slate-400">More capable = Higher cost</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="interactions" className="text-slate-200">
                  Monthly Interactions
                </Label>
                <Input
                  id="interactions"
                  type="number"
                  min="100"
                  max="10000"
                  step="100"
                  value={interactionCount}
                  onChange={(e) => setInteractionCount(Math.max(100, Math.min(10000, parseInt(e.target.value) || 100)))}
                  className="bg-slate-900 border-slate-700 text-slate-50"
                />
                <p className="text-xs text-slate-400">Estimated user interactions</p>
              </div>

              <div className="flex items-end">
                <Button
                  onClick={handleAnalyze}
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                >
                  {loading ? (
                    <>
                      <RefreshCw size={16} className="mr-2 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Zap size={16} className="mr-2" />
                      Analyze & Calculate
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results Section */}
        {showSampleData && (
          <div className="bg-blue-900/20 border border-blue-800 rounded-lg p-4 flex items-start gap-2">
            <Info size={16} className="text-blue-400 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm text-blue-300 font-semibold">Showing Sample Data</p>
              <p className="text-xs text-blue-400 mt-1">
                Enter a problem statement and click "Analyze & Calculate" to see personalized architecture and cost estimates.
              </p>
            </div>
          </div>
        )}

        {/* Architecture & Costs Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Architecture Diagram */}
          <div className="lg:col-span-1">
            <ArchitectureDiagram architecture={architecture} />
          </div>

          {/* Right: Cost Breakdown */}
          <div className="lg:col-span-2">
            <CostBreakdown costs={costs} model={selectedModel} />
          </div>
        </div>

        {/* Pricing Reference */}
        <div>
          <PricingReference />
        </div>

        {/* Footer Info */}
        <Card className="border-slate-700 bg-slate-800/50">
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="flex items-start gap-3">
                <Zap size={16} className="text-blue-400 mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-slate-200">Real-time Calculations</p>
                  <p className="text-slate-400 text-xs mt-1">Costs update instantly as you adjust parameters</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Database size={16} className="text-blue-400 mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-slate-200">Architecture Design</p>
                  <p className="text-slate-400 text-xs mt-1">AI-optimized architecture recommendations</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <TrendingUp size={16} className="text-blue-400 mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-slate-200">Monthly Estimates</p>
                  <p className="text-slate-400 text-xs mt-1">Project costs based on usage patterns</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
