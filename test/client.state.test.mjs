/**
 * 轻量 hooks 运行时模拟器：让 OptimizerButton / OptimizerPanel 里的 useState / useRef /
 * useCallback / useEffect 能真实工作，从而测试状态机（busy → result → replace → undo、
 * cancel、error、stale）。
 *
 * 不是 React 的完整实现：每个组件实例按调用路径拥有自己的 hooks 列表，状态更新会
 * 安排一次整树重渲染；effect 在依赖变化时先跑旧 cleanup 再跑新的。
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

// ---------- 最简 hooks 运行时 ----------
function createRuntime() {
  const instances = new Map()   // path -> { hooks: [], component }
  let pendingEffects = []       // { path, index, deps, fn, prevCleanup }
  let currentPath = null
  let cursor = 0
  let scheduled = false
  let rootComponent = null
  let rootProps = null

  const createElement = (type, props, ...children) => ({ type, props: props || {}, children })
  const Fragment = Symbol('Fragment')

  function depsChanged(a, b) {
    if (!a || !b) return true
    return a.length !== b.length || a.some((v, k) => !Object.is(v, b[k]))
  }
  function stateAt(path) {
    let inst = instances.get(path)
    if (!inst) { inst = { hooks: [], component: null }; instances.set(path, inst) }
    return inst
  }
  function useState(init) {
    const inst = stateAt(currentPath)
    const i = cursor++
    if (!(i in inst.hooks)) inst.hooks[i] = typeof init === 'function' ? init() : init
    const set = (v) => {
      const next = typeof v === 'function' ? v(inst.hooks[i]) : v
      if (!Object.is(next, inst.hooks[i])) {
        inst.hooks[i] = next
        scheduleRerender()
      }
    }
    return [inst.hooks[i], set]
  }
  function useRef(init) {
    const inst = stateAt(currentPath)
    const i = cursor++
    if (!(i in inst.hooks)) inst.hooks[i] = { current: init }
    return inst.hooks[i]
  }
  function useCallback(fn, deps) {
    const inst = stateAt(currentPath)
    const i = cursor++
    const prev = inst.hooks[i]
    if (!prev || depsChanged(prev.deps, deps)) inst.hooks[i] = { fn, deps }
    return inst.hooks[i].fn
  }
  function useEffect(fn, deps) {
    const inst = stateAt(currentPath)
    const i = cursor++
    const prev = inst.hooks[i]
    if (!prev || deps === undefined || depsChanged(prev.deps, deps)) {
      pendingEffects.push({ path: currentPath, index: i, deps, fn, prevCleanup: prev?.cleanup })
    }
  }

  function scheduleRerender() {
    if (scheduled) return
    scheduled = true
    queueMicrotask(() => { scheduled = false; render() })
  }

  // 渲染一棵 vnode 树：函数组件用各自路径的 hooks 渲染；返回纯描述树（含函数组件的产出）。
  function resolve(node, path) {
    if (node == null || typeof node !== 'object') return node
    if (Array.isArray(node)) return node.map((n, i) => resolve(n, `${path}[${i}]`))
    if (node.type === Fragment) return { type: Fragment, props: node.props, children: (node.children || []).map((c, i) => resolve(c, `${path}.f${i}`)) }
    if (typeof node.type === 'function') {
      const prevPath = currentPath
      const prevCursor = cursor
      currentPath = path
      cursor = 0
      stateAt(path).component = node.type
      let out
      try {
        out = node.type(node.props)
      } finally {
        currentPath = prevPath
        cursor = prevCursor
      }
      return { type: node.type, props: node.props, component: true, output: resolve(out, `${path}>`) }
    }
    // 宿主元素：展开 children
    return { type: node.type, props: node.props, children: (node.children || []).map((c, i) => resolve(c, `${path}.c${i}`)) }
  }

  function render() {
    pendingEffects = []
    // 根组件自身也走同样的 hooks 路径机制：每次渲染前把 cursor 与路径归零。
    cursor = 0
    currentPath = 'root'
    let tree
    try {
      tree = resolve(rootComponent(rootProps), 'root')
    } finally {
      currentPath = null
    }
    // 重渲染时也要运行残留的 cleanup ？简化处理：只处理本次收集的 effect。
    for (const entry of pendingEffects) {
      if (typeof entry.prevCleanup === 'function') {
        try { entry.prevCleanup() } catch { /* ignore */ }
      }
      const ret = entry.fn()
      const inst = stateAt(entry.path)
      inst.hooks[entry.index] = { deps: entry.deps, cleanup: typeof ret === 'function' ? ret : undefined }
    }
    return tree
  }

  const runtime = {
    createElement, Fragment, useState, useRef, useCallback, useEffect,
    mount(component, props) {
      rootComponent = component
      rootProps = props
      return render()
    },
    rerender(props) {
      if (props) rootProps = props
      return render()
    },
    unmount() {
      for (const inst of instances.values()) {
        for (const h of inst.hooks) {
          if (h && typeof h.cleanup === 'function') { try { h.cleanup() } catch { /* ignore */ } }
        }
      }
      instances.clear()
      rootComponent = null
    },
  }
  return runtime
}

