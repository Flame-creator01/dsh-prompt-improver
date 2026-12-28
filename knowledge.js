/**
 * 提示词知识库（Host 侧共享模块）
 *
 * 读取 `knowledge/patterns.json`：一份由公开资料整理的资料库，
 * 包含原则（principles）、改写模式（modes）、技巧卡（cards）与来源（sources）。
 *
 * 本模块负责：
 *   - 模式的查询与校验
 *   - 「自动」模式的意图路由：用关键词信号给草稿打分，选出最合适的模式
 *   - 把模式规则与相关技巧卡拼成改写请求的系统提示
 *
 * 不发起任何网络请求：资料库随插件离线分发。
 */

import { readFileSync } from 'node:fs'

let cached = null

/** 读取并缓存资料库。文件缺失或损坏时返回空结构，插件仍能降级为通用改写。 */
export function loadKnowledge() {
  if (cached) return cached
  try {
    const raw = readFileSync(new URL('./knowledge/patterns.json', import.meta.url), 'utf8')
    const data = JSON.parse(raw)
    cached = {
      version: data.version ?? 1,
      updated: data.updated ?? '',
      principles: Array.isArray(data.principles) ? data.principles : [],
      sources: Array.isArray(data.sources) ? data.sources : [],
      modes: Array.isArray(data.modes) ? data.modes : [],
      cards: Array.isArray(data.cards) ? data.cards : [],
    }
  } catch {
    cached = { version: 0, updated: '', principles: [], sources: [], modes: [], cards: [] }
  }
  return cached
}

const norm = (s) => String(s ?? '').toLowerCase()

/** 把 mode.signals 归一化成 { q, w } 列表；字符串默认权重 3。 */
function signalsOf(mode) {
  const out = []
  for (const s of mode?.signals ?? []) {
    if (typeof s === 'string' && s.trim()) out.push({ q: s.trim().toLowerCase(), w: 3 })
    else if (s && typeof s === 'object' && typeof s.q === 'string' && s.q.trim()) {
      out.push({ q: s.q.trim().toLowerCase(), w: Number.isFinite(s.w) ? s.w : 3 })
    }
  }
  return out
}

// 明确的编辑指令本身就是任务，不应被资料里出现的 Python、SQL 等词抢走模式。
const EDIT_REQUEST = /润色|改写|重写|扩写|\b(?:proofread|rewrite|reword|paraphrase|polish)(?:s|ed|ing)?\b/i
// 英文信号按整词匹配；单数/复数和常见词形变化仍算命中（tests、refactoring、debugged）。
const signalPatterns = new Map()
function asciiSignalPattern(q) {
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  if (q === 'debug') return 'debug(?:s|ged|ging)?'
  if (q === 'run') return 'runs?|running|ran'
  return /[a-z0-9]$/.test(q) ? `${escaped}(?:s|es|ed|ing)?` : escaped
}

/** 统计一个信号在文本里的出现次数（缓存已编译的正则）。 */
function countSignal(text, q) {
  if (!q) return 0
  if (/^[\x00-\x7f]+$/.test(q)) {
    let re = signalPatterns.get(q)
    if (!re) {
      re = new RegExp(`(?<![a-z0-9_])${asciiSignalPattern(q)}(?![a-z0-9_])`, 'g')
      signalPatterns.set(q, re)
    }
    return (text.match(re) || []).length
  }
  let count = 0
  let i = 0
  while ((i = text.indexOf(q, i)) >= 0) { count += 1; i += q.length }
  return count
}

/**
 * 给草稿做意图路由。返回按得分降序排列的候选模式；没有任何信号命中时返回 general。
 * 只读、同步、无副作用，便于测试。
 */
export function routeMode(draft) {
  const kb = loadKnowledge()
  const text = norm(draft)
  const scores = []
  for (const mode of kb.modes) {
    if (mode.id === 'auto') continue
    const sigs = signalsOf(mode)
    if (sigs.length === 0) continue
    let score = 0
    const hits = []
    for (const { q, w } of sigs) {
      const n = countSignal(text, q)
      if (n > 0) {
        // 同一信号重复出现收益递减，避免一个词刷满全部分数。
        score += w + Math.min(2, n - 1) * 0.5
        hits.push(q)
      }
    }
    // 明确要求润色/改写时，技术名词只描述被改写的材料，不是任务领域。
    if (mode.id === 'writing' && EDIT_REQUEST.test(text)) score += 100
    scores.push({ id: mode.id, score, hits })
  }
  scores.sort((a, b) => b.score - a.score)
  if (scores.length === 0 || scores[0].score <= 0) {
    return { modeId: 'general', scores }
  }
  return { modeId: scores[0].id, scores }
}

