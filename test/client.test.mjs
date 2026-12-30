import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))

// 1) manifest 形状
assert.equal(pkg.name, '@flame-creator01/dsh-prompt-improver')
assert.equal(pkg.type, 'module')
assert.equal(pkg.exports['.'], './index.js')
assert.equal(pkg.exports['./client'], './client.js')
assert.equal(pkg.exports['./icon'], './icon.svg')
assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
assert.equal(pkg.dsh.client.platform, 'web')
assert.equal(pkg.engines.dsh, '^0.3.0-rc.2 || ^0.4.0-rc.1 || ^0.4.1-alpha.1')
for (const file of pkg.files) {
  if (file.includes('*')) continue
  assert.ok(existsSync(join(ROOT, file)), `missing declared file: ${file}`)
}
for (const locale of ['zh', 'en']) {
  const data = JSON.parse(readFileSync(join(ROOT, 'locale', `${locale}.json`), 'utf8'))
  assert.ok(data.meta?.title && data.meta?.description, `${locale} meta incomplete`)
}

// 2) client 是惰性工厂，id 必须与包名一致
const clientSrc = readFileSync(join(ROOT, 'client.js'), 'utf8')
assert.match(clientSrc, /window\.__ModuleLoader__\.load\(/)
assert.match(clientSrc, new RegExp(`id:\\s*'${pkg.name.replace('/', '\\/')}'`))
assert.ok(!/require\(['"]@deepseek-ai\//.test(clientSrc), 'client must not import Harness Client packages')
assert.ok(!/https?:\/\//.test(clientSrc), 'client must not contain remote URLs')

// 3) 在模拟的浏览器壳里加载 client 工厂：验证注册的 slot 与组件可渲染
const registrations = []
const reactLike = {
  createElement: (type, props, ...children) => ({ type, props: props || {}, children }),
  useState: (v) => [typeof v === 'function' ? v() : v, () => {}],
  useEffect: () => {},
  useRef: (v) => ({ current: v }),
  useCallback: (f) => f,
}
globalThis.window = {
  __ModuleLoader__: {
    load({ id, factory }) {
      assert.equal(id, pkg.name)
      const exported = factory((name) => {
        if (name === 'react') return reactLike
        if (name === 'react-dom') return { createPortal: (node) => node }
        throw new Error(`unexpected require ${name}`)
      })
      assert.ok(Array.isArray(exported.inject))
      assert.ok(typeof exported.apply === 'function')
      exported.apply({
        slots: {
          inject(key, callback) {
            assert.equal(key, 'conversation.input.right')
            const disposer = callback()
            assert.equal(typeof disposer, 'function')
            registrations.push(key)
          },
          register(options, component) {
            registrations.push(options)
            globalThis.__Component = component
            return () => {}
          },
        },
      })
    },
  },
}
globalThis.document = { documentElement: { lang: 'zh-CN' }, body: {}, addEventListener() {}, removeEventListener() {} }
await import(`file:///${join(ROOT, 'client.js').replace(/\\/g, '/')}`)
assert.ok(registrations.includes('conversation.input.right'))
const options = registrations.find((r) => typeof r === 'object')
assert.equal(options.id, 'prompt-optimizer')
assert.equal(typeof options.label, 'function')
assert.equal(options.label(), '优化提示词')

// 渲染按钮（idle 状态）。注册的组件是包了一层 locale 透传的轻量包装器。
const wrapper = globalThis.__Component({
  sessionId: 's1',
  inputActions: { setDraft() {}, persistDraft() {}, submit() {} },
  useInput: (sel) => sel({ draft: '帮我写个周报', phase: 'plain', draftRev: 1 }),
})
assert.equal(typeof wrapper, 'object')
assert.equal(typeof wrapper.type, 'function', '外层是包装组件')
const button = wrapper.type(wrapper.props)
assert.ok(button && button.type === 'span')
// 工具栏只保留一枚「优化提示词」按钮；模式与强度已移入面板（第二个 child 为关闭面板的 null）。
const realChildren = button.children.filter(c => c != null)
assert.equal(realChildren.length, 1)
const inner = realChildren[0]
assert.equal(inner.type, 'button')
assert.equal(inner.props.type, 'button')
assert.equal(inner.props['aria-haspopup'], 'dialog')
assert.equal(inner.props['data-prompt-optimizer-trigger'], '1')
const text = inner.children[1].children.join('')
assert.equal(text, '优化提示词')
// 没有 inputActions 时返回 null
const none = globalThis.__Component({
  sessionId: 's1', inputActions: undefined,
  useInput: (sel) => sel({ draft: '', phase: 'plain', draftRev: 0 }),
})
assert.equal(none.type(none.props), null)

// 中文 / 英文文案的纯函数部分：locale 订阅切换语言
{
  const listeners = new Set()
  let active = 'zh'
  const locale = {
    getSnapshot: () => ({ active }),
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) },
  }
  const registered = []
  const ctx = {
    get(name) { return name === 'locale' ? locale : undefined },
    effect(fn) { return fn() },
    slots: {
      inject(key, cb) { cb() },
      register(options, component) { registered.push({ options, component }); return () => {} },
    },
  }
  globalThis.window.__ModuleLoader__.load = () => {}
  // 重新加载 client 工厂以拿到新的注册（用同一模块 URL 的 query 破除缓存）
  const { readFileSync } = await import('node:fs')
  const src = readFileSync(join(ROOT, 'client.js'), 'utf8')
  let loaded
  globalThis.window.__ModuleLoader__ = { load(spec) { loaded = spec } }
  new Function('window', src)(globalThis.window)
  const exported = loaded.factory((name) => {
    if (name === 'react') return reactLike
    if (name === 'react-dom') return { createPortal: (node) => node }
    throw new Error(`unexpected require ${name}`)
  })
  exported.apply(ctx)
  assert.equal(registered.length, 1)
  assert.equal(registered[0].options.label(), '优化提示词')
  active = 'en'
  for (const fn of listeners) fn()
  assert.equal(registered[0].options.label(), 'Improve prompt', 'locale 切换后 label 跟着变')
  active = 'zh'
  for (const fn of listeners) fn()
  assert.equal(registered[0].options.label(), '优化提示词')
}

console.log('client tests passed')