// ---------- 浏览器壳 ----------
const runtime = createRuntime()
let loadedSpec
globalThis.window = {
  innerWidth: 1280, innerHeight: 900,
  addEventListener() {}, removeEventListener() {},
  __ModuleLoader__: { load(spec) { loadedSpec = spec } },
}
globalThis.document = {
  documentElement: { lang: 'zh-CN', addEventListener() {}, removeEventListener() {} },
  body: {},
  _listeners: {},
  addEventListener(type, fn) { (this._listeners[type] ||= new Set()).add(fn) },
  removeEventListener(type, fn) { this._listeners[type]?.delete(fn) },
  dispatch(type, event) { for (const fn of this._listeners[type] || []) fn(event) },
  activeElement: null,
}
globalThis.MutationObserver = class { observe() {} disconnect() {} }
// 浏览器里存在、Node 测试里缺失：面板/菜单的 pointerdown 判定会用到 instanceof Node
globalThis.Node = class Node {}

const src = readFileSync(join(ROOT, 'client.js'), 'utf8')
new Function('window', src)(globalThis.window)
const moduleExports = loadedSpec.factory((name) => {
  if (name === 'react') return runtime
  if (name === 'react-dom') return { createPortal: (node) => node }
  throw new Error(`unexpected require: ${name}`)
})

// 收集注册的 slot 组件
let registered = null
const ctx = {
  get() { return undefined },
  effect(fn) { return fn() },
  slots: {
    inject(key, cb) { cb() },
    register(options, component) { registered = { options, component }; return () => {} },
  },
}
moduleExports.apply(ctx)
assert.ok(registered)
assert.equal(registered.options.id, 'prompt-optimizer')

const Wrapper = registered.component
const element = Wrapper({ sessionId: 's1', useInput: () => {}, inputActions: {} })
const Button = element.type
assert.equal(typeof Button, 'function')

// ---------- 可控的宿主环境 ----------
let currentDraft = '帮我写个周报'
const fetchCalls = []
let pendingRequest = null

globalThis.fetch = (url, init) => {
  fetchCalls.push({ url, init, body: JSON.parse(init.body) })
  if (url.endsWith('/cancel')) {
    return Promise.resolve({ ok: true, json: async () => ({ type: 'server-response', result: { ok: true, value: true } }) })
  }
  if (url.endsWith('/modes')) {
    // 模式目录：直接应答，不算作未决的 optimize 请求
    fetchCalls.pop()
    return Promise.resolve({
      ok: true,
      json: async () => ({
        type: 'server-response',
        result: { ok: true, value: { models: [], modes: [
          { id: 'auto', label: { zh: '自动', en: 'Auto' }, isAuto: true },
          { id: 'general', label: { zh: '通用', en: 'General' } },
          { id: 'coding', label: { zh: '编码', en: 'Coding' } },
          { id: 'writing', label: { zh: '写作', en: 'Writing' } },
          { id: 'analysis', label: { zh: '分析', en: 'Analysis' } },
        ], intensities: [
          { id: 'light', label: { zh: '轻改', en: 'Light' }, maxRatio: 1.6 },
          { id: 'standard', label: { zh: '标准', en: 'Standard' }, maxRatio: 2.2 },
          { id: 'deep', label: { zh: '深化', en: 'Thorough' }, maxRatio: 4.0 },
        ], knowledge: { cards: 22, modes: 8, sources: 17 } } },
      }),
    })
  }
  const signal = init.signal
  return new Promise((resolve, reject) => {
    if (signal) {
      signal.addEventListener('abort', () => {
        const err = new Error('Aborted'); err.name = 'AbortError'
        reject(err)
      }, { once: true })
    }
    pendingRequest = { resolve, reject }
  })
}

function renderWith(draft) {
  currentDraft = draft
  return runtime.mount(Button, {
    sessionId: 's1',
    subscribeLang: () => () => {},
    useInput: (sel) => sel({ draft: currentDraft, phase: 'plain', draftRev: 1 }),
    inputActions: {
      setDraft(v) { currentDraft = v; runtime.rerender() },
      persistDraft() {},
      submit() { throw new Error('must never auto-submit') },
    },
  })
}