/** 规范化请求的模式 id：未知值回退到 auto。 */
export function normalizeModeId(mode) {
  const kb = loadKnowledge()
  const id = typeof mode === 'string' ? mode.trim() : ''
  return kb.modes.some(m => m.id === id) ? id : 'auto'
}

/**
 * 根据请求的模式与草稿，给出本次改写的计划：
 *   requested：用户选择的模式（可能是 auto）
 *   resolved：实际套用的具体模式（auto 经路由后得到）
 *   cards：要注入系统提示的技巧卡对象
 */
export function planFor(draft, requestedMode) {
  const kb = loadKnowledge()
  const requested = normalizeModeId(requestedMode)
  let resolvedId
  let autoDetail = null
  if (requested === 'auto') {
    const routed = routeMode(draft)
    resolvedId = routed.modeId
    autoDetail = { candidates: routed.scores.slice(0, 3).map(s => ({ id: s.id, score: s.score })) }
  } else {
    resolvedId = requested
  }
  const mode = kb.modes.find(m => m.id === resolvedId) || kb.modes.find(m => m.id === 'general') || null
  const byId = new Map(kb.cards.map(c => [c.id, c]))
  const cardIds = Array.isArray(mode?.cards) ? mode.cards : []
  const cards = []
  for (const id of cardIds) {
    const card = byId.get(id)
    if (card) cards.push(card)
  }
  return { requested, resolvedId, mode, cards, autoDetail }
}

/** 面向浏览器的模式目录（不含内部信号词）。 */
export function listModes() {
  const kb = loadKnowledge()
  return kb.modes.map(m => ({
    id: m.id,
    label: m.label,
    summary: m.summary,
    when: m.when,
    isAuto: m.id === 'auto',
  }))
}

/** 资料库统计信息（插件管理页 / 调试用）。 */
export function knowledgeStats() {
  const kb = loadKnowledge()
  return {
    version: kb.version,
    updated: kb.updated,
    principles: kb.principles.length,
    modes: kb.modes.length,
    cards: kb.cards.length,
    sources: kb.sources.length,
  }
}

/**
 * 拼出本次改写的系统提示：通用规则 + 模式规则 + 技巧卡（每张卡的“怎么做”）。
 * @param {{ mode: any, cards: any[] }} plan
 * @param {string} basePrompt 通用改写规则（来自 index.js 的 SYSTEM_PROMPT）
 * @param {{ modeGuidance?: 'none' | 'focus' | 'rules' | 'full' }} [options]
 *   full：完整模式规则与骨架（深化）；rules：模式规则但不套整段骨架（标准）；focus：只给一句领域方向（轻改）；none：不注入模式指导。
 *   默认 full，保持直接调用时的原有行为。
 */
export function buildSystemPrompt(plan, basePrompt, options = {}) {
  const { mode, cards } = plan
  const modeGuidance = options.modeGuidance ?? 'full'
  const parts = [String(basePrompt ?? '')]
  if (mode && modeGuidance !== 'none') {
    parts.push('')
    parts.push(`【本次改写模式】${mode.label?.zh || mode.id}（${mode.id}）`)
    if (modeGuidance === 'full' || modeGuidance === 'rules') {
      parts.push('这个模式的要求（在不违背上面通用规则的前提下优先遵守）：')
      for (const rule of mode.rules || []) parts.push(`- ${rule}`)
      if (modeGuidance === 'full' && mode.skeleton) {
        parts.push('【专业提示词模板】深化档必须按以下分节结构输出，并把每一节写成针对原稿的具体内容；不能留空、省略或只照抄原句：')
        parts.push(mode.skeleton)
      }
    } else {
      parts.push('仅作为表达侧重的参考方向；不要把该领域所有要素都加进草稿：')
      parts.push(`- ${mode.summary?.zh || mode.summary || mode.when?.zh || mode.when || ''}`)
    }
  }
  const cardList = (cards || []).filter(Boolean)
  if (cardList.length > 0) {
    parts.push('')
    parts.push('【本次选用的技巧卡】按需参考，只采纳与当前草稿相关的做法，不要求逐条照做，也不能覆盖原稿要求。')
    for (const card of cardList) {
      const title = card.title?.zh || card.id
      const how = card.how || ''
      parts.push(`- ${title}：${how}`)
    }
  }
  return parts.join('\n')
}
