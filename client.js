/**
 * 优化提示词 · Client 半（浏览器）
 *
 * 注册到 `conversation.input.right`：会话输入框工具行、发送键左侧的一枚紧凑控件。
 * 点击「优化提示词」→ 把草稿交给 Host 的 `promptOptimizer/optimize` → 用会话当前模型
 * 改写 → 在输入框上方弹出对比面板：原文 / 优化后，可「替换草稿」「重试」「取消」。
 * 替换后提供一次「撤销」回到优化前的原文。不自动发送，不修改历史消息。
 *
 * 只使用宿主提供的 React、主题 token 与标准 slot props（inputActions / useInput），
 * 不导入任何 Harness Client 包。
 */
window.__ModuleLoader__.load({
  id: '@flame-creator01/dsh-prompt-improver',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useRef, useCallback } = React

    const PKG = '@flame-creator01/dsh-prompt-improver'
    const SLOT_ID = 'prompt-optimizer'
    const NAMESPACE = 'promptOptimizer'
    const ENDPOINT = `${NAMESPACE}/optimize`
    const QUESTIONS_ENDPOINT = `${NAMESPACE}/questions`
    const CANCEL_ENDPOINT = `${NAMESPACE}/cancel`

    // ---------- 文案 ----------
    // 所有界面文案与错误消息都按 code 在客户端本地化；Host 返回的 message 仅作兜底。
    const COPY = {
      zh: {
        label: '优化提示词',
        busy: '优化中…',
        panelTitle: '优化提示词',
        panelHint: '用当前会话的模型改写草稿，只改输入框里的文字，不会替你发送。',
        original: '原文',
        optimized: '优化后',
        replace: '替换草稿',
        retry: '重试',
        cancel: '取消',
        undo: '撤销',
        close: '关闭',
        loadingTitle: '正在优化你的提示词…',
        loadingHint: '模型正在重新组织措辞、补全约束，请稍候。',
        questionsLoadingTitle: '正在准备几个问题…',
        questionsLoadingHint: '模型先看看草稿还缺哪些关键信息。',
        questionsTitle: '先确认几个问题',
        questionsHint: '选择会用于本次优化；也可以跳过，直接优化。',
        questionPlaceholder: '输入你的回答（可留空）',
        skipQuestions: '跳过，直接优化',
        submitAnswers: '回答并优化',
        emptyTitle: '先写点内容',
        emptyHint: '在输入框里输入草稿，再点「优化提示词」。',
        staleTitle: '草稿已变化',
        staleHint: '优化结果基于你原先的草稿。替换会覆盖现在的输入。',
        staleLine: '{title}：{hint}',
        replacedTitle: '已替换草稿',
        replacedHint: '替换前的草稿已备份在面板里，可点「撤销」还原为刚才输入的内容。',
        undoTitle: '已恢复原草稿',
        undoHint: '已把输入框恢复为替换前的文字。',
        charDelta: '字符：{from} → {to}',
        model: '模型：{provider} / {model}',
        intensityUsed: '强度：{label}',
        intensityTarget: '（目标不超过 {max} 字）',
        intensityExceeded: '改动幅度偏大：{ratio}× 原稿（{label}建议 ≤ {max}×）。已自动尝试压缩；仍偏长时可调轻强度或重试。',
        lostPlaceholders: '改写后丢失了占位符：{names}。替换前请确认这是有意的。',
        intensityLine: '强度：{label}',
        timeout: '这次优化超时了，可以重试一次。',
        network: '连不上 Harness 主机，请确认应用仍在运行后重试。',
        unauthorized: '当前页面没有权限调用优化接口，请刷新页面或重新登录后再试。',
        http: 'Harness 主机返回了错误（HTTP {status}），请稍后重试。',
        badResponse: '优化接口返回了无法识别的内容，请重试；若持续出现请检查插件是否已启用。',
        failed: '优化失败：{detail}',
        // Host 业务错误码
        'err-empty': '草稿为空，先在输入框写点内容。',
        'err-too-long': '草稿太长了，请精简到 {max} 个字符以内再优化。',
        'err-no-model': '还没有可用的模型，请先在模型选择器里选一个模型。',
        'err-effort-unsupported': '当前模型的推理强度设置不受支持，请换一个模型或调整推理强度后重试。',
        'err-truncated': '模型输出被截断，结果不完整；请重试或调小草稿。',
        'err-empty-result': '模型没有返回可用的内容，请重试。',
        'err-timeout': '优化超时，请稍后重试。',
        'err-aborted': '优化已取消。',
        'err-failed': '优化失败：{detail}',
        'err-unknown': '优化失败，请稍后重试。',
        replaceFailed: '没有把结果写回输入框（编辑器可能已变化），草稿未被替换。',
        modeUsed: '模式：{mode}',
        modeAutoSuffix: '（自动判断）',
        modeMenuTitle: '选择改写模式',
        modeMenuHint: '决定这次改写的侧重点；选好后再点「优化提示词」，不会自动开始。',
        cardsUsed: '运用技巧：{cards}',
        modeLibraryNote: '资料库：{cards} 张技巧卡 · {modes} 个模式',
        modeDisabledBusy: '优化进行中，完成后再切换模式',
        modePickerLabel: '选择改写模式，当前 {mode}',
        intensityPickerLabel: '选择改写强度，当前 {level}',
        intensityMenuTitle: '改写强度',
        intensityMenuHint: '决定这次改写“用多少力”。拿不准先用轻改；觉得改得过头就调轻一档。',
        settingsHint: '改写设置',
        settingsChanged: '设置已更改，点「重试」按新设置改写。',
        modeMenuLabel: '模式',
        intensityMenuLabel: '强度',
        intensityDisabledBusy: '优化进行中，完成后再切换强度',
        intensities: {
          light: { label: '轻改', summary: '轻度润色与消歧，尽量保留原句和篇幅' },
          standard: { label: '标准', summary: '忠于原句，补清关键意图与必要限定（默认）' },
          deep: { label: '深化', summary: '按专业提示词模板补全角色、背景、要求与交付物' },
        },
        modes: {
          auto: { label: '自动', summary: '按草稿意图自动选择最合适的模式' },
          general: { label: '通用', summary: '日常请求：让任务更清楚、更完整' },
          coding: { label: '编码', summary: '写代码、改 bug、加功能、重构、测试' },
          writing: { label: '写作', summary: '邮件、周报、文案、文章、润色改写' },
          analysis: { label: '分析', summary: '比较方案、推理决策、拆解原因' },
          learning: { label: '学习', summary: '解释概念、入门、教学式讲解' },
          research: { label: '调研', summary: '查资料、要来源、做事实核查' },
          creative: { label: '创意', summary: '起名、头脑风暴、文案创意、故事' },
        },
      },
      en: {
        label: 'Improve prompt',
        busy: 'Improving…',
        panelTitle: 'Improve prompt',
        panelHint: 'Rewrites the draft with this session’s model. Only the composer text changes; nothing is sent for you.',
        original: 'Original',
        optimized: 'Improved',
        replace: 'Replace draft',
        retry: 'Try again',
        cancel: 'Cancel',
        undo: 'Undo',
        close: 'Close',
        loadingTitle: 'Improving your prompt…',
        loadingHint: 'The model is reorganizing wording and filling in constraints.',
        questionsLoadingTitle: 'Preparing a few questions…',
        questionsLoadingHint: 'The model is checking which key details the draft is missing.',
        questionsTitle: 'A few quick questions',
        questionsHint: 'Your selections will be used for this rewrite. You can also skip and improve directly.',
        questionPlaceholder: 'Type your answer (optional)',
        skipQuestions: 'Skip and improve',
        submitAnswers: 'Answer and improve',
        emptyTitle: 'Write something first',
        emptyHint: 'Type a draft in the composer, then press “Improve prompt”.',
        staleTitle: 'Draft changed',
        staleHint: 'This result was based on your earlier draft. Replacing overwrites what is in the input now.',
        staleLine: '{title}: {hint}',
        replacedTitle: 'Draft replaced',
        replacedHint: 'The pre-replacement draft is kept in this panel for one undo.',
        undoTitle: 'Original restored',
        undoHint: 'The composer is back to the text before replacing.',
        charDelta: 'Characters: {from} → {to}',
        model: 'Model: {provider} / {model}',
        intensityUsed: 'Intensity: {label}',
        intensityTarget: ' (target ≤ {max} chars)',
        intensityExceeded: 'Rewritten at {ratio}× the original ({label} recommends ≤ {max}×). An automatic tighten pass was attempted; if still long, try a lighter level or retry.',
        lostPlaceholders: 'These placeholders were dropped: {names}. Check that this is intentional before replacing.',
        intensityLine: 'Intensity: {label}',
        timeout: 'The request timed out. You can try again.',
        network: 'Cannot reach the Harness host. Check the app is still running, then try again.',
        unauthorized: 'This page is not allowed to call the improve endpoint. Refresh the page or sign in again.',
        http: 'The Harness host returned an error (HTTP {status}). Try again in a moment.',
        badResponse: 'The improve endpoint returned an unexpected response. Try again; if it persists, check that the plugin is enabled.',
        failed: 'Improve failed: {detail}',
        'err-empty': 'The draft is empty — write something in the composer first.',
        'err-too-long': 'The draft is too long. Trim it to {max} characters, then try again.',
        'err-no-model': 'No model is available. Pick one in the model selector first.',
        'err-effort-unsupported': 'This model does not support the current reasoning effort. Pick another model or effort, then try again.',
        'err-truncated': 'The model output was cut off and is incomplete. Try again or shorten the draft.',
        'err-empty-result': 'The model returned nothing usable. Try again.',
        'err-timeout': 'The improve request timed out. Try again in a moment.',
        'err-aborted': 'The improve request was cancelled.',
        'err-failed': 'Improve failed: {detail}',
        'err-unknown': 'Improve failed. Try again in a moment.',
        replaceFailed: 'The result could not be written back to the composer (the editor may have changed); the draft was left as is.',
        modeUsed: 'Mode: {mode}',
        modeAutoSuffix: ' (auto)',
        modeMenuTitle: 'Rewrite mode',
        modeMenuHint: 'Sets what this rewrite focuses on. Pick a mode, then press “Improve prompt”; nothing starts by itself.',
        cardsUsed: 'Techniques: {cards}',
        modeLibraryNote: 'Library: {cards} technique cards · {modes} modes',
        modeDisabledBusy: 'Optimization is in progress — you can switch the mode once it finishes.',
        modePickerLabel: 'Choose rewrite mode, current {mode}',
        intensityPickerLabel: 'Choose rewrite intensity, current {level}',
        intensityMenuTitle: 'Rewrite intensity',
        intensityMenuHint: 'How hard this rewrite works. When unsure start light; if it feels overdone, step one level down.',
        settingsHint: 'Rewrite settings',
        settingsChanged: 'Settings changed — press “Try again” to rewrite with the new settings.',
        modeMenuLabel: 'Mode',
        intensityMenuLabel: 'Intensity',
        intensityDisabledBusy: 'Optimization is in progress — you can switch the intensity once it finishes.',
        intensities: {
          light: { label: 'Light', summary: 'Light polish and disambiguation; keep wording and length close to the original' },
          standard: { label: 'Standard', summary: 'Faithful editing that clarifies key intent and essential limits (default)' },
          deep: { label: 'Thorough', summary: 'Rewrite with a professional prompt template: role, context, requirements and deliverable' },
        },
        modes: {
          auto: { label: 'Auto', summary: 'Pick the best mode from the draft' },
          general: { label: 'General', summary: 'Everyday requests, made clearer' },
          coding: { label: 'Coding', summary: 'Code, debug, refactor, test' },
          writing: { label: 'Writing', summary: 'Emails, reports, copy, polishing' },
          analysis: { label: 'Analysis', summary: 'Compare, reason, decide' },
          learning: { label: 'Learning', summary: 'Explain concepts, teach, learn' },
          research: { label: 'Research', summary: 'Gather sources, verify facts' },
          creative: { label: 'Creative', summary: 'Naming, brainstorming, stories' },
        },
      },
    }

    /** 当前界面语言；由插件 apply() 通过宿主 locale 服务或 <html lang> 维护。 */
    let currentLang = 'zh'
    function t(key, params) {
      const table = COPY[currentLang] || COPY.zh
      const template = table[key] ?? COPY.zh[key] ?? key
      return params ? template.replace(/\{(\w+)\}/g, (m, k) => (k in params ? String(params[k]) : m)) : template
    }

    /** 按 `<html lang>` 探测一次当前语言，返回规范化的 'zh' | 'en'。 */
    function detectLanguage() {
      const lang = (typeof document !== 'undefined' && document.documentElement.lang ? document.documentElement.lang : 'zh').toLowerCase()
      return lang.startsWith('en') ? 'en' : 'zh'
    }

    /** 取宿主返回错误对象的可读消息：优先本地化 code，其次 message，最后兜底。 */
    function hostErrorMessage(failure, fallbackMessage) {
      const code = failure?.code
      const detail = failure?.detail
      if (typeof code === 'string') {
        const key = `err-${code}`
        if (code === 'failed') {
          return t(key, { detail: detail || failure?.message || t('err-unknown') })
        }
        if (Object.prototype.hasOwnProperty.call(COPY[currentLang] || COPY.zh, key) || Object.prototype.hasOwnProperty.call(COPY.zh, key)) {
          return t(key, { max: failure?.max })
        }
      }
      if (typeof failure?.message === 'string' && failure.message) return failure.message
      if (typeof fallbackMessage === 'string' && fallbackMessage) return fallbackMessage
      return t('err-unknown')
    }

    /** 面板里展示的「模式」文字：自动路由时写明判断结果。 */
    function modeUsageText(mode) {
      const resolved = modeLabelOf(mode?.resolved)
      if (mode?.requested === 'auto' || !mode?.requested) return `${resolved}${t('modeAutoSuffix')}`
      return resolved
    }

    /** 取宿主返回的本地化文本对象（{zh,en} 或字符串）。 */
    function localizedText(value) {
      if (value == null) return ''
      if (typeof value === 'string') return value
      if (typeof value === 'object') return value[currentLang] ?? value.zh ?? value.en ?? ''
      return String(value)
    }

    /** 内置模式的中文/英文标签；Host 未来新增的自定义模式回退为 id。 */
    function modeLabelOf(id) {
      const table = (COPY[currentLang] || COPY.zh).modes || COPY.zh.modes
      return table[id]?.label ?? String(id || '')
    }

    function modeSummaryOf(id) {
      const table = (COPY[currentLang] || COPY.zh).modes || COPY.zh.modes
      return table[id]?.summary ?? ''
    }

    /** 改写强度的中英文标签与摘要。 */
    function intensityTable() {
      return (COPY[currentLang] || COPY.zh).intensities || COPY.zh.intensities
    }
    function intensityLabelOf(id) {
      return intensityTable()[id]?.label ?? String(id || '')
    }
    function intensitySummaryOf(id) {
      return intensityTable()[id]?.summary ?? ''
    }
    const INTENSITY_IDS = ['light', 'standard', 'deep']
    function fallbackIntensities() {
      const table = (COPY[currentLang] || COPY.zh).intensities || COPY.zh.intensities
      return INTENSITY_IDS.map(id => ({ id, label: { [currentLang]: table[id].label }, summary: { [currentLang]: table[id].summary } }))
    }

    // ---------- 模式与强度选择：本地兜底列表 + Host 目录 ----------
    const MODE_STORAGE_KEY = 'dsh-prompt-optimizer:mode'
    const INTENSITY_STORAGE_KEY = 'dsh-prompt-optimizer:intensity'

    /** 取可用的持久存储：只在浏览器（window.localStorage 存在）时用；Node 测试环境返回 null。 */
    function storage() {
      try {
        if (typeof window !== 'undefined' && window.localStorage && typeof window.localStorage.getItem === 'function') return window.localStorage
      } catch { /* 隐私模式或禁用存储 */ }
      return null
    }

    function readStoredMode() {
      try {
        const ls = storage()
        const v = ls ? ls.getItem(MODE_STORAGE_KEY) : null
        if (typeof v === 'string' && Object.prototype.hasOwnProperty.call(COPY.zh.modes, v)) return v
      } catch { /* 隐私模式或禁用存储 */ }
      return 'auto'
    }

    function storeMode(id) {
      try {
        const ls = storage()
        if (ls) ls.setItem(MODE_STORAGE_KEY, id)
      } catch { /* ignore */ }
    }

    function readStoredIntensity() {
      try {
        const ls = storage()
        const v = ls ? ls.getItem(INTENSITY_STORAGE_KEY) : null
        if (typeof v === 'string' && INTENSITY_IDS.includes(v)) return v
      } catch { /* 隐私模式或禁用存储 */ }
      return 'standard'
    }

    function storeIntensity(id) {
      try {
        const ls = storage()
        if (ls) ls.setItem(INTENSITY_STORAGE_KEY, id)
      } catch { /* ignore */ }
    }

    /** 本地兜底模式清单（Host 尚未响应时先渲染它，避免菜单空白）。 */
    function fallbackModes() {
      const table = (COPY[currentLang] || COPY.zh).modes || COPY.zh.modes
      return Object.keys(table).map(id => ({
        id,
        label: { [currentLang]: table[id].label },
        summary: { [currentLang]: table[id].summary },
        isAuto: id === 'auto',
      }))
    }

    let serverModesCache = null
    let serverModesPromise = null
    let serverKnowledgeStats = null
    let serverIntensitiesCache = null
    let serverIntensitiesPromise = null

    /** 向 Host 读取模式目录（只成功一次就缓存；失败可重试）。顺带缓存强度清单。 */
    function loadServerModes() {
      if (serverModesCache) return Promise.resolve(serverModesCache)
      if (!serverModesPromise) {
        serverModesPromise = rpc('promptOptimizer/modes', {}).then((value) => {
          const list = Array.isArray(value?.modes)
            ? value.modes.filter(m => m && typeof m.id === 'string' && m.id)
            : []
          if (list.length) {
            serverModesCache = list
            if (value.knowledge && typeof value.knowledge === 'object') serverKnowledgeStats = value.knowledge
          }
          if (Array.isArray(value?.intensities) && value.intensities.length) serverIntensitiesCache = value.intensities
          return serverModesCache
        }).catch(() => { serverModesPromise = null; return null })
      }
      return serverModesPromise
    }

    /** 读取强度清单；若 modes 请求已带回则直接复用。 */
    function loadServerIntensities() {
      if (serverIntensitiesCache) return Promise.resolve(serverIntensitiesCache)
      if (!serverIntensitiesPromise) {
        loadServerModes().then((list) => {
          if (list && serverIntensitiesCache) {
            serverIntensitiesPromise = null
            return serverIntensitiesCache
          }
          // 如果 modes 没带 intensities（旧版 Host），回退到本地清单。
          serverIntensitiesCache = fallbackIntensities()
          return serverIntensitiesCache
        })
      }
      return serverIntensitiesPromise || Promise.resolve(serverIntensitiesCache || fallbackIntensities())
    }

    /** 把菜单锚定到模式按钮上方；上方空间不足时翻到下方。 */
    function computeMenuPosition(anchor) {
      if (typeof window === 'undefined') return { left: 8, bottom: 8, width: 280, maxHeight: 380 }
      const vw = window.innerWidth || 1024
      const vh = window.innerHeight || 768
      const rect = anchor?.getBoundingClientRect?.()
      const margin = 10
      const width = Math.max(240, Math.min(300, vw - margin * 2))
      let left = rect ? rect.left : margin
      left = Math.max(margin, Math.min(left, vw - width - margin))
      const above = rect ? Math.max(margin, rect.top - 8) : margin + 380
      const below = rect ? Math.max(margin, vh - rect.bottom - 8) : margin + 380
      const maxHeight = Math.max(160, Math.min(400, above >= 220 ? above : below))
      const place = rect && above < 220 && below > above ? 'below' : 'above'
      if (place === 'above') {
        return { left, bottom: rect ? Math.max(margin, vh - rect.top + 6) : margin, width, maxHeight }
      }
      return { left, top: rect ? Math.min(vh - margin, rect.bottom + 6) : margin, width, maxHeight }
    }

    function CaretIcon() {
      return h('svg', { viewBox: '0 0 10 10', width: 10, height: 10, fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true', style: S.modeCaret },
        h('path', { d: 'M2.2 3.8L5 6.6l2.8-2.8' }))
    }
    function CheckIcon() {
      return h('svg', { viewBox: '0 0 14 14', width: 14, height: 14, fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true', style: S.modeCheck },
        h('path', { d: 'M2.8 7.4l2.7 2.7 5.7-6' }))
    }

    /** 菜单：portal 到 body，键盘 ↑↓/Home/End/Enter/Esc 可操作，不抢宿主焦点。也用于强度选择。 */
    function ModeMenu(props) {
      const {
        anchor, items, value, onPick, onClose,
        menuLabel, title, hint, idPrefix = 'dsh-po-mode',
        itemIdKey = 'data-mode-id', menuTestId = 'data-prompt-optimizer-mode-menu',
        footer,
      } = props
      const modes = items
      const menuRef = useRef(null)
      const initial = Math.max(0, modes.findIndex(m => m.id === value))
      const [active, setActive] = useState(initial)
      const activeRef = useRef(initial)
      const [position, setPosition] = useState(() => computeMenuPosition(anchor))

      useEffect(() => {
        const node = menuRef.current
        if (node && typeof node.focus === 'function') {
          try { node.focus({ preventScroll: true }) } catch { /* ignore */ }
        }
        const reposition = () => setPosition(computeMenuPosition(anchor))
        if (typeof window !== 'undefined') {
          window.addEventListener('resize', reposition)
          window.addEventListener('scroll', reposition, true)
        }
        const onPointerDown = (event) => {
          const target = event.target
          if (menuRef.current && target instanceof Node && menuRef.current.contains(target)) return
          if (anchor instanceof Node && target instanceof Node && anchor.contains(target)) return
          onClose(false)
        }
        if (typeof document !== 'undefined') document.addEventListener('pointerdown', onPointerDown, true)
        return () => {
          if (typeof window !== 'undefined') {
            window.removeEventListener('resize', reposition)
            window.removeEventListener('scroll', reposition, true)
          }
          if (typeof document !== 'undefined') document.removeEventListener('pointerdown', onPointerDown, true)
        }
      }, [])

      if (typeof document === 'undefined' || !document.body) return null

      const moveTo = (next) => {
        const bounded = (next + modes.length) % modes.length
        activeRef.current = bounded
        setActive(bounded)
      }
      const pickActive = () => {
        const id = modes[activeRef.current]?.id
        if (id) onPick(id)
      }
      const onKeyDown = (event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          onClose(true)
        } else if (event.key === 'ArrowDown') {
          event.preventDefault()
          event.stopPropagation()
          moveTo(activeRef.current + 1)
        } else if (event.key === 'ArrowUp') {
          event.preventDefault()
          event.stopPropagation()
          moveTo(activeRef.current - 1)
        } else if (event.key === 'Home') {
          event.preventDefault()
          event.stopPropagation()
          moveTo(0)
        } else if (event.key === 'End') {
          event.preventDefault()
          event.stopPropagation()
          moveTo(modes.length - 1)
        } else if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          event.stopPropagation()
          pickActive()
        } else if (event.key === 'Tab') {
          // 让焦点自然离开：关闭菜单，由浏览器的 Tab 顺序接管。
          onClose(false)
        }
      }

      const style = { ...S.modeMenu, left: position.left, width: position.width, maxHeight: position.maxHeight,
        ...(position.top !== undefined ? { top: position.top } : { bottom: position.bottom }) }
      const activeId = modes[active] ? `${idPrefix}-${modes[active].id}` : undefined

      return require('react-dom').createPortal(
        h('div', {
          ref: menuRef, style, role: 'menu', tabIndex: -1,
          'aria-label': menuLabel, 'aria-activedescendant': activeId,
          [menuTestId]: '1',
          'data-prompt-optimizer-menu': '1',
          onKeyDown,
        },
          h('div', { style: S.modeMenuHeader },
            h('p', { style: S.modeMenuTitle }, title),
            h('p', { style: S.modeMenuHint }, hint),
          ),
          ...modes.map((m, index) => {
            const selected = m.id === value
            const isActive = index === active
            const label = localizedText(m.label) || (idPrefix === 'dsh-po-mode' ? modeLabelOf(m.id) : intensityLabelOf(m.id))
            const summary = localizedText(m.summary) || (idPrefix === 'dsh-po-mode' ? modeSummaryOf(m.id) : intensitySummaryOf(m.id))
            return h('button', {
              key: m.id,
              id: `${idPrefix}-${m.id}`,
              type: 'button',
              role: 'menuitemradio',
              'aria-checked': selected ? 'true' : 'false',
              tabIndex: -1,
              [itemIdKey]: m.id,
              style: {
                ...S.modeItem,
                ...(isActive ? S.modeItemActive : null),
                ...(selected ? S.modeItemSelected : null),
              },
              onMouseEnter: () => moveTo(index),
              onClick: () => onPick(m.id),
            },
              h('span', { style: S.modeItemText },
                h('span', { style: { ...S.modeItemLabel, ...(selected ? S.modeItemLabelSelected : null) } }, label),
                summary ? h('span', { style: S.modeItemSummary }, summary) : null,
              ),
              selected ? h(CheckIcon) : null,
            )
          }),
          footer == null ? null : footer,
        ),
        document.body,
      )
    }

    // ---------- 主题样式（使用宿主 --dsw-* 主题令牌） ----------
    const S = {
      chipRoot: { position: 'relative', display: 'inline-flex', alignItems: 'center', minWidth: 0 },
      chip: {
        display: 'inline-flex', alignItems: 'center', gap: 5, height: 28, padding: '0 9px',
        maxWidth: 132, font: 'inherit', fontSize: 12, lineHeight: 1, fontWeight: 500,
        color: 'var(--dsw-alias-label-secondary)',
        background: 'transparent',
        border: '0.5px solid transparent',
        borderRadius: 'var(--dsw-radius-sm, 8px)',
        cursor: 'pointer', whiteSpace: 'nowrap', userSelect: 'none',
        transition: 'color .12s, background .12s, border-color .12s',
      },
      chipHover: {
        color: 'var(--dsw-alias-label-primary)',
        background: 'var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-1))',
        borderColor: 'var(--dsw-alias-border-l2, transparent)',
      },
      chipBusy: {
        color: 'var(--dsw-alias-label-tertiary)',
        cursor: 'default',
      },
      chipLabel: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
      chipIcon: { flex: 'none', width: 14, height: 14, display: 'block' },
      spinner: {
        flex: 'none', width: 12, height: 12, border: '1.5px solid var(--dsw-alias-border-l3, currentColor)',
        borderTopColor: 'var(--dsw-alias-brand-primary, currentColor)', borderRadius: '50%',
        animation: 'dsh-po-spin .8s linear infinite', boxSizing: 'border-box',
      },
      panel: {
        position: 'fixed', zIndex: 60, boxSizing: 'border-box', display: 'flex', flexDirection: 'column',
        gap: 12, padding: 18, borderRadius: 'var(--dsw-radius-lg, 18px)',
        border: '0.5px solid var(--dsw-alias-border-l2, transparent)',
        background: 'var(--dsw-alias-bg-layer-2, var(--dsw-alias-bg-overlay))',
        boxShadow: 'var(--dsw-elevation-panel, var(--dsw-shadow-lv2, 0 16px 48px rgba(0,0,0,.28)))',
        color: 'var(--dsw-alias-label-primary)', font: 'inherit', overflowY: 'auto', overscrollBehavior: 'contain',
      },
      header: {
        display: 'flex', alignItems: 'center', gap: 10, minWidth: 0,
        paddingBottom: 10, borderBottom: '0.5px solid var(--dsw-alias-border-l2, transparent)',
      },
      sparkBadge: {
        flex: 'none', width: 28, height: 28, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        color: 'var(--dsw-alias-brand-primary)',
        background: 'color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent)',
        borderRadius: 9,
      },
      title: { margin: 0, fontSize: 14, fontWeight: 600, letterSpacing: '.01em', flex: '1 1 auto', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
      sectionTitle: { margin: 0, fontSize: 14, fontWeight: 600, lineHeight: 1.4, color: 'var(--dsw-alias-label-primary)' },
      hint: { margin: 0, fontSize: 12.5, lineHeight: 1.6, color: 'var(--dsw-alias-label-tertiary)' },
      meta: {
        display: 'flex', flexWrap: 'wrap', gap: '6px 14px', fontSize: 11.5, lineHeight: 1.5,
        padding: '8px 10px', borderRadius: 'var(--dsw-radius-md, 10px)',
        background: 'var(--dsw-alias-bg-layer-1, transparent)',
        color: 'var(--dsw-alias-label-tertiary)', fontVariantNumeric: 'tabular-nums',
      },
      compare: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10, minHeight: 0 },
      card: {
        display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0,
        border: '0.5px solid var(--dsw-alias-border-l2, transparent)',
        borderRadius: 'var(--dsw-radius-md, 12px)',
        background: 'var(--dsw-alias-bg-layer-1, transparent)',
        padding: 12,
      },
      cardAccent: {
        borderColor: 'color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, var(--dsw-alias-border-l2, transparent))',
        background: 'color-mix(in srgb, var(--dsw-alias-brand-primary) 6%, var(--dsw-alias-bg-layer-1, transparent))',
      },
      cardLabel: {
        alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', padding: '2px 8px', borderRadius: 999,
        fontSize: 10.5, fontWeight: 600, letterSpacing: '.04em',
        color: 'var(--dsw-alias-label-tertiary)', background: 'var(--dsw-alias-bg-layer-2, transparent)',
      },
      cardLabelAccent: {
        color: 'var(--dsw-alias-brand-primary, var(--dsw-alias-label-secondary))',
        background: 'color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent)',
      },
      text: {
        margin: 0, fontSize: 13, lineHeight: 1.65, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
        color: 'var(--dsw-alias-label-primary)', maxHeight: 260, overflowY: 'auto', overscrollBehavior: 'contain',
      },
      textMuted: { color: 'var(--dsw-alias-label-secondary)' },
      body: { display: 'flex', flexDirection: 'column', gap: 10, minHeight: 0 },
      loadingRow: { display: 'flex', alignItems: 'center', gap: 12, padding: '10px 2px' },
      notice: { margin: 0, fontSize: 12.5, lineHeight: 1.6, color: 'var(--dsw-alias-label-secondary)' },
      noticeWarn: { color: 'var(--dsw-alias-state-warn-primary, var(--dsw-alias-label-secondary))' },
      noticeError: { color: 'var(--dsw-alias-state-error-primary, var(--dsw-alias-label-secondary))' },
      actions: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', paddingTop: 2 },
      spacer: { flex: '1 1 auto' },
      btn: {
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5, height: 34, padding: '0 14px', font: 'inherit',
        fontSize: 12.5, fontWeight: 500, lineHeight: 1, whiteSpace: 'nowrap',
        color: 'var(--dsw-alias-label-primary)', background: 'var(--dsw-alias-bg-layer-1, transparent)',
        border: '0.5px solid var(--dsw-alias-border-l2, transparent)',
        borderRadius: 'var(--dsw-radius-sm, 10px)', cursor: 'pointer',
      },
      btnGhost: { background: 'transparent', borderColor: 'transparent', color: 'var(--dsw-alias-label-secondary)', fontWeight: 400 },
      btnPrimary: {
        color: 'var(--dsw-alias-bg-base, #fff)',
        background: 'var(--dsw-alias-button-primary-fill, var(--dsw-alias-brand-primary))',
        borderColor: 'transparent', fontWeight: 600,
        boxShadow: '0 4px 14px color-mix(in srgb, var(--dsw-alias-brand-primary) 26%, transparent)',
      },
      btnDanger: { color: 'var(--dsw-alias-state-error-primary, var(--dsw-alias-label-primary))' },
      iconBtn: {
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 32, height: 32,
        padding: 0, background: 'transparent', border: 'none', borderRadius: 'var(--dsw-radius-sm, 10px)',
        color: 'var(--dsw-alias-label-tertiary)', cursor: 'pointer',
      },
      // ---- 模式选择器（工具行里的紧凑下拉） ----
      modeChipRoot: { position: 'relative', display: 'inline-flex', alignItems: 'center', minWidth: 0 },
      modeChip: {
        display: 'inline-flex', alignItems: 'center', gap: 4, height: 28, padding: '0 8px', maxWidth: 104,
        font: 'inherit', fontSize: 12, lineHeight: 1, color: 'var(--dsw-alias-label-secondary)',
        background: 'transparent', border: '0.5px solid transparent', borderRadius: 'var(--dsw-radius-sm, 8px)',
        cursor: 'pointer', whiteSpace: 'nowrap', userSelect: 'none',
      },
      modeChipOpen: {
        color: 'var(--dsw-alias-label-primary)',
        background: 'var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-1))',
        borderColor: 'var(--dsw-alias-border-l2, transparent)',
      },
      modeChipBusy: { color: 'var(--dsw-alias-label-tertiary)', cursor: 'default', opacity: 0.7 },
      modeChipLabel: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
      modeCaret: { flex: 'none', display: 'block', color: 'var(--dsw-alias-label-tertiary)' },
      modeCheck: { flex: 'none', display: 'block', color: 'var(--dsw-alias-brand-primary)' },
      modeMenu: {
        position: 'fixed', zIndex: 61, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 2,
        padding: 8, overflowY: 'auto', overscrollBehavior: 'contain',
        borderRadius: 'var(--dsw-radius-lg, 16px)',
        border: '0.5px solid var(--dsw-alias-border-l2, transparent)',
        background: 'var(--dsw-alias-bg-layer-2, var(--dsw-alias-bg-overlay))',
        boxShadow: 'var(--dsw-elevation-panel, var(--dsw-shadow-lv2, 0 8px 28px rgba(0,0,0,.18)))',
        color: 'var(--dsw-alias-label-primary)', font: 'inherit', outline: 'none',
      },
      modeMenuHeader: { display: 'flex', flexDirection: 'column', gap: 3, padding: '4px 8px 8px' },
      modeMenuTitle: { margin: 0, fontSize: 12.5, fontWeight: 600, color: 'var(--dsw-alias-label-primary)' },
      modeMenuHint: { margin: 0, fontSize: 11.5, lineHeight: 1.55, color: 'var(--dsw-alias-label-tertiary)' },
      modeItem: {
        display: 'flex', alignItems: 'center', gap: 8, width: '100%', boxSizing: 'border-box',
        padding: '9px 10px', border: 'none', borderRadius: 'var(--dsw-radius-sm, 10px)',
        background: 'transparent', color: 'var(--dsw-alias-label-primary)', font: 'inherit',
        textAlign: 'left', cursor: 'pointer',
      },
      modeItemActive: { background: 'var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-1))' },
      modeItemSelected: { background: 'var(--dsw-alias-interactive-bg-active, var(--dsw-alias-bg-layer-1))' },
      modeItemText: { display: 'flex', flexDirection: 'column', gap: 2, flex: '1 1 auto', minWidth: 0 },
      modeItemLabel: { fontSize: 13, fontWeight: 500, lineHeight: 1.3 },
      modeItemLabelSelected: { color: 'var(--dsw-alias-brand-primary)', fontWeight: 600 },
      modeItemSummary: { fontSize: 11.5, lineHeight: 1.5, color: 'var(--dsw-alias-label-tertiary)' },
      cardsUsed: { margin: 0, fontSize: 11.5, lineHeight: 1.55, color: 'var(--dsw-alias-label-tertiary)' },
      // ---- 深化档优化前的问题 ----
      questionList: { display: 'flex', flexDirection: 'column', gap: 10, margin: 0 },
      questionItem: { display: 'flex', flexDirection: 'column', gap: 6 },
      questionHead: { display: 'flex', alignItems: 'flex-start', gap: 8 },
      questionIndex: {
        flex: 'none', width: 18, height: 18, marginTop: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        borderRadius: 999, fontSize: 10.5, fontWeight: 600,
        color: 'var(--dsw-alias-brand-primary)',
        background: 'color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent)',
      },
      questionLabel: { margin: 0, fontSize: 12.5, lineHeight: 1.55, color: 'var(--dsw-alias-label-primary)', fontWeight: 500 },
      questionInput: {
        width: '100%', boxSizing: 'border-box', padding: '8px 10px', font: 'inherit', fontSize: 12.5, lineHeight: 1.45,
        color: 'var(--dsw-alias-label-primary)',
        background: 'var(--dsw-alias-bg-layer-1, transparent)',
        border: '0.5px solid var(--dsw-alias-border-l2, transparent)',
        borderRadius: 'var(--dsw-radius-sm, 10px)', outline: 'none',
      },
      optionList: { display: 'flex', flexWrap: 'wrap', gap: 8 },
      option: {
        display: 'inline-flex', alignItems: 'center', gap: 7, minHeight: 32, padding: '6px 10px', font: 'inherit',
        fontSize: 12.5, lineHeight: 1.35, textAlign: 'left',
        color: 'var(--dsw-alias-label-primary)',
        background: 'var(--dsw-alias-bg-layer-1, transparent)',
        border: '0.5px solid var(--dsw-alias-border-l2, transparent)',
        borderRadius: 'var(--dsw-radius-sm, 10px)', cursor: 'pointer',
      },
      optionSelected: {
        color: 'var(--dsw-alias-brand-primary)',
        borderColor: 'color-mix(in srgb, var(--dsw-alias-brand-primary) 55%, transparent)',
        background: 'color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent)',
      },
      optionMark: {
        flex: 'none', width: 16, height: 16, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        borderRadius: 999, border: '1px solid var(--dsw-alias-border-l3, currentColor)',
        fontSize: 10, lineHeight: 1, boxSizing: 'border-box',
      },
      optionMarkMulti: { borderRadius: 4 },
      optionMarkOn: {
        color: 'var(--dsw-alias-bg-base, #fff)',
        background: 'var(--dsw-alias-brand-primary)',
        borderColor: 'var(--dsw-alias-brand-primary)',
      },
      // ---- 面板内的设置行（模式 / 强度） ----
      settingsRow: {
        display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap',
        padding: '0', fontSize: 11.5,
        color: 'var(--dsw-alias-label-tertiary)',
      },
      settingsCaption: { margin: 0, color: 'var(--dsw-alias-label-tertiary)' },
      settingsSelect: {
        display: 'inline-flex', alignItems: 'center', gap: 4, height: 30, padding: '0 10px',
        font: 'inherit', fontSize: 12, lineHeight: 1,
        color: 'var(--dsw-alias-label-primary)',
        background: 'var(--dsw-alias-bg-layer-1, transparent)',
        border: '0.5px solid var(--dsw-alias-border-l2, transparent)',
        borderRadius: 'var(--dsw-radius-sm, 10px)', cursor: 'pointer',
      },
      settingsSelectDisabled: { opacity: 0.5, cursor: 'default' },
      settingsChanged: { margin: 0, color: 'var(--dsw-alias-state-warn-primary, var(--dsw-alias-label-secondary))', fontSize: 11.5 },
    }

    // 面板的悬停、聚焦与进入动画；只作用于本插件面板内部。
    const PANEL_CSS = `
      @keyframes dsh-po-spin{to{transform:rotate(360deg)}}
      @keyframes dsh-po-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
      [data-prompt-optimizer-panel]{animation:dsh-po-in .16s ease-out}
      [data-prompt-optimizer-panel] button{transition:background-color .14s ease,border-color .14s ease,color .14s ease,filter .14s ease}
      [data-prompt-optimizer-panel] button:not(:disabled):hover{filter:brightness(1.08)}
      [data-prompt-optimizer-panel] button:not(:disabled):active{transform:translateY(.5px)}
      [data-prompt-optimizer-panel] button:focus-visible,[data-prompt-optimizer-panel] input:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
      [data-prompt-optimizer-panel] input:focus{border-color:var(--dsw-alias-brand-primary)!important}
    `

    // ---------- Host 调用（与宿主同一套 /api 网关约定） ----------
    const rpcId = (prefix) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

    async function rpc(endpoint, args, signal) {
      let response
      try {
        response = await fetch(`/api/${endpoint}`, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ type: 'client-request', rpcId: rpcId('prompt-opt'), method: endpoint, payload: { args: args || {} } }),
          signal,
        })
      } catch (error) {
        if (error?.name === 'AbortError') throw error
        const wrapped = new Error(t('network'))
        wrapped.code = 'NETWORK'
        throw wrapped
      }
      if (!response.ok) {
        const wrapped = new Error(response.status === 401 || response.status === 403 ? t('unauthorized') : t('http', { status: response.status }))
        wrapped.code = 'HTTP'
        throw wrapped
      }
      const body = await response.json().catch(() => null)
      if (!body || body.type !== 'server-response' || !body.result) {
        const wrapped = new Error(t('badResponse'))
        wrapped.code = 'BAD_RESPONSE'
        throw wrapped
      }
      if (body.result.ok === false) {
        const error = new Error(hostErrorMessage(body.result.error) || 'request failed')
        error.code = body.result.error?.code
        error.failure = body.result.error
        throw error
      }
      return body.result.value
    }

    // ---------- 图标 ----------
    function SparkIcon({ size = 14 }) {
      return h('svg', { viewBox: '0 0 16 16', width: size, height: size, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true', style: { display: 'block' } },
        h('path', { d: 'M6.5 2.2l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z', fill: 'currentColor', stroke: 'none' }),
        h('path', { d: 'M11.6 8.6l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6z', fill: 'currentColor', stroke: 'none' }),
      )
    }
    function CloseIcon() {
      return h('svg', { viewBox: '0 0 16 16', width: 13, height: 13, fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', 'aria-hidden': 'true' },
        h('path', { d: 'M4 4l8 8M12 4l-8 8' }))
    }
    function UndoIcon() {
      return h('svg', { viewBox: '0 0 16 16', width: 13, height: 13, fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' },
        h('path', { d: 'M6 3.5L2.8 6.6 6 9.7M3.2 6.6h6a3.8 3.8 0 0 1 0 7.6H6.5' }))
    }

    // ---------- 面板定位（固定于视口，锚定工具行按钮） ----------
    function computePosition(anchor) {
      if (typeof window === 'undefined') return { left: 8, bottom: 8, width: 420, maxHeight: 420 }
      const vw = window.innerWidth || 1024
      const vh = window.innerHeight || 768
      const rect = anchor?.getBoundingClientRect?.()
      const margin = 10
      const width = Math.max(260, Math.min(560, vw - margin * 2))
      let left = rect ? rect.right - width : margin
      left = Math.max(margin, Math.min(left, vw - width - margin))
      // 优先放在按钮上方；上方空间不足时翻到下方。
      const above = rect ? Math.max(margin, rect.top - 10) : margin + 300
      const below = rect ? Math.max(margin, vh - rect.bottom - 10) : margin + 300
      // 面板自身 overflowY:auto，这里只给出可用高度上限；尽量用足空间但不超过 520。
      const maxHeight = Math.max(140, Math.min(620, above >= 300 ? above : below))
      const place = rect && above < 240 && below > above ? 'below' : 'above'
      if (place === 'above') {
        return { left, bottom: rect ? Math.max(margin, vh - rect.top + 8) : margin, width, maxHeight }
      }
      return { left, top: rect ? Math.min(vh - margin, rect.bottom + 8) : margin, width, maxHeight }
    }

    /** 把 Host 返回的问题统一成 {question, options, multiple}；旧式字符串问题退回文本输入。 */
    function normalizeQuestion(raw) {
      if (typeof raw === 'string') return { question: raw.trim(), options: [], multiple: false }
      const question = typeof raw?.question === 'string' ? raw.question.trim() : ''
      const options = Array.isArray(raw?.options)
        ? [...new Set(raw.options.filter(x => typeof x === 'string').map(x => x.trim()).filter(Boolean))].slice(0, 8)
        : []
      return { question, options, multiple: raw?.multiple === true }
    }

    // ---------- 面板组件 ----------
    function OptimizerPanel(props) {
      const {
        state, anchor, onReplace, onRetry, onCancel, onUndo, onClose,
        mode, intensity, modesList, intensitiesList, onSetMode, onSetIntensity,
        settingsChanged, onSubmitAnswers, onSkipQuestions,
      } = props
      const panelRef = useRef(null)
      const titleId = 'dsh-po-title'
      const [position, setPosition] = useState(() => computePosition(anchor))
      const [answers, setAnswers] = useState({})
      useEffect(() => {
        if (state.phase === 'questions') setAnswers({})
      }, [state.phase, state.questions])
      // 面板内的两个下拉：只在面板内部弹出。
      const [activeMenu, setActiveMenu] = useState(null) // 'mode' | 'intensity' | null
      const modeBtnRef = useRef(null)
      const intensityBtnRef = useRef(null)

      const reposition = useCallback(() => setPosition(computePosition(anchor)), [anchor])
      useEffect(() => {
        reposition()
        if (typeof window === 'undefined') return undefined
        const onScroll = (event) => {
          // 面板内部的滚动（长文本预览）不触发布局重算。
          if (panelRef.current && event.target instanceof Node && panelRef.current.contains(event.target)) return
          reposition()
        }
        const onResize = () => reposition()
        window.addEventListener('resize', onResize)
        window.addEventListener('scroll', onScroll, true)
        return () => {
          window.removeEventListener('resize', onResize)
          window.removeEventListener('scroll', onScroll, true)
        }
      }, [reposition])

      // 打开时把焦点移入面板（标题），关闭/卸载时把焦点还给触发按钮。
      useEffect(() => {
        const previous = typeof document !== 'undefined' ? document.activeElement : null
        const node = panelRef.current
        if (node && typeof node.focus === 'function') {
          try { node.focus({ preventScroll: true }) } catch { /* 某些环境不接受 options */ }
        }
        return () => {
          // 如果焦点还留在面板内（或已被移除），还给之前的元素（触发器 / 编辑器）。
          const active = typeof document !== 'undefined' ? document.activeElement : null
          const panelNode = panelRef.current
          if (previous && typeof previous.focus === 'function'
            && (!active || active === document.body || (panelNode && panelNode.contains(active)))) {
            try { previous.focus({ preventScroll: true }) } catch { /* ignore */ }
          }
        }
        // 仅在挂载/卸载时处理：面板在打开期间持续存在。
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [])

      // 关闭面板的指针/键盘行为：
      //  - 点面板外关闭（加载中也一样？不：加载中面板外的点击只忽略，避免误丢结果提示）。
      //  - Esc：只在焦点在面板内或触发按钮上时处理，不抢占宿主其他 Esc 行为。
      useEffect(() => {
        if (typeof document === 'undefined') return undefined
        const onPointerDown = (event) => {
          const target = event.target
          if (panelRef.current && target instanceof Node && panelRef.current.contains(target)) return
          if (anchor && target instanceof Node && anchor.contains(target)) return
          // 模式/强度菜单是 portal 到 body 的独立节点，不在 panelRef 内；
          // 点菜单项时不能当成"点面板外"，否则面板会在菜单项 onClick 前就关闭，
          // 导致改完设置立刻关面板、没机会点重试。
          if (target && typeof target.closest === 'function' && target.closest('[data-prompt-optimizer-menu]')) return
          if (state.phase === 'busy') return
          onClose()
        }
        const onKeyDown = (event) => {
          if (event.key !== 'Escape' || event.defaultPrevented) return
          const active = event.target
          // 菜单内的 Esc 由菜单自己处理（只关菜单、不关面板）；面板不抢。
          if (active && typeof active.closest === 'function' && active.closest('[data-prompt-optimizer-menu]')) return
          const inside = (panelRef.current && active instanceof Node && panelRef.current.contains(active))
            || (anchor && active instanceof Node && anchor.contains(active))
          if (!inside) return
          if (state.phase === 'busy') {
            // 加载中：Esc 明确取消请求。
            event.preventDefault()
            event.stopPropagation()
            onCancel()
          } else {
            event.preventDefault()
            event.stopPropagation()
            onClose()
          }
        }
        document.addEventListener('pointerdown', onPointerDown, true)
        document.addEventListener('keydown', onKeyDown, true)
        return () => {
          document.removeEventListener('pointerdown', onPointerDown, true)
          document.removeEventListener('keydown', onKeyDown, true)
        }
      }, [anchor, state.phase, onCancel, onClose])

      if (typeof document === 'undefined' || !document.body) return null

      let body = null
      const { phase } = state
      const titleText = t('panelTitle')
      const headerClose = () => {
        if (state.phase === 'busy') onCancel()
        else onClose()
      }
      if (phase === 'busy') {
        body = h('div', { style: S.body, role: 'status', 'aria-live': 'polite' },
          h('div', { style: S.loadingRow },
            h('span', { style: S.spinner, 'aria-hidden': 'true' }),
            h('div', { style: { display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 } },
              h('p', { style: { ...S.text, fontSize: 13, fontWeight: 500, maxHeight: 'none', overflow: 'visible' } }, state.asking ? t('questionsLoadingTitle') : t('loadingTitle')),
              h('p', { style: S.hint }, state.asking ? t('questionsLoadingHint') : t('loadingHint')),
            ),
          ),
          h('div', { style: S.actions }, h('span', { style: S.spacer }),
            h('button', { type: 'button', style: { ...S.btn, ...S.btnGhost }, onClick: onCancel }, t('cancel'))),
        )
      } else if (phase === 'questions') {
        const qs = (Array.isArray(state.questions) ? state.questions : []).map(normalizeQuestion).filter(q => q.question)
        const answerOf = (q, value) => {
          if (q.options.length === 0) return typeof value === 'string' ? value.trim() : ''
          if (q.multiple) return Array.isArray(value) ? value.join('、') : ''
          return typeof value === 'string' ? value : ''
        }
        body = h('div', { style: S.body, 'data-opt-questions': '1' },
          h('p', { style: S.sectionTitle }, t('questionsTitle')),
          h('p', { style: S.hint }, t('questionsHint')),
          h('div', { style: S.questionList },
            qs.map((q, i) => {
              const value = answers[i]
              const multiple = q.multiple
              return h('div', { key: i, style: S.questionItem },
                h('div', { style: S.questionHead },
                  h('span', { style: S.questionIndex, 'aria-hidden': 'true' }, String(i + 1)),
                  q.options.length > 0
                    ? h('span', { style: S.questionLabel }, q.question)
                    : h('label', { style: S.questionLabel, htmlFor: `dsh-po-q-${i}` }, q.question),
                ),
                q.options.length > 0
                  ? h('div', { style: S.optionList, role: multiple ? 'group' : 'radiogroup', 'aria-label': q.question },
                      q.options.map((opt, j) => {
                        const selected = multiple ? (Array.isArray(value) && value.includes(opt)) : value === opt
                        return h('button', {
                          key: j, type: 'button',
                          role: multiple ? 'checkbox' : 'radio',
                          'aria-checked': selected ? 'true' : 'false',
                          style: { ...S.option, ...(selected ? S.optionSelected : null) },
                          'data-opt-option': opt, 'data-opt-q': String(i),
                          onClick: () => setAnswers((prev) => {
                            if (multiple) {
                              const cur = Array.isArray(prev[i]) ? prev[i] : []
                              return { ...prev, [i]: cur.includes(opt) ? cur.filter(x => x !== opt) : [...cur, opt] }
                            }
                            return { ...prev, [i]: opt }
                          }),
                        },
                          h('span', { style: { ...S.optionMark, ...(multiple ? S.optionMarkMulti : null), ...(selected ? S.optionMarkOn : null) }, 'aria-hidden': 'true' }, selected ? '✓' : ''),
                          h('span', null, opt),
                        )
                      })
                    )
                  : h('input', {
                      id: `dsh-po-q-${i}`, type: 'text', style: S.questionInput,
                      value: typeof value === 'string' ? value : '', placeholder: t('questionPlaceholder'),
                      onChange: (event) => setAnswers((prev) => ({ ...prev, [i]: event.target.value })),
                    }),
              )
            }),
          ),
          h('div', { style: S.actions }, h('span', { style: S.spacer }),
            h('button', { type: 'button', style: { ...S.btn, ...S.btnGhost }, onClick: onSkipQuestions, 'data-opt-action': 'skip-questions' }, t('skipQuestions')),
            h('button', {
              type: 'button', style: { ...S.btn, ...S.btnPrimary },
              onClick: () => onSubmitAnswers(qs.map((q, i) => ({ question: q.question, answer: answerOf(q, answers[i]) })).filter(x => x.answer)),
              'data-opt-action': 'submit-answers',
            }, t('submitAnswers')),
          ),
        )
      } else if (phase === 'empty') {
        body = h('div', { style: S.body },
          h('p', { style: S.sectionTitle }, t('emptyTitle')),
          h('p', { style: S.hint }, t('emptyHint')),
          h('div', { style: S.actions }, h('span', { style: S.spacer }),
            h('button', { type: 'button', style: { ...S.btn, ...S.btnGhost }, onClick: onClose }, t('close'))),
        )
      } else if (phase === 'error') {
        body = h('div', { style: S.body },
          h('p', { role: 'alert', style: { ...S.notice, ...S.noticeError } }, state.message),
          h('div', { style: S.actions }, h('span', { style: S.spacer }),
            h('button', { type: 'button', style: { ...S.btn, ...S.btnGhost }, onClick: onClose }, t('close')),
            h('button', { type: 'button', style: { ...S.btn, ...S.btnPrimary }, onClick: onRetry }, t('retry'))),
        )
      } else if (phase === 'result' || phase === 'stale') {
        const { source, result } = state
        const fromLen = Array.from(source || '').length
        const toLen = Array.from(result?.prompt || '').length
        body = h('div', { style: S.body },
          h('div', { style: S.compare, role: 'group', 'aria-label': `${t('original')} / ${t('optimized')}` },
            h('div', { style: S.card, 'data-opt-section': 'original' },
              h('span', { style: { ...S.cardLabel, }, 'data-opt-label': 'original' }, t('original')),
              h('p', { style: { ...S.text, ...S.textMuted } }, source),
            ),
            h('div', { style: { ...S.card, ...S.cardAccent }, 'data-opt-section': 'optimized' },
              h('span', { style: { ...S.cardLabel, ...S.cardLabelAccent }, 'data-opt-label': 'optimized' }, t('optimized')),
              h('p', { style: S.text }, result?.prompt || ''),
            ),
          ),
          h('div', { style: S.meta, role: 'status', 'aria-live': 'polite' },
            h('span', null, t('charDelta', { from: fromLen, to: toLen })),
            result?.model ? h('span', null, t('model', { provider: result.model.provider, model: result.model.model })) : null,
            result?.mode ? h('span', { 'data-opt-mode': result.mode.resolved, 'data-opt-requested': result.mode.requested },
              t('modeUsed', { mode: modeUsageText(result.mode) })) : null,
            result?.intensity ? h('span', { 'data-opt-intensity': result.intensity.id },
              t('intensityUsed', { label: intensityLabelOf(result.intensity.id) })
              + (result.metrics && typeof result.metrics.targetMaxChars === 'number'
                ? t('intensityTarget', { max: result.metrics.targetMaxChars }) : '')) : null,
            phase === 'stale' ? h('span', { style: { color: 'var(--dsw-alias-state-warn-primary, var(--dsw-alias-label-secondary))' } }, t('staleLine', { title: t('staleTitle'), hint: t('staleHint') })) : null,
          ),
          result?.metrics && result.metrics.withinTarget === false
            ? h('p', { style: { ...S.notice, ...S.noticeWarn }, role: 'status', 'data-opt-over': '1' },
                t('intensityExceeded', {
                  ratio: result.metrics.ratio,
                  label: intensityLabelOf(result.intensity?.id ?? 'standard'),
                  max: result.intensity?.maxRatio ?? 2.2,
                }))
            : null,
          result?.lostPlaceholders && result.lostPlaceholders.length > 0
            ? h('p', { style: { ...S.notice, ...S.noticeWarn }, role: 'status', 'data-opt-lost-placeholders': '1' },
                t('lostPlaceholders', { names: result.lostPlaceholders.map(n => `{{${n}}}`).join('、') }))
            : null,
          result?.mode && Array.isArray(result.mode.cards) && result.mode.cards.length > 0
            ? h('p', { style: S.cardsUsed, 'data-opt-cards': result.mode.cards.map(c => c.id).join(' ') },
                t('cardsUsed', { cards: result.mode.cards.map(c => localizedText(c.title) || c.id).join('、') }))
            : null,
          h('div', { style: S.actions },
            h('span', { style: S.spacer }),
            h('button', { type: 'button', style: { ...S.btn, ...S.btnGhost }, onClick: onClose }, t('cancel')),
            h('button', { type: 'button', style: { ...S.btn, ...S.btnDanger }, onClick: onRetry }, t('retry')),
            h('button', { type: 'button', style: { ...S.btn, ...S.btnPrimary }, onClick: onReplace, 'data-opt-action': 'replace' }, t('replace')),
          ),
        )
      } else if (phase === 'replaced') {
        body = h('div', { style: S.body, role: 'status', 'aria-live': 'polite' },
          h('p', { style: S.sectionTitle }, t('replacedTitle')),
          h('p', { style: S.hint }, t('replacedHint')),
          h('div', { style: S.actions },
            h('span', { style: S.spacer }),
            h('button', { type: 'button', style: { ...S.btn, ...S.btnGhost }, onClick: onClose }, t('close')),
            h('button', { type: 'button', style: { ...S.btn, ...S.btnPrimary }, onClick: onUndo },
              h(UndoIcon), t('undo')),
          ),
        )
      } else if (phase === 'undone') {
        body = h('div', { style: S.body, role: 'status', 'aria-live': 'polite' },
          h('p', { style: S.sectionTitle }, t('undoTitle')),
          h('p', { style: S.hint }, t('undoHint')),
          h('div', { style: S.actions }, h('span', { style: S.spacer }),
            h('button', { type: 'button', style: { ...S.btn, ...S.btnPrimary }, onClick: onClose }, t('close'))),
        )
      } else {
        return null
      }

      const style = { ...S.panel, left: position.left, width: position.width, maxHeight: position.maxHeight,
        ...(position.top !== undefined ? { top: position.top } : { bottom: position.bottom }) }

      return React.createElement(React.Fragment, null,
        h('style', null, PANEL_CSS),
        require('react-dom').createPortal(
          h('div', {
            ref: panelRef, style, role: 'dialog', 'aria-label': titleText, 'aria-labelledby': titleId,
            'aria-modal': 'false', 'data-prompt-optimizer-panel': phase, tabIndex: -1,
          },
          h('div', { style: S.header },
            h('span', { style: S.sparkBadge }, h(SparkIcon, { size: 15 })),
            h('h3', { id: titleId, style: S.title }, titleText),
            h('button', { type: 'button', style: S.iconBtn, 'aria-label': phase === 'busy' ? t('cancel') : t('close'), title: phase === 'busy' ? t('cancel') : t('close'), onClick: headerClose }, h(CloseIcon)),
          ),
          phase === 'result' || phase === 'stale' ? h('p', { style: S.hint }, t('panelHint')) : null,
          // 面板内的改写设置：模式与强度；只在非加载态可用。
          h('div', { style: S.settingsRow, 'data-opt-settings': '1' },
            h('span', { style: S.settingsCaption }, t('settingsHint')),
            h('button', {
              type: 'button', style: { ...S.settingsSelect, ...(phase === 'busy' ? S.settingsSelectDisabled : null) },
              disabled: phase === 'busy' ? true : undefined,
              ref: modeBtnRef,
              'aria-haspopup': 'menu', 'aria-expanded': activeMenu === 'mode' ? 'true' : 'false',
              'data-opt-setting': 'mode', 'data-mode-id': mode,
              onClick: () => setActiveMenu(activeMenu === 'mode' ? null : 'mode'),
            }, h('span', null, `${t('modeMenuLabel')}：${modeLabelOf(mode)}`), h(CaretIcon)),
            h('button', {
              type: 'button', style: { ...S.settingsSelect, ...(phase === 'busy' ? S.settingsSelectDisabled : null) },
              disabled: phase === 'busy' ? true : undefined,
              ref: intensityBtnRef,
              'aria-haspopup': 'menu', 'aria-expanded': activeMenu === 'intensity' ? 'true' : 'false',
              'data-opt-setting': 'intensity', 'data-intensity-id': intensity,
              onClick: () => setActiveMenu(activeMenu === 'intensity' ? null : 'intensity'),
            }, h('span', null, `${t('intensityMenuLabel')}：${intensityLabelOf(intensity)}`), h(CaretIcon)),
            settingsChanged ? h('span', { style: S.settingsChanged, 'data-opt-settings-changed': '1' }, t('settingsChanged')) : null,
          ),
          body,
          ),
          document.body,
        ),
        activeMenu === 'mode' && Array.isArray(modesList)
          ? h(ModeMenu, {
              anchor: modeBtnRef.current,
              items: modesList,
              value: mode,
              onPick: (id) => { onSetMode(id); setActiveMenu(null) },
              onClose: () => setActiveMenu(null),
              menuLabel: t('modeMenuTitle'), title: t('modeMenuTitle'), hint: t('modeMenuHint'),
              footer: serverKnowledgeStats && serverKnowledgeStats.cards
                ? h('p', { style: { ...S.modeMenuHint, padding: '4px 8px 2px' } }, t('modeLibraryNote', { cards: serverKnowledgeStats.cards, modes: serverKnowledgeStats.modes }))
                : null,
            })
          : null,
        activeMenu === 'intensity' && Array.isArray(intensitiesList)
          ? h(ModeMenu, {
              anchor: intensityBtnRef.current,
              items: intensitiesList,
              value: intensity,
              onPick: (id) => { onSetIntensity(id); setActiveMenu(null) },
              onClose: () => setActiveMenu(null),
              menuLabel: t('intensityMenuTitle'), title: t('intensityMenuTitle'), hint: t('intensityMenuHint'),
              idPrefix: 'dsh-po-intensity', itemIdKey: 'data-intensity-id',
              menuTestId: 'data-prompt-optimizer-intensity-menu',
            })
          : null,
      )
    }

    // ---------- 工具行按钮 + 模式选择器 ----------
    function OptimizerButton(props) {
      const { sessionId, inputActions, useInput } = props
      const draft = useInput((s) => s.draft)
      const phase = useInput((s) => s.phase)
      const draftRev = useInput((s) => s.draftRev)

      const [hover, setHover] = useState(false)
      const [open, setOpen] = useState(false)
      const [state, setState] = useState({ phase: 'idle' })
      // 语言变化时强制重渲染，让 t() 读到新的 currentLang。
      const [, setLangTick] = useState(0)
      const anchorRef = useRef(null)
      const abortRef = useRef(null)
      const clarificationsRef = useRef([])
      const inputActionsRef = useRef(inputActions)
      const draftRef = useRef(draft)
      inputActionsRef.current = inputActions
      draftRef.current = draft
      /** replace 后等待草稿回读到预期值；超时未回读则报错。 */
      const pendingExpectRef = useRef(null)
      const verifyTimerRef = useRef(null)

      // 改写模式与强度：初始读本地偏好；挂载后向 Host 取目录（失败保留本地兜底）。
      const [mode, setMode] = useState(readStoredMode)
      const modeRef = useRef(mode)
      modeRef.current = mode
      const [modesList, setModesList] = useState(fallbackModes)
      const [modeCatalogLoaded, setModeCatalogLoaded] = useState(false)
      const [intensity, setIntensity] = useState(readStoredIntensity)
      const intensityRef = useRef(intensity)
      intensityRef.current = intensity
      const [intensitiesList, setIntensitiesList] = useState(fallbackIntensities)
      useEffect(() => {
        let alive = true
        loadServerModes().then((list) => {
          if (!alive || !Array.isArray(list) || list.length === 0) return
          setModesList(list)
          setModeCatalogLoaded(true)
          // 若本地存的模式 Host 已不提供，回退到 auto。
          if (!list.some(m => m.id === modeRef.current)) {
            modeRef.current = 'auto'
            setMode('auto')
            storeMode('auto')
          }
        })
        if (typeof loadServerIntensities === 'function') {
          loadServerIntensities().then((list) => {
            if (!alive || !Array.isArray(list) || list.length === 0) return
            setIntensitiesList(list)
            if (!list.some(x => x.id === intensityRef.current)) {
              intensityRef.current = 'standard'
              setIntensity('standard')
              storeIntensity('standard')
            }
          })
        }
        return () => { alive = false }
      }, [])
      const clockRef = useRef(null)
      useEffect(() => () => { if (clockRef.current) clearTimeout(clockRef.current) }, [])

      // 语言跟随宿主：订阅在 apply() 层维护 currentLang，并通过 langRevision 订阅把变化推给本组件。
      useEffect(() => {
        const unsubscribe = props.subscribeLang ? props.subscribeLang(() => setLangTick(v => v + 1)) : undefined
        return () => { if (typeof unsubscribe === 'function') unsubscribe() }
      }, [])

      // 卸载或会话切换时清理在途请求：中止浏览器请求，并通知 Host 取消（避免后台继续消耗模型额度）。
      useEffect(() => () => {
        if (verifyTimerRef.current) { clearTimeout(verifyTimerRef.current); verifyTimerRef.current = null }
        pendingExpectRef.current = null
        if (abortRef.current) {
          const controller = abortRef.current
          abortRef.current = null
          controller.abort()
          rpc(CANCEL_ENDPOINT, { sessionId: String(sessionId) }).catch(() => {})
        }
      }, [sessionId])

      // 记录「发起优化时的草稿」：发起后若输入框内容被用户改动，结果面板会提示“草稿已变化”。
      const isStale = useCallback((value) => {
        const now = draftRef.current
        return typeof value?.snapshotDraft === 'string' && now !== value.snapshotDraft
      }, [])

      // 读取「发起优化时的草稿」：优先用最新 ref（宿主编辑器每次输入后会更新 draft）。
      const run = useCallback(async ({ askQuestions = true } = {}) => {
        const current = draftRef.current
        const text = String(current ?? '')
        if (!text.trim()) {
          setState({ phase: 'empty' })
          setOpen(true)
          return
        }
        if (abortRef.current) abortRef.current.abort()
        const controller = new AbortController()
        abortRef.current = controller
        const ask = askQuestions && intensityRef.current === 'deep'
        setState({ phase: 'busy', asking: ask })
        setOpen(true)
        try {
          if (ask) {
            try {
              const asked = await rpc(QUESTIONS_ENDPOINT, { draft: text, sessionId: String(sessionId), mode: modeRef.current, intensity: intensityRef.current }, controller.signal)
              if (abortRef.current !== controller) return
              const qs = Array.isArray(asked?.questions) ? asked.questions.map(normalizeQuestion).filter(q => q.question) : []
              if (qs.length > 0) {
                setState({ phase: 'questions', questions: qs, snapshotDraft: text, source: text })
                return
              }
            } catch (error) {
              if (abortRef.current !== controller) return
              if (error?.name === 'AbortError') {
                setState({ phase: 'idle' })
                setOpen(false)
                return
              }
              // 问题生成失败不阻塞优化：继续直接改写。
            }
          }
          const value = await rpc(ENDPOINT, {
            draft: text, sessionId: String(sessionId), mode: modeRef.current, intensity: intensityRef.current,
            clarifications: clarificationsRef.current,
          }, controller.signal)
          if (abortRef.current !== controller) return
          if (!value || value.ok !== true) {
            setState({ phase: 'error', message: hostErrorMessage(value), code: value?.code })
            return
          }
          // 快照以发起时的草稿为准：渲染时若输入框内容已被改，会标为 stale。
          setState({ phase: 'result', snapshotDraft: text, source: text, result: value })
        } catch (error) {
          if (abortRef.current !== controller) return
          if (error?.name === 'AbortError') {
            setState({ phase: 'idle' })
            setOpen(false)
            return
          }
          if (error?.code === 'NETWORK' || error?.code === 'HTTP' || error?.code === 'BAD_RESPONSE') {
            setState({ phase: 'error', message: error.message || t('network') })
            return
          }
          setState({ phase: 'error', message: hostErrorMessage(error?.failure) })
        } finally {
          if (abortRef.current === controller) abortRef.current = null
        }
      }, [draftRev, sessionId])

      // 关闭面板：丢弃展示态回到 idle。结果/错误等不会被下一次点击覆盖——下一次点击会重新发起。
      const close = useCallback(() => {
        setOpen(false)
        clarificationsRef.current = []
        setState((prev) => (prev.phase === 'idle' ? prev : { phase: 'idle' }))
      }, [])

      const cancel = useCallback(() => {
        const controller = abortRef.current
        if (controller) {
          abortRef.current = null
          controller.abort()
          rpc(CANCEL_ENDPOINT, { sessionId: String(sessionId) }).catch(() => {})
        }
        clarificationsRef.current = []
        setState({ phase: 'idle' })
        setOpen(false)
      }, [sessionId])

      /** 把文本写回草稿并持久化；返回是否成功（写失败时不改动面板状态）。 */
      const writeDraft = useCallback((value) => {
        const actions = inputActionsRef.current
        if (!actions || typeof actions.setDraft !== 'function') return false
        try {
          actions.setDraft(value)
        } catch {
          return false
        }
        // setDraft 是 void；回读草稿确认真的写进去了（父组件 state 更新后再检查）。
        try { actions.persistDraft?.() } catch { /* 持久化失败不影响已写入编辑器的内容 */ }
        return true
      }, [])

      const replace = useCallback(() => {
        const prev = draftRef.current
        const next = state.result?.prompt
        if (typeof next !== 'string' || !next) return
        const ok = writeDraft(next)
        if (!ok) {
          setState({ phase: 'error', message: t('replaceFailed') })
          return
        }
        setState({ phase: 'replaced', backup: prev })
        // 回读确认：宿主编辑器异步把新文本发布回 props，`draft` 变成 next 才算写入成功。
        // 在预期时间内没等到就如实报错，而不是假装成功。
        pendingExpectRef.current = next
        if (verifyTimerRef.current) clearTimeout(verifyTimerRef.current)
        verifyTimerRef.current = setTimeout(() => {
          verifyTimerRef.current = null
          if (pendingExpectRef.current === next && draftRef.current !== next) {
            pendingExpectRef.current = null
            setState({ phase: 'error', message: t('replaceFailed') })
          }
        }, 1200)
      }, [state.result, writeDraft])

      // 草稿订阅到了预期值：视为回读确认成功。
      useEffect(() => {
        if (pendingExpectRef.current !== null && draft === pendingExpectRef.current) {
          pendingExpectRef.current = null
          if (verifyTimerRef.current) { clearTimeout(verifyTimerRef.current); verifyTimerRef.current = null }
        }
      }, [draft])

      const undo = useCallback(() => {
        const backup = state.backup
        if (typeof backup !== 'string') return
        const ok = writeDraft(backup)
        if (!ok) {
          setState({ phase: 'error', message: t('replaceFailed') })
          return
        }
        setState({ phase: 'undone' })
      }, [state.backup, writeDraft])

      // 面板何时显示"设置已更改"提示。
      const [settingsChanged, setSettingsChanged] = useState(false)

      // 面板内的模式/强度变更：记到 ref（run() 读 ref），并提示需要点重试应用。
      const panelSetMode = (id) => {
        if (busy) return
        modeRef.current = id
        setMode(id)
        storeMode(id)
        setSettingsChanged(true)
      }
      const panelSetIntensity = (id) => {
        if (busy) return
        intensityRef.current = id
        setIntensity(id)
        storeIntensity(id)
        setSettingsChanged(true)
      }
      const retry = useCallback(() => {
        setSettingsChanged(false)
        void run({ askQuestions: false })
      }, [run])

      const submitAnswers = useCallback((pairs) => {
        clarificationsRef.current = Array.isArray(pairs)
          ? pairs.filter(x => x && typeof x.answer === 'string' && x.answer.trim())
          : []
        void run({ askQuestions: false })
      }, [run])

      const skipQuestions = useCallback(() => {
        clarificationsRef.current = []
        void run({ askQuestions: false })
      }, [run])

      // 在途期间草稿被改：把结果标为 stale 的展示交给渲染时的计算，不擅自丢弃结果。
      if (typeof inputActions === 'undefined') return null

      const busy = state.phase === 'busy'
      const locked = phase === 'sending' || phase === 'submitting' || phase === 'adjudicating'
      const title = busy ? t('busy') : t('label')
      const chipStyle = { ...S.chip, ...(hover ? S.chipHover : null), ...(busy ? S.chipBusy : null), ...(open ? S.chipHover : null) }
      if (busy) chipStyle.cursor = 'default'

      const shown = busy ? state : (state.phase === 'result' && isStale(state) ? { ...state, phase: 'stale' } : state)

      // 工具栏只保留一枚「优化提示词」按钮；模式与强度在面板里选。
      return h('span', { ref: anchorRef, style: S.chipRoot, 'data-prompt-optimizer': 'root' },
        h('button', {
          type: 'button',
          style: chipStyle,
          title,
          'aria-label': title,
          'aria-haspopup': 'dialog',
          'aria-expanded': open ? 'true' : 'false',
          'aria-busy': busy ? 'true' : 'false',
          'data-prompt-optimizer-trigger': '1',
          disabled: locked && !busy ? true : undefined,
          onMouseEnter: () => setHover(true),
          onMouseLeave: () => setHover(false),
          onMouseDown: (event) => event.preventDefault(),
          onClick: () => {
            if (busy) { setOpen(true); return }
            if (locked) return
            // 已有结果面板打开着：点击触发按钮不再重复请求，保持面板。
            if (open && (state.phase === 'result' || state.phase === 'stale' || state.phase === 'questions')) return
            setSettingsChanged(false)
            void run()
          },
        },
          busy ? h('span', { style: S.spinner, 'aria-hidden': 'true' }) : h(SparkIcon, { size: 14 }),
          h('span', { style: S.chipLabel, 'data-prompt-optimizer-label': '1' }, busy ? t('busy') : t('label')),
        ),
        open
          ? h(OptimizerPanel, {
              state: shown,
              anchor: anchorRef.current,
              onReplace: replace,
              onRetry: retry,
              onCancel: cancel,
              onUndo: undo,
              onClose: () => { setSettingsChanged(false); close() },
              mode, intensity, modesList, intensitiesList,
              onSetMode: panelSetMode,
              onSetIntensity: panelSetIntensity,
              settingsChanged,
              onSubmitAnswers: submitAnswers,
              onSkipQuestions: skipQuestions,
            })
          : null,
      )
    }

    // 插件入口：在 apply() 里订阅宿主 locale / <html lang>，把语言变化推给已挂载的组件。
    return {
      inject: ['slots'],
      apply(ctx) {
        /** @type {Set<() => void>} */
        const langListeners = new Set()
        const setLang = (next) => {
          if (next === currentLang) return
          currentLang = next
          for (const fn of langListeners) { try { fn() } catch { /* ignore */ } }
        }
        const readLocale = () => {
          const locale = typeof ctx.get === 'function' ? ctx.get('locale') : ctx.locale
          if (!locale || typeof locale.getSnapshot !== 'function') return null
          try {
            const snap = locale.getSnapshot()
            const active = snap && typeof snap.active === 'string' ? snap.active : ''
            return active ? (active.toLowerCase().startsWith('en') ? 'en' : 'zh') : null
          } catch { return null }
        }
        try {
          currentLang = readLocale() || detectLanguage()
        } catch { currentLang = detectLanguage() }

        const subscribeLang = (fn) => {
          langListeners.add(fn)
          return () => langListeners.delete(fn)
        }

        // 订阅宿主 locale 服务；没有就退化为观察 <html lang> 属性。
        if (typeof ctx.effect === 'function') {
          ctx.effect(() => {
            const locale = typeof ctx.get === 'function' ? ctx.get('locale') : ctx.locale
            if (locale && typeof locale.subscribe === 'function' && typeof locale.getSnapshot === 'function') {
              const sync = () => {
                const next = readLocale() || detectLanguage()
                setLang(next)
              }
              let dispose
              try { dispose = locale.subscribe(sync) } catch { dispose = undefined }
              if (typeof dispose === 'function') return dispose
            }
            let observer
            if (typeof MutationObserver === 'function' && typeof document !== 'undefined') {
              observer = new MutationObserver(() => setLang(detectLanguage()))
              observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] })
            }
            return () => { if (observer) observer.disconnect() }
          })
        }

        ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
          name: 'conversation.input.right',
          id: SLOT_ID,
          order: 5,
          label: () => t('label'),
        }, (props) => h(OptimizerButton, { ...props, subscribeLang })))
      },
    }
  },
})