/** 深度遍历已解析的树；函数组件节点用 output 继续。 */
function walk(node, visit) {
  if (!node || typeof node !== 'object') return
  if (Array.isArray(node)) { node.forEach(n => walk(n, visit)); return }
  visit(node)
  if (node.component && node.output !== undefined) walk(node.output, visit)
  if (node.children) for (const c of node.children) walk(c, visit)
}
function find(node, predicate) {
  let found = null
  walk(node, n => { if (!found && n && !n.component && predicate(n)) found = n })
  return found
}
function textOf(node) {
  if (node == null) return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join('')
  const parts = []
  if (node.component && node.output !== undefined) parts.push(textOf(node.output))
  if (node.children) parts.push(node.children.map(textOf).join(''))
  return parts.join('')
}
const byPanel = tree => find(tree, n => n.props && n.props['data-prompt-optimizer-panel'])
const triggerOf = tree => find(tree, n => n.type === 'button' && n.props && n.props['data-prompt-optimizer-trigger'])
const btnByText = (panel, text) => find(panel, n => n.type === 'button' && textOf(n).trim() === text)
const wait = (ms = 10) => new Promise(r => setTimeout(r, ms))
const respond = (value) => pendingRequest.resolve({
  ok: true, json: async () => ({ type: 'server-response', result: { ok: true, value } }),
})

// 1) 初始渲染：idle 按钮
let tree = renderWith('帮我写个周报')
let trigger = triggerOf(tree)
assert.ok(trigger, 'trigger button rendered')
assert.equal(trigger.props.disabled, undefined)
assert.equal(textOf(trigger).includes('优化提示词'), true)
assert.equal(byPanel(tree), null, '面板初始关闭')

// 2) 点击触发：进入 busy，发出 optimize 请求
trigger.props.onClick()
await wait()
tree = runtime.rerender()
assert.equal(fetchCalls.length, 1, 'one optimize request')
assert.ok(fetchCalls[0].url.includes('/api/promptOptimizer/optimize'))
assert.equal(fetchCalls[0].body.payload.args.draft, '帮我写个周报')
assert.equal(fetchCalls[0].body.payload.args.sessionId, 's1')
trigger = triggerOf(tree)
assert.equal(trigger.props['aria-busy'], 'true')
assert.equal(textOf(trigger).includes('优化中'), true)
let panel = byPanel(tree)
assert.equal(panel.props['data-prompt-optimizer-panel'], 'busy')
assert.match(textOf(panel), /正在优化/)
assert.ok(btnByText(panel, '取消'), 'busy panel has cancel')
// busy 时点触发按钮不重复请求
trigger.props.onClick()
await wait()
assert.equal(fetchCalls.length, 1, 'no duplicate request while busy')

// 3) 请求成功：进入 result，显示原文/优化后/字数/模型
respond({ ok: true, prompt: '请根据本周工作内容，写一份给团队的周报。', model: { provider: 'workbuddy', model: 'deepseek-v4.1-flash' } })
await wait(20)
tree = runtime.rerender()
panel = byPanel(tree)
assert.equal(panel.props['data-prompt-optimizer-panel'], 'result')
const panelText = textOf(panel)
assert.match(panelText, /原文/)
assert.match(panelText, /优化后/)
assert.match(panelText, /帮我写个周报/)
assert.match(panelText, /请根据本周工作内容/)
assert.match(panelText, /字符：6 → 20/)
assert.match(panelText, /workbuddy \/ deepseek-v4.1-flash/)
const replaceBtn = find(panel, n => n.type === 'button' && n.props && n.props['data-opt-action'] === 'replace')
assert.ok(replaceBtn, 'replace button present')

// 4) 点「替换草稿」：draft 变为优化结果，面板变 replaced，有撤销
replaceBtn.props.onClick()
await wait(20)
tree = runtime.rerender()
assert.equal(currentDraft, '请根据本周工作内容，写一份给团队的周报。', 'draft replaced')
panel = byPanel(tree)
assert.equal(panel.props['data-prompt-optimizer-panel'], 'replaced')
assert.match(textOf(panel), /已替换草稿/)
const undoBtn = btnByText(panel, '撤销')
assert.ok(undoBtn, 'undo button present')

// 5) 点「撤销」：draft 恢复原文，面板变 undone
undoBtn.props.onClick()
await wait(20)
tree = runtime.rerender()
assert.equal(currentDraft, '帮我写个周报', 'draft restored')
panel = byPanel(tree)
assert.equal(panel.props['data-prompt-optimizer-panel'], 'undone')
assert.match(textOf(panel), /已恢复原草稿/)
assert.equal(fetchCalls.length, 1, 'no extra requests')

// 6) 关闭后再次点击：发新请求；在 busy 中点「取消」：请求被 abort，面板关闭回到 idle
btnByText(panel, '关闭').props.onClick()
await wait()
tree = runtime.rerender()
assert.equal(byPanel(tree), null, 'panel closed')
trigger = triggerOf(tree)
trigger.props.onClick()
await wait()
tree = runtime.rerender()
assert.equal(fetchCalls.length, 2, 'second optimize request sent')
panel = byPanel(tree)
assert.equal(panel.props['data-prompt-optimizer-panel'], 'busy')
const cancelBtn = btnByText(panel, '取消')
assert.ok(cancelBtn)
cancelBtn.props.onClick()
await wait(20)
tree = runtime.rerender()
assert.equal(byPanel(tree), null, 'panel closed after cancel')
assert.ok(fetchCalls.some(c => c.url.includes('/api/promptOptimizer/cancel')), 'Host cancel requested')
trigger = triggerOf(tree)
assert.notEqual(trigger.props['aria-busy'], 'true', 'no longer busy after cancel')
// 卸载清理已检查过；取消后可以再次点击发起
trigger.props.onClick()
await wait()
tree = runtime.rerender()
assert.equal(fetchCalls.filter(c => c.url.includes('/optimize')).length, 3, 'can start again after cancel')
panel = byPanel(tree)
assert.equal(panel.props['data-prompt-optimizer-panel'], 'busy')

// 7) 错误路径：Host 返回业务错误 -> error 面板，含本地化文案与重试
respond({ ok: false, code: 'no-model', message: '还没有可用的模型，请先在模型选择器里选一个模型。' })
await wait(20)
tree = runtime.rerender()
panel = byPanel(tree)
assert.equal(panel.props['data-prompt-optimizer-panel'], 'error')
assert.match(textOf(panel), /还没有可用的模型/)
const retryBtn = btnByText(panel, '重试')
assert.ok(retryBtn, 'retry button on error')
retryBtn.props.onClick()
await wait()
assert.equal(fetchCalls.filter(c => c.url.includes('/optimize')).length, 4, 'retry issued new request')
respond({ ok: false, code: 'timeout', message: '优化超时，请稍后重试。' })
await wait(20)
tree = runtime.rerender()
panel = byPanel(tree)
assert.equal(panel.props['data-prompt-optimizer-panel'], 'error')
assert.match(textOf(panel), /优化超时/)

// 8) 结果返回后草稿被改 -> 面板标为 stale 并提示；替换用的仍是发起时的 source，但备份是当前的草稿
const retry2 = btnByText(panel, '重试')
retry2.props.onClick()
await wait()
tree = runtime.rerender()
respond({ ok: true, prompt: '优化结果文本', model: { provider: 'p', model: 'm' } })
await wait(20)
tree = runtime.rerender()
currentDraft = '帮我写个周报（改过）'
tree = runtime.rerender()
panel = byPanel(tree)
assert.equal(panel.props['data-prompt-optimizer-panel'], 'stale', 'result marked stale after draft edit')
assert.match(textOf(panel), /草稿已变化/)

// 点替换：草稿被替换，撤销回到 stale 时输入的「改过」文本
find(panel, n => n.type === 'button' && n.props && n.props['data-opt-action'] === 'replace').props.onClick()
await wait(20)
tree = runtime.rerender()
assert.equal(currentDraft, '优化结果文本')
panel = byPanel(tree)
assert.equal(panel.props['data-prompt-optimizer-panel'], 'replaced')
btnByText(panel, '撤销').props.onClick()
await wait(20)
tree = runtime.rerender()
assert.equal(currentDraft, '帮我写个周报（改过）', 'undo restores the draft as it was right before replacing')
assert.equal(byPanel(tree).props['data-prompt-optimizer-panel'], 'undone')

// 9) 空草稿：点按钮 -> empty 面板，不发请求
btnByText(byPanel(tree), '关闭').props.onClick()
await wait()
currentDraft = '   '
tree = runtime.rerender()
trigger = triggerOf(tree)
const before = fetchCalls.length
trigger.props.onClick()
await wait()
tree = runtime.rerender()
panel = byPanel(tree)
assert.equal(panel.props['data-prompt-optimizer-panel'], 'empty')
assert.match(textOf(panel), /先写点内容/)
assert.equal(fetchCalls.length, before, 'no request on empty draft')

// 10) 卸载：中止在途请求并通知 Host cancel
btnByText(panel, '关闭').props.onClick()
await wait()
currentDraft = '另一个草稿'
tree = runtime.rerender()
trigger = triggerOf(tree)
trigger.props.onClick()
await wait()
const cancelBefore = fetchCalls.filter(c => c.url.includes('/cancel')).length
runtime.unmount()
await wait(20)
const cancelAfter = fetchCalls.filter(c => c.url.includes('/cancel')).length
assert.ok(cancelAfter > cancelBefore, 'unmount notifies Host cancel')

// 11) 面板内模式选择器：默认自动；跑一次后在面板里改选「编码」，点重试按新设置请求
const callsBefore11 = fetchCalls.filter(c => c.url.includes('/optimize')).length
tree = renderWith('写一个函数把数组去重')
await wait(20) // 等 /modes 目录加载
tree = runtime.rerender()
trigger = triggerOf(tree)
trigger.props.onClick()
await wait()
tree = runtime.rerender()
// 第一次请求仍是默认 auto
assert.equal(fetchCalls.filter(c => c.url.includes('/optimize')).pop().body.payload.args.mode, 'auto')
respond({ ok: true, prompt: '初稿结果', model: { provider: 'p', model: 'm' }, mode: { requested: 'auto', resolved: 'coding', label: { zh: '编码', en: 'Coding' }, cards: [] } })
await wait(20)
tree = runtime.rerender()
panel = byPanel(tree)
assert.equal(panel.props['data-prompt-optimizer-panel'], 'result')
// 面板里有设置行，模式按钮显示当前值
const settingBtnOf = (t, key) => find(t, n => n.type === 'button' && n.props && n.props['data-opt-setting'] === key)
let modeSetting = settingBtnOf(panel, 'mode')
assert.ok(modeSetting, 'mode setting button inside panel')
assert.equal(modeSetting.props['data-mode-id'], 'auto')
modeSetting.props.onClick()
await wait(20)
tree = runtime.rerender()
let menu = find(tree, n => n.props && n.props['data-prompt-optimizer-mode-menu'])
assert.ok(menu, 'mode menu rendered from panel')
assert.equal(menu.props['data-prompt-optimizer-menu'], '1', '菜单根节点带标记，面板的点击外部关闭会豁免它')
assert.equal(menu.props.role, 'menu')
const optionIds = menu.children.filter(c => c && c.props && c.props.role === 'menuitemradio').map(c => c.props['data-mode-id'])
assert.deepEqual(optionIds, ['auto', 'general', 'coding', 'writing', 'analysis'], '菜单选项来自 Host 目录')
const codingOption = menu.children.find(c => c && c.props && c.props['data-mode-id'] === 'coding')
codingOption.props.onClick()
await wait(20)
tree = runtime.rerender()
assert.equal(find(tree, n => n.props && n.props['data-prompt-optimizer-mode-menu']), null, 'menu closed after pick')
panel = byPanel(tree)
modeSetting = settingBtnOf(panel, 'mode')
assert.equal(modeSetting.props['data-mode-id'], 'coding', '面板内模式已切换')
assert.ok(find(panel, n => n.props && n.props['data-opt-settings-changed']), 'settings-changed hint shown')
// 工具栏没有模式/强度按钮了
assert.equal(find(tree, n => n.props && n.props['data-prompt-optimizer-mode-trigger']), null)
assert.equal(find(tree, n => n.props && n.props['data-prompt-optimizer-intensity-trigger']), null)
// 点重试：请求带新 mode
const reqBeforeRetry = fetchCalls.filter(c => c.url.includes('/optimize')).length
btnByText(panel, '重试').props.onClick()
await wait()
assert.equal(fetchCalls.filter(c => c.url.includes('/optimize')).length, reqBeforeRetry + 1)
assert.equal(fetchCalls.filter(c => c.url.includes('/optimize')).pop().body.payload.args.mode, 'coding', 'retry carries the new mode')
tree = runtime.rerender()
respond({
  ok: true,
  prompt: '你是一名工程师，请用 TypeScript 写一个去重函数并附单元测试。',
  model: { provider: 'p', model: 'm' },
  mode: { requested: 'coding', resolved: 'coding', label: { zh: '编码', en: 'Coding' },
    cards: [{ id: 'tests-validation', title: { zh: '验收与自测', en: 'Tests and validation' } }] },
})
await wait(20)
tree = runtime.rerender()
panel = byPanel(tree)
assert.equal(panel.props['data-prompt-optimizer-panel'], 'result')
assert.match(textOf(panel), /模式：编码/)
assert.match(textOf(panel), /运用技巧：验收与自测/)
assert.ok(find(panel, n => n.props && n.props['data-opt-mode'] === 'coding'))
assert.equal(find(panel, n => n.props && n.props['data-opt-cards'])?.props['data-opt-cards'], 'tests-validation')
// 自动路由结果：带「（自动判断）」——把模式改回 auto 再重试
settingBtnOf(panel, 'mode').props.onClick()
await wait(20)
tree = runtime.rerender()
menu = find(tree, n => n.props && n.props['data-prompt-optimizer-mode-menu'])
menu.children.find(c => c && c.props && c.props['data-mode-id'] === 'auto').props.onClick()
await wait(20)
tree = runtime.rerender()
panel = byPanel(tree)
btnByText(panel, '重试').props.onClick()
await wait()
respond({ ok: true, prompt: '优化后的自动结果', model: { provider: 'p', model: 'm' },
  mode: { requested: 'auto', resolved: 'writing', label: { zh: '写作', en: 'Writing' }, cards: [] } })
await wait(20)
tree = runtime.rerender()
panel = byPanel(tree)
assert.match(textOf(panel), /模式：写作（自动判断）/, 'auto-routed mode is labelled as automatic')

// 回归：改设置时点菜单项，pointerdown 落在 portal 菜单上，面板不能被"点外部"逻辑关掉
{
  // 造一个来自菜单内部的事件 target：closest('[data-prompt-optimizer-menu]') 返回真值
  const menuLike = { closest: (sel) => (sel === '[data-prompt-optimizer-menu]' ? {} : null) }
  document.dispatch('pointerdown', { target: menuLike })
  tree = runtime.rerender()
  assert.ok(byPanel(tree), '面板在点击菜单项后仍然打开（修复"改设置即关闭"）')
}

// 12) 面板内强度选择器：默认标准；跑一次后在面板里改选「轻改」，点重试按新设置请求
// 关掉步骤 11 的结果面板
btnByText(byPanel(tree), '取消').props.onClick()
await wait()
tree = runtime.rerender()
assert.equal(byPanel(tree), null, 'precondition: panel closed before intensity test')
tree = renderWith('把这周做的说清楚')
await wait(20)
tree = runtime.rerender()
trigger = triggerOf(tree)
trigger.props.onClick()
await wait()
respond({ ok: true, prompt: '初稿', model: { provider: 'p', model: 'm' },
  mode: { requested: 'auto', resolved: 'writing', label: { zh: '写作', en: 'Writing' }, cards: [] } })
await wait(20)
tree = runtime.rerender()
panel = byPanel(tree)
const settingBtnOf12 = (t, key) => find(t, n => n.type === 'button' && n.props && n.props['data-opt-setting'] === key)
let intensitySetting = settingBtnOf12(panel, 'intensity')
assert.ok(intensitySetting, 'intensity setting button inside panel')
assert.equal(intensitySetting.props['data-intensity-id'], 'standard')
assert.equal(textOf(intensitySetting).includes('标准'), true)
intensitySetting.props.onClick()
await wait(20)
tree = runtime.rerender()
let iMenu = find(tree, n => n.props && n.props['data-prompt-optimizer-intensity-menu'])
assert.ok(iMenu, 'intensity menu rendered from panel')
const iIds = iMenu.children.filter(c => c && c.props && c.props.role === 'menuitemradio').map(c => c.props['data-intensity-id'])
assert.deepEqual(iIds, ['light', 'standard', 'deep'])
assert.match(textOf(iMenu), /改写强度/)
const lightOpt = iMenu.children.find(c => c && c.props && c.props['data-intensity-id'] === 'light')
lightOpt.props.onClick()
await wait(20)
tree = runtime.rerender()
assert.equal(find(tree, n => n.props && n.props['data-prompt-optimizer-intensity-menu']), null)
panel = byPanel(tree)
intensitySetting = settingBtnOf12(panel, 'intensity')
assert.equal(intensitySetting.props['data-intensity-id'], 'light')
assert.equal(textOf(intensitySetting).includes('轻改'), true)
// 点重试：请求带新 intensity
const reqBefore2 = fetchCalls.filter(c => c.url.includes('/optimize')).length
btnByText(panel, '重试').props.onClick()
await wait()
assert.equal(fetchCalls.filter(c => c.url.includes('/optimize')).length, reqBefore2 + 1)
assert.equal(fetchCalls.filter(c => c.url.includes('/optimize')).pop().body.payload.args.intensity, 'light', 'retry carries the new intensity')
tree = runtime.rerender()
respond({
  ok: true,
  prompt: '请说明本周完成了哪些工作',
  model: { provider: 'p', model: 'm' },
  mode: { requested: 'auto', resolved: 'writing', label: { zh: '写作', en: 'Writing' }, cards: [] },
  intensity: { id: 'light', label: { zh: '轻改', en: 'Light' }, maxRatio: 1.6 },
  metrics: { fromChars: 7, toChars: 12, ratio: 1.71, targetMaxChars: 47, withinTarget: true },
})
await wait(20)
tree = runtime.rerender()
panel = byPanel(tree)
assert.match(textOf(panel), /强度：轻改/)
assert.match(textOf(panel), /目标不超过 47 字/)
assert.equal(find(panel, n => n.props && n.props['data-opt-over']), null, 'within target: no warning')

// 再来一次超目标的结果：出现提示
btnByText(panel, '重试').props.onClick()
await wait()
tree = runtime.rerender()
respond({
  ok: true,
  prompt: '这是一段被过度扩写的很长很长的结果。'.repeat(6),
  model: { provider: 'p', model: 'm' },
  mode: { requested: 'auto', resolved: 'writing', label: { zh: '写作', en: 'Writing' }, cards: [] },
  intensity: { id: 'light', label: { zh: '轻改', en: 'Light' }, maxRatio: 1.6 },
  metrics: { fromChars: 7, toChars: 108, ratio: 15.43, targetMaxChars: 47, withinTarget: false },
})
await wait(20)
tree = runtime.rerender()
panel = byPanel(tree)
const overNode = find(panel, n => n.props && n.props['data-opt-over'])
assert.ok(overNode, 'over target shows warning')
assert.match(textOf(overNode), /改动幅度偏大/)
assert.match(textOf(overNode), /15\.43×/)
assert.match(textOf(overNode), /≤ 1\.6×/)

// 13) 深化档：优化前先问问题；回答后带入 optimize，也可以跳过直接优化
{
  runtime.unmount()
  const store = {}
  globalThis.window.localStorage = {
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v) },
  }
  store['dsh-prompt-optimizer:intensity'] = 'deep'
  store['dsh-prompt-optimizer:mode'] = 'auto'

  const calls = []
  let pendingQuestions = null
  let pendingOptimize = null
  globalThis.fetch = (url, init) => {
    const body = JSON.parse(init.body)
    if (url.endsWith('/cancel')) {
      return Promise.resolve({ ok: true, json: async () => ({ type: 'server-response', result: { ok: true, value: true } }) })
    }
    if (url.endsWith('/modes')) {
      return Promise.resolve({
        ok: true,
        json: async () => ({ type: 'server-response', result: { ok: true, value: { models: [], modes: [
          { id: 'auto', label: { zh: '自动', en: 'Auto' }, isAuto: true },
          { id: 'general', label: { zh: '通用', en: 'General' } },
        ], intensities: [
          { id: 'light', label: { zh: '轻改', en: 'Light' }, maxRatio: 1.5 },
          { id: 'standard', label: { zh: '标准', en: 'Standard' }, maxRatio: 3 },
          { id: 'deep', label: { zh: '深化', en: 'Thorough' }, maxRatio: 5 },
        ], knowledge: { cards: 27, modes: 8, sources: 22 } } } }),
      })
    }
    calls.push({ url, body })
    return new Promise((resolve, reject) => {
      const target = { resolve, reject }
      if (url.endsWith('/questions')) pendingQuestions = target
      else pendingOptimize = target
      init.signal?.addEventListener('abort', () => {
        const err = new Error('Aborted'); err.name = 'AbortError'; reject(err)
      }, { once: true })
    })
  }
  const reply = (pending, value) => pending.resolve({
    ok: true, json: async () => ({ type: 'server-response', result: { ok: true, value } }),
  })

  tree = renderWith('帮我做一个日程管理器')
  await wait(20)
  tree = runtime.rerender()
  trigger = triggerOf(tree)
  trigger.props.onClick()
  await wait()
  tree = runtime.rerender()
  assert.equal(calls.length, 1)
  assert.ok(calls[0].url.endsWith('/api/promptOptimizer/questions'), '深化档先请求问题')
  assert.equal(calls[0].body.payload.args.draft, '帮我做一个日程管理器')
  panel = byPanel(tree)
  assert.equal(panel.props['data-prompt-optimizer-panel'], 'busy')
  assert.match(textOf(panel), /正在准备几个问题/)

  reply(pendingQuestions, { ok: true, questions: [
    { question: '你主要在什么设备上使用？', options: ['电脑浏览器', '手机', '两者都要'], multiple: false },
    { question: '需要哪些日程功能？', options: ['新增/编辑/删除', '分类筛选', '到期提醒'], multiple: true },
  ] })
  await wait(20)
  tree = runtime.rerender()
  panel = byPanel(tree)
  assert.equal(panel.props['data-prompt-optimizer-panel'], 'questions')
  assert.match(textOf(panel), /先确认几个问题/)
  assert.match(textOf(panel), /你主要在什么设备上使用？/)
  const optionBtn = (t, label) => find(t, n => n.type === 'button' && n.props && n.props['data-opt-option'] === label)
  const device = optionBtn(panel, '电脑浏览器')
  assert.ok(device, '单选题选项存在')
  assert.equal(device.props.role, 'radio')
  device.props.onClick()
  await wait(20)
  tree = runtime.rerender()
  panel = byPanel(tree)
  assert.equal(optionBtn(panel, '电脑浏览器').props['aria-checked'], 'true', '单选选中')
  for (const label of ['新增/编辑/删除', '到期提醒']) {
    optionBtn(panel, label).props.onClick()
    await wait(20)
    tree = runtime.rerender()
    panel = byPanel(tree)
  }
  assert.equal(optionBtn(panel, '新增/编辑/删除').props['aria-checked'], 'true')
  assert.equal(optionBtn(panel, '分类筛选').props['aria-checked'], 'false')
  const submit = find(panel, n => n.type === 'button' && n.props && n.props['data-opt-action'] === 'submit-answers')
  assert.ok(submit, '提交回答按钮存在')
  submit.props.onClick()
  await wait()
  tree = runtime.rerender()
  const optCall = calls.filter(c => c.url.endsWith('/optimize')).pop()
  assert.ok(optCall, '回答后发起 optimize')
  assert.deepEqual(optCall.body.payload.args.clarifications, [
    { question: '你主要在什么设备上使用？', answer: '电脑浏览器' },
    { question: '需要哪些日程功能？', answer: '新增/编辑/删除、到期提醒' },
  ])
  reply(pendingOptimize, {
    ok: true, prompt: '# 任务\n做一个日程管理器', model: { provider: 'p', model: 'm' },
    mode: { requested: 'auto', resolved: 'general', label: { zh: '通用', en: 'General' }, cards: [] },
    intensity: { id: 'deep', label: { zh: '深化', en: 'Thorough' }, maxRatio: 5 },
    metrics: { fromChars: 10, toChars: 16, ratio: 1.6, targetMaxChars: 240, withinTarget: true },
  })
  await wait(20)
  tree = runtime.rerender()
  panel = byPanel(tree)
  assert.equal(panel.props['data-prompt-optimizer-panel'], 'result')
  assert.match(textOf(panel), /做一个日程管理器/)

  // 跳过提问：同样直接发起 optimize，clarifications 为空数组
  btnByText(panel, '取消').props.onClick()
  await wait()
  tree = runtime.rerender()
  assert.equal(byPanel(tree), null)
  tree = renderWith('帮我做一个日程管理器')
  await wait(20)
  tree = runtime.rerender()
  trigger = triggerOf(tree)
  trigger.props.onClick()
  await wait()
  tree = runtime.rerender()
  reply(pendingQuestions, { ok: true, questions: [{ question: '需要哪些日程功能？', options: ['新增/编辑/删除', '到期提醒'], multiple: true }] })
  await wait(20)
  tree = runtime.rerender()
  panel = byPanel(tree)
  const skip = find(panel, n => n.type === 'button' && n.props && n.props['data-opt-action'] === 'skip-questions')
  assert.ok(skip, '跳过按钮存在')
  skip.props.onClick()
  await wait()
  tree = runtime.rerender()
  const skippedOpt = calls.filter(c => c.url.endsWith('/optimize')).pop()
  assert.ok(skippedOpt, '跳过后仍发起 optimize')
  assert.deepEqual(skippedOpt.body.payload.args.clarifications, [])
  reply(pendingOptimize, {
    ok: true, prompt: '# 任务\n做一个日程管理器', model: { provider: 'p', model: 'm' },
    mode: { requested: 'auto', resolved: 'general', label: { zh: '通用', en: 'General' }, cards: [] },
    intensity: { id: 'deep', label: { zh: '深化', en: 'Thorough' }, maxRatio: 5 },
    metrics: { fromChars: 10, toChars: 16, ratio: 1.6, targetMaxChars: 240, withinTarget: true },
  })
  await wait(20)
  runtime.unmount()
}

console.log('client state machine tests passed')
