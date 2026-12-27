window.__ModuleLoader__.load({
  id: '@local/dsh-minimax-voice-chat',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useRef } = React

    const NS = 'minimaxVoiceChat'
    const STORAGE_KEY = 'dsh.minimax-voice-chat.shortcut.v1'
    const DEFAULT_SHORTCUT = 'Shift+Z'
    const MAX_RECORD_SECONDS = 60
    const SILENCE_MS = 1500
    const IDLE_TIMEOUT_MS = 30000
    const TICK_MS = 80

    const zh = {
      'dock.launch': '语音对话',
      'dock.stop': '停止',
      'dock.hint': '开始或停止连续语音对话',
      'dock.hintSwitchPrefix': '按',
      'dock.hintSwitchSuffix': '可随时停止',
      'dock.idleHint': '开始连续语音对话',
      'dock.wakeListening': '待机唤醒中：叫',
      'dock.wakeSuffix': '就能开始连续对话',
      'phase.starting': '正在打开麦克风…',
      'phase.listening': '正在聆听…说完停顿一下就会自动发送',
      'phase.transcribing': '正在识别…',
      'phase.sending': '正在发送…',
      'phase.waiting': '正在等待回复…（可以随时说话插话）',
      'phase.speaking': '正在朗读回复…（可以直接说话打断）',
      'phase.error': '语音对话出错',
      'msg.noMic': '无法打开麦克风：浏览器不支持或没有麦克风。',
      'msg.permission': '麦克风权限被拒绝，请在浏览器里允许后重试。',
      'msg.noSpeech': '30 秒没听到声音，已退出语音对话。',
      'msg.noAudio': '没有录到可用的声音。',
      'msg.transcribeFailed': '语音识别失败',
      'msg.draftNotEmpty': '输入框里已有内容。请先清空或发送后再开始语音对话。',
      'msg.busy': '当前会话还在运行。请等它结束后再开始语音对话。',
      'msg.pending': '当前会话需要你手动确认或回答问题，语音对话已停止。',
      'msg.noReply': '这一轮没有等到可朗读的回复。',
      'msg.readFailed': '朗读回复失败',
      'msg.failed': '语音对话出错',
      'msg.audioUnsupported': '当前环境不支持音频播放。',
      'msg.wakeFailed': '待机唤醒检测失败',
      'settings.title': '连续语音对话 · 快捷键',
      'settings.desc': '按快捷键开始或停止连续语音对话。开始后会自动录音，停顿约 1.5 秒后自动发送；回复完成后用内置朗读（当前 MiniMax 少女音色）朗读，读完自动继续听。',
      'settings.shortcut': '快捷键',
      'settings.record': '录制快捷键',
      'settings.recording': '请按下新的快捷键…（按 Esc 取消）',
      'settings.save': '保存',
      'settings.reset': '恢复默认',
      'settings.saved': '快捷键已保存',
      'settings.invalid': '快捷键格式无效。请使用“修饰键 + 按键”的写法，例如 Shift+Z 或 Ctrl+Shift+V。',
      'settings.defaultHint': '默认是 Shift+Z，也可以直接输入，例如 Ctrl+Shift+V。',
      'settings.appOnly': '快捷键只在 DSH 窗口获得焦点时生效；当输入框里正在输入文字时，不会抢走你打的字。',
      'settings.wakeTitle': '待机唤醒',
      'settings.wakeEnable': '开启待机唤醒',
      'settings.wakeWords': '唤醒词',
      'settings.wakeWordsHint': '用逗号或顿号分隔，默认是：贾维斯，大肥鱼。',
      'settings.wakeSave': '保存唤醒设置',
      'settings.wakeSaved': '待机唤醒设置已保存',
      'settings.wakeInvalid': '至少要填一个唤醒词。',
      'settings.wakePrivacy': '开启后，当前会话页面会一直开着麦克风待命；只有你说话时才把短录音发给当前听写提供方（现在是 MiniMax）做唤醒词检测，会消耗额度。关闭开关即释放麦克风。也可以继续说唤醒词加指令，例如“贾维斯，帮我查一下天气”。',
    }

    const en = {
      'dock.launch': 'Voice chat',
      'dock.stop': 'Stop',
      'dock.hint': 'Start or stop continuous voice chat',
      'dock.hintSwitchPrefix': 'Press',
      'dock.hintSwitchSuffix': 'to stop',
      'dock.idleHint': 'Start continuous voice chat',
      'dock.wakeListening': 'Wake word standby: say',
      'dock.wakeSuffix': 'to start continuous voice chat',
      'phase.starting': 'Opening the microphone…',
      'phase.listening': 'Listening… a pause sends your message',
      'phase.transcribing': 'Transcribing…',
      'phase.sending': 'Sending…',
      'phase.waiting': 'Waiting for the reply… (speak to interject)',
      'phase.speaking': 'Reading the reply aloud… (speak to interrupt)',
      'phase.error': 'Voice chat failed',
      'msg.noMic': 'Cannot open the microphone: it is unavailable in this browser.',
      'msg.permission': 'Microphone permission was denied. Allow it and try again.',
      'msg.noSpeech': 'No speech for 30 seconds; voice chat stopped.',
      'msg.noAudio': 'The recording contained no usable audio.',
      'msg.transcribeFailed': 'Speech recognition failed',
      'msg.draftNotEmpty': 'The composer already has text. Clear or send it before starting voice chat.',
      'msg.busy': 'This session is still running. Wait for it to finish before starting voice chat.',
      'msg.pending': 'This session needs you to confirm or answer something. Voice chat stopped.',
      'msg.noReply': 'No reply that can be read aloud arrived for this turn.',
      'msg.readFailed': 'Reading the reply aloud failed',
      'msg.failed': 'Voice chat failed',
      'msg.audioUnsupported': 'Audio playback is not supported in this environment.',
      'msg.wakeFailed': 'Wake word detection failed',
      'settings.title': 'Continuous voice chat · Shortcut',
      'settings.desc': 'Press the shortcut to start or stop continuous voice chat. It records automatically, sends after a pause of about 1.5 seconds, reads the finished reply through the built-in Read aloud provider (currently MiniMax 少女), and resumes listening when playback ends.',
      'settings.shortcut': 'Shortcut',
      'settings.record': 'Record shortcut',
      'settings.recording': 'Press the new shortcut… (Esc cancels)',
      'settings.save': 'Save',
      'settings.reset': 'Reset',
      'settings.saved': 'Shortcut saved',
      'settings.invalid': 'Invalid shortcut. Use modifiers plus a key, such as Shift+Z or Ctrl+Shift+V.',
      'settings.defaultHint': 'The default is Shift+Z. You can also type a shortcut such as Ctrl+Shift+V.',
      'settings.appOnly': 'The shortcut works while the DSH window has focus. It does not steal typed letters while you are writing in a field.',
      'settings.wakeTitle': 'Wake word',
      'settings.wakeEnable': 'Enable wake word in standby',
      'settings.wakeWords': 'Wake words',
      'settings.wakeWordsHint': 'Separate words with commas. Defaults: 贾维斯, 大肥鱼.',
      'settings.wakeSave': 'Save wake settings',
      'settings.wakeSaved': 'Wake settings saved',
      'settings.wakeInvalid': 'Enter at least one wake word.',
      'settings.wakePrivacy': 'When enabled, the microphone stays on while this conversation is on screen. Only when you speak is a short recording sent to the current dictation provider (currently MiniMax) for wake-word detection, which uses quota. Turn it off to release the microphone. You can also include a request, e.g. “贾维斯，帮我查一下天气”.',
    }

    // ---------------------------------------------------------------- shortcuts

    const MODIFIER_NAMES = new Map([
      ['ctrl', 'ctrl'], ['control', 'ctrl'], ['alt', 'alt'], ['option', 'alt'],
      ['shift', 'shift'], ['meta', 'meta'], ['cmd', 'meta'], ['command', 'meta'],
      ['win', 'meta'], ['super', 'meta'],
    ])
    const KEY_ALIASES = new Map([
      ['space', 'Space'], ['spacebar', 'Space'], ['enter', 'Enter'], ['return', 'Enter'],
      ['tab', 'Tab'], ['escape', 'Escape'], ['esc', 'Escape'], ['backspace', 'Backspace'],
      ['delete', 'Delete'], ['insert', 'Insert'], ['home', 'Home'], ['end', 'End'],
      ['pageup', 'PageUp'], ['pagedown', 'PageDown'], ['up', 'ArrowUp'], ['down', 'ArrowDown'],
      ['left', 'ArrowLeft'], ['right', 'ArrowRight'], ['arrowup', 'ArrowUp'], ['arrowdown', 'ArrowDown'],
      ['arrowleft', 'ArrowLeft'], ['arrowright', 'ArrowRight'],
    ])
    const MODIFIER_KEYS = new Set(['Control', 'Alt', 'Shift', 'Meta', 'OS'])

    function normalizeKeyToken(token) {
      if (typeof token !== 'string' || token.length === 0) return ''
      if (token.length === 1) return token.toUpperCase()
      const lower = token.toLowerCase()
      if (KEY_ALIASES.has(lower)) return KEY_ALIASES.get(lower)
      if (/^f([1-9]|1[0-2])$/.test(lower)) return lower.toUpperCase()
      return ''
    }

    function parseShortcut(value) {
      const raw = String(value == null ? '' : value).trim()
      if (!raw) return { ok: false }
      const tokens = raw.split('+').map(part => part.trim()).filter(Boolean)
      if (tokens.length === 0) return { ok: false }
      const mods = { ctrl: false, alt: false, shift: false, meta: false }
      let key = ''
      let hasMain = false
      for (const token of tokens) {
        const modifier = MODIFIER_NAMES.get(token.toLowerCase())
        if (modifier !== undefined) {
          if (mods[modifier]) return { ok: false }
          mods[modifier] = true
          continue
        }
        if (hasMain) return { ok: false }
        const normalized = normalizeKeyToken(token)
        if (!normalized) return { ok: false }
        key = normalized
        hasMain = true
      }
      if (!hasMain) return { ok: false }
      const parts = []
      if (mods.ctrl) parts.push('Ctrl')
      if (mods.alt) parts.push('Alt')
      if (mods.shift) parts.push('Shift')
      if (mods.meta) parts.push('Meta')
      parts.push(key)
      return { ok: true, mods, key, text: parts.join('+') }
    }

    function matchesEvent(event, parsed) {
      if (!parsed.ok) return false
      if (normalizeKeyToken(event.key) !== parsed.key) return false
      return event.ctrlKey === parsed.mods.ctrl && event.altKey === parsed.mods.alt &&
        event.shiftKey === parsed.mods.shift && event.metaKey === parsed.mods.meta
    }

    function comboTextFromEvent(event) {
      if (MODIFIER_KEYS.has(event.key)) return ''
      const key = normalizeKeyToken(event.key)
      if (!key) return ''
      const parts = []
      if (event.ctrlKey) parts.push('Ctrl')
      if (event.altKey) parts.push('Alt')
      if (event.shiftKey) parts.push('Shift')
      if (event.metaKey) parts.push('Meta')
      parts.push(key)
      return parts.join('+')
    }

    let cachedShortcut = null
    const shortcutListeners = new Set()
    let shortcutCaptureActive = false

    function readShortcut() {
      if (cachedShortcut !== null) return cachedShortcut
      let value = DEFAULT_SHORTCUT
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY)
        if (stored) {
          const parsed = parseShortcut(stored)
          if (parsed.ok) value = parsed.text
        }
      } catch (error) { /* localStorage may be unavailable */ }
      cachedShortcut = value
      return value
    }

    function saveShortcut(value) {
      const parsed = parseShortcut(value)
      if (!parsed.ok) return { ok: false }
      cachedShortcut = parsed.text
      try { window.localStorage.setItem(STORAGE_KEY, parsed.text) } catch (error) { /* keep in memory */ }
      for (const listener of shortcutListeners) {
        try { listener() } catch (error) { /* ignore subscriber failures */ }
      }
      return { ok: true, text: parsed.text }
    }

    function subscribeShortcut(listener) {
      shortcutListeners.add(listener)
      return () => { shortcutListeners.delete(listener) }
    }

    function useShortcutValue() {
      const [value, setValue] = useState(readShortcut)
      useEffect(() => subscribeShortcut(() => setValue(readShortcut())), [])
      return value
    }

    // -------------------------------------------------------------- wake words

    const WAKE_STORAGE_KEY = 'dsh.minimax-voice-chat.wake.v1'
    const DEFAULT_WAKE_WORDS = ['贾维斯', '大肥鱼']
    let cachedWakeConfig = null
    const wakeListeners = new Set()

    function splitWakeWords(value) {
      const parts = Array.isArray(value) ? value : String(value == null ? '' : value).split(/[,，、;；\n]+/)
      const words = []
      for (const part of parts) {
        const word = String(part).trim()
        if (word && !words.includes(word)) words.push(word)
      }
      return words
    }

    function readWakeConfig() {
      if (cachedWakeConfig !== null) return cachedWakeConfig
      let config = { enabled: true, words: DEFAULT_WAKE_WORDS.slice() }
      try {
        const stored = window.localStorage.getItem(WAKE_STORAGE_KEY)
        if (stored) {
          const parsed = JSON.parse(stored)
          if (parsed && typeof parsed === 'object') {
            if (typeof parsed.enabled === 'boolean') config.enabled = parsed.enabled
            const words = splitWakeWords(parsed.words)
            if (words.length > 0) config.words = words
          }
        }
      } catch (error) { /* use defaults */ }
      cachedWakeConfig = config
      return config
    }

    function saveWakeConfig(input) {
      const words = splitWakeWords(input && input.words)
      if (words.length === 0) return { ok: false }
      const config = { enabled: input.enabled !== false, words }
      cachedWakeConfig = config
      try { window.localStorage.setItem(WAKE_STORAGE_KEY, JSON.stringify(config)) } catch (error) { /* keep in memory */ }
      for (const listener of wakeListeners) {
        try { listener() } catch (error) { /* ignore subscriber failures */ }
      }
      return { ok: true, config }
    }

    function subscribeWakeConfig(listener) {
      wakeListeners.add(listener)
      return () => { wakeListeners.delete(listener) }
    }

    function useWakeConfig() {
      const [value, setValue] = useState(readWakeConfig)
      useEffect(() => subscribeWakeConfig(() => setValue(readWakeConfig())), [])
      return value
    }

    function escapeRegExp(text) {
      return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    }

    /**
     * Look for a configured wake word in a transcript. Characters may be
     * separated by whitespace by the recognizer. Text after the wake word is
     * returned as the first request.
     */
    function extractWakeWord(text, words) {
      for (const word of words) {
        const chars = Array.from(word).filter(ch => ch.trim().length > 0)
        if (chars.length === 0) continue
        const pattern = chars.map(ch => escapeRegExp(ch)).join('\\s*')
        const match = text.match(new RegExp(pattern, 'i'))
        if (!match) continue
        const rest = (text.slice(0, match.index) + ' ' + text.slice(match.index + match[0].length))
          .replace(/^[\s,，。.、!！?？:：;；~～-]+/, '')
          .replace(/[\s,，。.、!！?？:：;；~～-]+$/, '')
          .trim()
        return { matched: true, rest }
      }
      return { matched: false, rest: text }
    }

    function isEditableTarget(target) {
      if (!target || typeof target !== 'object') return false
      const element = target.nodeType === 1 ? target : target.parentElement
      if (!element) return false
      if (element.isContentEditable) return true
      const tag = typeof element.tagName === 'string' ? element.tagName.toLowerCase() : ''
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return true
      const role = typeof element.getAttribute === 'function' ? element.getAttribute('role') : null
      return role === 'textbox' || role === 'combobox'
    }

    // ------------------------------------------------------------------- audio

    function delay(ms, signal) {
      return new Promise((resolve) => {
        if (signal && signal.aborted) { resolve(); return }
        let timer = 0
        const done = () => {
          clearTimeout(timer)
          if (signal) signal.removeEventListener('abort', done)
          resolve()
        }
        timer = setTimeout(done, ms)
        if (signal) signal.addEventListener('abort', done, { once: true })
      })
    }

    function encodeWave(samples) {
      const bytes = new Uint8Array(44 + samples.length * 2)
      const view = new DataView(bytes.buffer)
      const text = (at, value) => { for (let i = 0; i < value.length; i++) bytes[at + i] = value.charCodeAt(i) }
      text(0, 'RIFF'); view.setUint32(4, bytes.length - 8, true); text(8, 'WAVE'); text(12, 'fmt ')
      view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true)
      view.setUint32(24, 16000, true); view.setUint32(28, 32000, true)
      view.setUint16(32, 2, true); view.setUint16(34, 16, true); text(36, 'data')
      view.setUint32(40, samples.length * 2, true)
      for (let i = 0; i < samples.length; i++) {
        const value = Math.max(-1, Math.min(1, samples[i]))
        view.setInt16(44 + i * 2, Math.round(value * (value < 0 ? 32768 : 32767)), true)
      }
      return bytes
    }

    function audioBase64(bytes) {
      let text = ''
      for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192))
      return btoa(text)
    }

    function decodeBase64(base64) {
      const binary = atob(base64)
      const bytes = new Uint8Array(binary.length)
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
      return bytes
    }

    function codedError(code) {
      const error = new Error(code)
      error.code = code
      return error
    }

    /** Microphone capture. It shares the voice run's AudioContext so playback stays unlocked. */
    class MicRecorder {
      constructor(context) {
        this.context = context
        this.stream = null
        this.source = null
        this.analyser = null
        this.samples = null
        this.recorder = null
        this.chunks = []
        this.cancelled = false
      }

      async start() {
        const devices = navigator.mediaDevices
        if (!devices || typeof devices.getUserMedia !== 'function' || typeof MediaRecorder === 'undefined') {
          throw codedError('mic-unavailable')
        }
        let stream
        try {
          stream = await devices.getUserMedia({
            audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
            video: false,
          })
        } catch (error) {
          const name = error && error.name
          if (name === 'NotAllowedError' || name === 'SecurityError') throw codedError('mic-permission')
          if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') throw codedError('mic-missing')
          throw error
        }
        if (this.cancelled) {
          stream.getTracks().forEach(track => track.stop())
          throw codedError('mic-cancelled')
        }
        this.stream = stream
        try {
          if (this.context.state === 'suspended') {
            try { await this.context.resume() } catch (error) { /* recording still works for analysis in most Chromium builds */ }
          }
          this.analyser = this.context.createAnalyser()
          this.analyser.fftSize = 2048
          this.samples = new Float32Array(this.analyser.fftSize)
          this.source = this.context.createMediaStreamSource(stream)
          this.source.connect(this.analyser)
          this.recorder = new MediaRecorder(stream)
          this.chunks = []
          this.recorder.ondataavailable = (event) => { if (event.data && event.data.size > 0) this.chunks.push(event.data) }
          this.recorder.start()
        } catch (error) {
          this.release()
          throw error
        }
      }

      amplitude() {
        if (!this.analyser || !this.samples) return 0
        this.analyser.getFloatTimeDomainData(this.samples)
        let sum = 0
        for (let i = 0; i < this.samples.length; i++) sum += this.samples[i] * this.samples[i]
        return Math.sqrt(sum / this.samples.length)
      }

      stopTracks() {
        if (this.stream) {
          try { this.stream.getTracks().forEach(track => track.stop()) } catch (error) { /* ignore */ }
        }
      }

      release() {
        const recorder = this.recorder
        if (recorder && recorder.state === 'recording') {
          try { recorder.stop() } catch (error) { /* ignore */ }
        }
        this.stopTracks()
        if (this.source) {
          try { this.source.disconnect() } catch (error) { /* ignore */ }
        }
        this.recorder = null
        this.stream = null
        this.source = null
        this.analyser = null
        this.samples = null
        this.chunks = []
      }

      cancel() {
        this.cancelled = true
        this.release()
      }

      async stop(maxSeconds, trimStartSeconds = 0) {
        const recorder = this.recorder
        if (!recorder || recorder.state !== 'recording') {
          this.release()
          throw codedError('mic-empty')
        }
        try {
          await new Promise((resolve, reject) => {
            recorder.onstop = () => resolve()
            recorder.onerror = () => reject(codedError('mic-empty'))
            try { recorder.stop() } catch (error) { reject(codedError('mic-empty')) }
          })
          this.stopTracks()
          if (this.cancelled) throw codedError('mic-cancelled')
          const blob = new Blob(this.chunks, { type: recorder.mimeType || 'audio/webm' })
          if (!blob.size) throw codedError('mic-empty')
          const decoded = await this.context.decodeAudioData(await blob.arrayBuffer())
          const startAt = Math.max(0, Math.min(trimStartSeconds || 0, Math.max(0, decoded.duration - 0.02)))
          const wanted = Math.min(maxSeconds, decoded.duration - startAt)
          if (!(wanted > 0.02)) throw codedError('mic-empty')
          const frames = Math.max(1, Math.floor(wanted * 16000))
          const offline = new OfflineAudioContext(1, frames, 16000)
          const source = offline.createBufferSource()
          source.buffer = decoded
          source.connect(offline.destination)
          source.start(0, startAt, wanted)
          const rendered = await offline.startRendering()
          return encodeWave(rendered.getChannelData(0))
        } finally {
          this.release()
        }
      }
    }

    /** Wake detection on the live analyser. Pause length is the silence after speech has begun. */
    function waitForSpeech(run, recorder, options = {}) {
      const cancelSignal = options.signal
      const signal = cancelSignal === undefined ? run.abort.signal : AbortSignal.any([run.abort.signal, cancelSignal])
      const recordingStartedAt = options.recordingStartedAt === undefined ? performance.now() : options.recordingStartedAt
      const idleTimeoutMs = options.idleTimeoutMs === undefined ? IDLE_TIMEOUT_MS : options.idleTimeoutMs
      return new Promise((resolve) => {
        const started = performance.now()
        let timer = 0
        let settled = false
        let floor = 0.004
        let speech = options.alreadySpeaking === true
        let onsetSec = options.onsetSec === undefined ? null : options.onsetSec
        let lastVoice = started
        let speechStartedAt = started
        const finish = (kind) => {
          if (settled) return
          settled = true
          clearInterval(timer)
          signal.removeEventListener('abort', onAbort)
          resolve({ kind, onsetSec })
        }
        const onAbort = () => finish('stopped')
        if (signal.aborted) { finish('stopped'); return }
        signal.addEventListener('abort', onAbort, { once: true })
        const tick = () => {
          if (!run.active || signal.aborted) { finish('stopped'); return }
          const now = performance.now()
          let amplitude = 0
          try { amplitude = recorder.amplitude() } catch (error) { amplitude = 0 }
          if (!speech) {
            if (amplitude > Math.max(0.012, floor * 3)) {
              speech = true
              speechStartedAt = now
              lastVoice = now
              onsetSec = (now - recordingStartedAt) / 1000
            } else {
              floor = Math.min(0.012, Math.max(0.002, floor * 0.9 + amplitude * 0.1))
              if (idleTimeoutMs > 0 && now - started >= idleTimeoutMs) { finish('idle'); return }
            }
          } else {
            if (now - speechStartedAt >= MAX_RECORD_SECONDS * 1000) { finish('final'); return }
            if (amplitude > Math.max(0.008, floor * 2.5)) lastVoice = now
            if (now - lastVoice >= SILENCE_MS) { finish('final'); return }
          }
        }
        timer = setInterval(tick, TICK_MS)
      })
    }

    /**
     * Resolve as soon as the live microphone hears the start of a user utterance.
     * It returns the onset time so the utterance can be cut out of a recording
     * that also contains the beginning of the assistant's playback.
     */
    function waitForSpeechStart(run, recorder, options = {}) {
      const cancelSignal = options.signal
      const signal = cancelSignal === undefined ? run.abort.signal : AbortSignal.any([run.abort.signal, cancelSignal])
      const recordingStartedAt = options.recordingStartedAt === undefined ? performance.now() : options.recordingStartedAt
      return new Promise((resolve) => {
        let timer = 0
        let settled = false
        let floor = 0.004
        let hits = 0
        const finish = (kind, onsetSec) => {
          if (settled) return
          settled = true
          clearInterval(timer)
          signal.removeEventListener('abort', onAbort)
          resolve({ kind, onsetSec: onsetSec === undefined ? null : onsetSec })
        }
        const onAbort = () => finish('stopped')
        if (signal.aborted) { finish('stopped'); return }
        signal.addEventListener('abort', onAbort, { once: true })
        const tick = () => {
          if (!run.active || signal.aborted) { finish('stopped'); return }
          let amplitude = 0
          try { amplitude = recorder.amplitude() } catch (error) { amplitude = 0 }
          if (amplitude > Math.max(0.012, floor * 3)) {
            hits++
            if (hits >= 3) {
              finish('speech', (performance.now() - recordingStartedAt) / 1000)
              return
            }
          } else {
            hits = 0
            floor = Math.min(0.012, Math.max(0.002, floor * 0.9 + amplitude * 0.1))
          }
        }
        timer = setInterval(tick, TICK_MS)
      })
    }

    /** Gapless PCM16 playback on one shared AudioContext. Closing stops sources but keeps the context. */
    function createPlayer(context) {
      const playing = new Set()
      let end = 0
      return {
        enqueue(pcm, sampleRate) {
          if (!pcm || pcm.byteLength < 2) return
          if (context.state === 'suspended') void context.resume().catch(() => {})
          const frames = pcm.byteLength >> 1
          const buffer = context.createBuffer(1, frames, sampleRate)
          const channel = buffer.getChannelData(0)
          const view = new DataView(pcm.buffer, pcm.byteOffset, pcm.byteLength)
          for (let i = 0; i < frames; i++) channel[i] = view.getInt16(i * 2, true) / 32768
          const source = context.createBufferSource()
          source.buffer = buffer
          source.connect(context.destination)
          const startAt = Math.max(end, context.currentTime + 0.03)
          source.start(startAt)
          end = startAt + buffer.duration
          playing.add(source)
          source.addEventListener('ended', () => { playing.delete(source) }, { once: true })
        },
        bufferedSeconds() { return Math.max(0, end - context.currentTime) },
        close() {
          for (const source of playing) {
            try { source.stop() } catch (error) { /* already stopped */ }
          }
          playing.clear()
          end = 0
        },
      }
    }

    function disposeRun(run) {
      run.active = false
      try { run.abort.abort() } catch (error) { /* ignore */ }
      if (run.rec) {
        try { run.rec.cancel() } catch (error) { /* ignore */ }
        run.rec = null
      }
      if (run.player) {
        try { run.player.close() } catch (error) { /* ignore */ }
        run.player = null
      }
      if (run.audioCtx) {
        try { void run.audioCtx.close().catch(() => {}) } catch (error) { /* ignore */ }
        run.audioCtx = null
      }
    }

    // ------------------------------------------------------- conversation wiring

    function lastAssistantMessageId(chat) {
      let newest = ''
      let newestSeq = -Infinity
      try {
        for (const node of chat.nodes.values()) {
          if (!node || node.kind !== 'assistant-step') continue
          const final = node.data && node.data.finalNode
          if (!final || !final.messageId) continue
          if (typeof node.anchorSeq === 'number' && node.anchorSeq > newestSeq) {
            newestSeq = node.anchorSeq
            newest = final.messageId
          }
        }
      } catch (error) { return '' }
      return newest
    }

    // ----------------------------------------------------------------------- UI

    const S = {
      dock: {
        // Match the composer card: same max width, centred, same side
        // clearance as the native input bar above/below it.
        boxSizing: 'border-box',
        display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', minHeight: '24px',
        width: 'calc(100% - var(--dsh-composer-side-clearance, 16px) - var(--dsh-composer-side-clearance, 16px))',
        maxWidth: 'var(--dsh-composer-card-max-width, 912px)',
        margin: '0 auto', padding: '0',
        fontSize: '12px', color: 'var(--dsw-alias-label-secondary)',
      },
      button: {
        display: 'inline-flex', alignItems: 'center', gap: '6px', border: '0.5px solid var(--dsw-alias-border-l1)',
        borderRadius: '999px', padding: '3px 10px', background: 'transparent', color: 'inherit',
        font: 'inherit', lineHeight: 1.4, cursor: 'pointer',
      },
      kbd: {
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace', fontSize: '11px',
        padding: '0 5px', borderRadius: '4px', border: '0.5px solid var(--dsw-alias-border-l1)',
        background: 'var(--dsw-alias-interactive-bg-hover)', color: 'var(--dsw-alias-label-secondary)',
      },
      dot: { width: '7px', height: '7px', borderRadius: '50%', flex: 'none' },
      hint: { color: 'var(--dsw-alias-label-tertiary)' },
      error: { color: 'var(--dsw-alias-state-error-primary)' },
      input: {
        minWidth: '170px', border: '0.5px solid var(--dsw-alias-border-l1)', borderRadius: '6px',
        padding: '5px 8px', background: 'transparent', color: 'inherit', font: 'inherit',
      },
      settings: { display: 'grid', gap: '10px', fontSize: '13px' },
      settingsRow: { display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' },
      settingsNote: { color: 'var(--dsw-alias-label-tertiary)', fontSize: '12px' },
    }

    function VoiceChatDock(props) {
      const { t, sessionId, inputActions, useChat, useInput, useSessionStatus } = props
      const tt = (key) => {
        try {
          const value = typeof t === 'function' ? t(key) : undefined
          return value || zh[key] || key
        } catch (error) { return zh[key] || key }
      }

      const shortcut = useShortcutValue()
      const wakeConfig = useWakeConfig()
      const [status, setStatus] = useState({ phase: 'idle', detail: '' })
      const [wakeListening, setWakeListening] = useState(false)
      const draft = useInput(state => state.draft)
      const inputPhase = useInput(state => state.phase)
      const running = useSessionStatus(map => {
        const entry = map.get(sessionId)
        return entry !== undefined && entry.running === true
      })
      const pending = useSessionStatus(map => {
        const entry = map.get(sessionId)
        return entry !== undefined && entry.pendingInteraction !== undefined
      })
      const lastAssistantId = useChat(lastAssistantMessageId)

      const runRef = useRef(null)
      const mountedRef = useRef(true)
      const draftRef = useRef('')
      const inputPhaseRef = useRef('plain')
      const runningRef = useRef(false)
      const pendingRef = useRef(false)
      const lastAssistantIdRef = useRef('')
      const toggleRef = useRef(() => {})
      draftRef.current = draft || ''
      inputPhaseRef.current = inputPhase || 'plain'
      runningRef.current = running
      pendingRef.current = pending
      lastAssistantIdRef.current = lastAssistantId || ''

      useEffect(() => {
        mountedRef.current = true
        return () => {
          mountedRef.current = false
          const run = runRef.current
          if (run) {
            runRef.current = null
            disposeRun(run)
          }
        }
      }, [])

      const wakeKey = wakeConfig.words.join('\u0000')
      useEffect(() => {
        if (!wakeConfig.enabled) { setWakeListening(false); return undefined }
        if (status.phase !== 'idle' || runRef.current) { setWakeListening(false); return undefined }
        const AudioContextClass = window.AudioContext || window.webkitAudioContext
        if (!AudioContextClass) return undefined

        let cancelled = false
        let audioCtx = null
        let activeRecorder = null
        let handedOff = false
        const wakeAbort = new AbortController()
        const standby = { active: true, abort: wakeAbort, audioCtx: null, rec: null, player: null }
        const resumeOnGesture = () => {
          if (audioCtx && audioCtx.state === 'suspended') void audioCtx.resume().catch(() => {})
        }
        window.addEventListener('pointerdown', resumeOnGesture, true)
        window.addEventListener('keydown', resumeOnGesture, true)
        setWakeListening(true)

        void (async () => {
          try {
            audioCtx = new AudioContextClass()
            standby.audioCtx = audioCtx
            if (audioCtx.state === 'suspended') {
              try { await audioCtx.resume() } catch (error) { /* a prior gesture may be required */ }
            }
            while (!cancelled && standby.active && !runRef.current) {
              const recorder = new MicRecorder(audioCtx)
              activeRecorder = recorder
              standby.rec = recorder
              await recorder.start()
              if (cancelled || !standby.active || runRef.current) { recorder.cancel(); break }
              const recStartedAt = performance.now()
              const heard = await waitForSpeech(standby, recorder, { recordingStartedAt: recStartedAt, idleTimeoutMs: 0 })
              standby.rec = null
              activeRecorder = null
              if (cancelled || !standby.active || runRef.current) { recorder.cancel(); break }
              if (heard.kind !== 'final') { recorder.cancel(); break }

              let wav
              try {
                wav = await recorder.stop(MAX_RECORD_SECONDS, Math.max(0, (heard.onsetSec || 0) - 0.25))
              } catch (error) {
                if (cancelled) break
                setStatus({ phase: 'error', detail: tt('msg.wakeFailed') + (error && error.message ? '：' + error.message : '') })
                break
              }
              if (cancelled || !standby.active || runRef.current) break

              const result = await clientContext.remote.speech.transcribe({
                audioBase64: audioBase64(wav),
              }, wakeAbort.signal)
              if (cancelled || !standby.active || runRef.current) break
              if (!result || result.ok !== true) {
                if (mountedRef.current) {
                  const reason = result && result.error && result.error.message
                  setStatus({ phase: 'error', detail: tt('msg.wakeFailed') + (reason ? '：' + reason : '') })
                }
                break
              }
              const text = String(result.value && result.value.text ? result.value.text : '').trim()
              if (!text) continue
              const found = extractWakeWord(text, wakeConfig.words)
              if (found.matched) {
                cancelled = true
                handedOff = true
                if (mountedRef.current) setWakeListening(false)
                // Reuse the already-unlocked standby context so playback is allowed
                // without a fresh click or keypress after the spoken wake word.
                beginConversation(found.rest, audioCtx)
                return
              }
            }
          } catch (error) {
            if (cancelled || !standby.active) return
            const code = error && error.code
            if (code === 'mic-permission') setStatus({ phase: 'error', detail: tt('msg.permission') })
            else if (code === 'mic-missing' || code === 'mic-unavailable') setStatus({ phase: 'error', detail: tt('msg.noMic') })
            else if (code !== 'mic-cancelled') setStatus({ phase: 'error', detail: tt('msg.wakeFailed') + (error && error.message ? '：' + error.message : '') })
          } finally {
            standby.active = false
            standby.rec = null
            window.removeEventListener('pointerdown', resumeOnGesture, true)
            window.removeEventListener('keydown', resumeOnGesture, true)
            if (activeRecorder) { try { activeRecorder.cancel() } catch (error) { /* ignore */ } activeRecorder = null }
            if (audioCtx && !handedOff) { try { void audioCtx.close().catch(() => {}) } catch (error) { /* ignore */ } }
            audioCtx = null
            standby.audioCtx = null
            if (mountedRef.current) setWakeListening(false)
          }
        })()

        return () => {
          cancelled = true
          standby.active = false
          try { wakeAbort.abort() } catch (error) { /* ignore */ }
          window.removeEventListener('pointerdown', resumeOnGesture, true)
          window.removeEventListener('keydown', resumeOnGesture, true)
          if (activeRecorder) { try { activeRecorder.cancel() } catch (error) { /* ignore */ } }
          if (audioCtx && !handedOff) { try { void audioCtx.close().catch(() => {}) } catch (error) { /* ignore */ } }
          if (mountedRef.current) setWakeListening(false)
        }
      }, [wakeConfig.enabled, wakeKey, status.phase])

      function showPhase(run, phase) {
        if (runRef.current === run && run.active && mountedRef.current) setStatus({ phase, detail: '' })
      }

      function finishRun(run, kind, detail) {
        if (runRef.current === run) runRef.current = null
        disposeRun(run)
        if (!mountedRef.current) return
        setStatus(kind === 'error' ? { phase: 'error', detail: detail || '' } : { phase: 'idle', detail: '' })
      }

      async function awaitReply(run, baseline, cancelSignal) {
        const signal = cancelSignal === undefined
          ? run.abort.signal
          : AbortSignal.any([run.abort.signal, cancelSignal])
        let sawRunning = false
        const startedAt = Date.now()
        while (run.active && !signal.aborted) {
          if (pendingRef.current) return 'pending'
          const isRunning = runningRef.current === true
          if (isRunning) sawRunning = true
          const id = lastAssistantIdRef.current || ''
          if (sawRunning && !isRunning && id && id !== baseline) return id
          if (sawRunning && !isRunning && id === baseline && Date.now() - startedAt > 1200) return 'none'
          if (!sawRunning && !isRunning && Date.now() - startedAt > 20000) return 'none'
          await delay(200, signal)
        }
        return null
      }

      async function transcribeWav(run, wav) {
        if (!clientContext?.remote?.speech) throw new Error('speech unavailable')
        showPhase(run, 'transcribing')
        const result = await clientContext.remote.speech.transcribe({
          audioBase64: audioBase64(wav),
        }, run.abort.signal)
        if (!run.active) return ''
        if (!result || result.ok !== true) {
          const reason = result && result.error && result.error.message
          throw new Error(tt('msg.transcribeFailed') + (reason ? '：' + reason : ''))
        }
        return String(result.value && result.value.text ? result.value.text : '').trim()
      }

      function sendViaComposer(text) {
        if ((draftRef.current || '').trim() !== '') return false
        if (inputPhaseRef.current !== 'plain') return false
        inputActions.setDraft(text)
        inputActions.submit()
        return true
      }

      /** Steer the running turn with a new spoken idea; this interrupts the current answer. */
      async function steerToSession(run, text) {
        if (!clientContext?.sessions) throw new Error('sessions unavailable')
        const binding = clientContext.sessions.binding(sessionId)
        if (!binding || !binding.session || typeof binding.session.prompt !== 'function') throw new Error('session unavailable')
        const result = await binding.session.prompt([{ type: 'text', text }], 'steer', run.abort.signal)
        if (!result || result.ok !== true) {
          const reason = result && result.error && result.error.message
          throw new Error(reason || 'steer failed')
        }
      }

      /**
       * Wait for the reply while keeping the microphone open. If the user starts
       * talking first, the turn is steered immediately instead of waiting for it
       * to finish.
       */
      async function waitForReplyOrSpeech(run, baseline) {
        const ear = new MicRecorder(run.audioCtx)
        run.rec = ear
        await ear.start()
        const recStartedAt = performance.now()
        if (!run.active) {
          ear.cancel()
          if (run.rec === ear) run.rec = null
          return { kind: 'stopped' }
        }
        const earAbort = new AbortController()
        const replyAbort = new AbortController()
        const speechPromise = waitForSpeech(run, ear, {
          signal: earAbort.signal, recordingStartedAt: recStartedAt, idleTimeoutMs: 0,
        })
        const replyPromise = awaitReply(run, baseline, replyAbort.signal)
        const first = await Promise.race([
          speechPromise.then(value => ({ side: 'speech', value })),
          replyPromise.then(value => ({ side: 'reply', value })),
        ])
        if (first.side === 'reply') {
          earAbort.abort()
          ear.cancel()
          if (run.rec === ear) run.rec = null
          if (!run.active) return { kind: 'stopped' }
          if (first.value === null) return { kind: 'stopped' }
          if (first.value === 'pending') return { kind: 'pending' }
          if (first.value === 'none') return { kind: 'none' }
          return { kind: 'reply', messageId: first.value }
        }
        replyAbort.abort()
        const heard = first.value
        if (heard.kind !== 'final') {
          earAbort.abort()
          ear.cancel()
          if (run.rec === ear) run.rec = null
          return { kind: 'stopped' }
        }
        if (!run.active) {
          ear.cancel()
          if (run.rec === ear) run.rec = null
          return { kind: 'stopped' }
        }
        let wav
        try {
          wav = await ear.stop(MAX_RECORD_SECONDS, Math.max(0, (heard.onsetSec || 0) - 0.25))
        } finally {
          if (run.rec === ear) run.rec = null
        }
        if (!run.active) return { kind: 'stopped' }
        return { kind: 'speech', wav }
      }

      /** Wait through a running turn; every spoken interruption is sent as a steer and the wait continues. */
      async function waitThroughInterruptions(run, baseline) {
        let base = baseline
        while (run.active) {
          showPhase(run, 'waiting')
          const outcome = await waitForReplyOrSpeech(run, base)
          if (!run.active) return null
          if (outcome.kind === 'stopped') return null
          if (outcome.kind === 'pending') { finishRun(run, 'error', tt('msg.pending')); return null }
          if (outcome.kind === 'none') { finishRun(run, 'error', tt('msg.noReply')); return null }
          if (outcome.kind === 'reply') return outcome.messageId

          let text
          try {
            text = await transcribeWav(run, outcome.wav)
          } catch (error) {
            if (!run.active) return null
            finishRun(run, 'error', error && error.message ? error.message : tt('msg.transcribeFailed'))
            return null
          }
          if (!run.active) return null
          if (!text) continue

          if (runningRef.current === true) {
            try {
              await steerToSession(run, text)
            } catch (error) {
              if (!run.active) return null
              // The turn may have ended between the speech capture and the steer call.
              base = lastAssistantIdRef.current || ''
              showPhase(run, 'sending')
              if (!sendViaComposer(text)) { finishRun(run, 'error', tt('msg.busy')); return null }
            }
          } else {
            base = lastAssistantIdRef.current || ''
            showPhase(run, 'sending')
            if (!sendViaComposer(text)) { finishRun(run, 'error', tt('msg.draftNotEmpty')); return null }
          }
        }
        return null
      }

      /**
       * Play one reply while monitoring the microphone. A detected user
       * utterance stops the player at once, keeps the earpiece recording, and
       * returns the trimmed WAV that began at the detected speech onset.
       */
      async function speakReply(run, messageId) {
        if (!clientContext?.remote?.readAloud) throw new Error('readAloud unavailable')
        const signal = run.abort.signal
        const planned = await clientContext.remote.readAloud.plan({ sessionId, messageId }, signal)
        if (!run.active) return { kind: 'stopped' }
        if (!planned.ok) throw new Error(planned.error?.message || 'plan failed')
        const plan = planned.value
        if (!plan || !Array.isArray(plan.segments) || plan.segments.length === 0) return { kind: 'done' }
        if (run.audioCtx.state === 'suspended') { try { await run.audioCtx.resume() } catch (error) { /* handled below */ } }

        // Keep the microphone live during playback so the user can cut in by speaking.
        const ear = new MicRecorder(run.audioCtx)
        run.rec = ear
        await ear.start()
        const recStartedAt = performance.now()
        if (!run.active) {
          ear.cancel()
          if (run.rec === ear) run.rec = null
          return { kind: 'stopped' }
        }

        const player = createPlayer(run.audioCtx)
        run.player = player
        const playAbort = new AbortController()
        const watchAbort = new AbortController()
        const playSignal = AbortSignal.any([signal, playAbort.signal])
        const playback = (async () => {
          for (const segment of plan.segments) {
            while (run.active && !playSignal.aborted && player.bufferedSeconds() * 1000 > plan.dispatchBelowMs) await delay(120, playSignal)
            if (!run.active || playSignal.aborted) return
            const frames = clientContext.remote.readAloud.synthesize({
              sessionId, messageId, seq: plan.seq, voice: plan.voice,
              start: segment.start, end: segment.end,
            }, playSignal)
            for await (const frame of frames) {
              if (!run.active || playSignal.aborted) return
              player.enqueue(decodeBase64(frame.pcm), plan.sampleRate)
            }
          }
          while (run.active && !playSignal.aborted && player.bufferedSeconds() > 0.04) await delay(80, playSignal)
          if (!run.active || playSignal.aborted) return
          await delay(120, playSignal)
        })()
        const playbackSettled = playback.then(
          () => ({ kind: 'played' }),
          error => ({ kind: 'error', error }),
        )
        const speechWatch = waitForSpeechStart(run, ear, {
          signal: watchAbort.signal, recordingStartedAt: recStartedAt,
        }).then(value => ({ kind: 'watch', value }))

        try {
          const first = await Promise.race([playbackSettled, speechWatch])
          if (first.kind === 'error') throw first.error
          if (first.kind === 'played') {
            watchAbort.abort()
            ear.cancel()
            if (run.rec === ear) run.rec = null
            return { kind: 'done' }
          }
          if (first.value.kind !== 'speech') {
            ear.cancel()
            if (run.rec === ear) run.rec = null
            return { kind: 'stopped' }
          }

          // Barge-in: stop every queued source and the in-flight synthesis.
          const onsetSec = first.value.onsetSec || 0
          playAbort.abort()
          await playbackSettled
          const ending = await waitForSpeech(run, ear, {
            alreadySpeaking: true, onsetSec, recordingStartedAt: recStartedAt, idleTimeoutMs: 0,
          })
          if (ending.kind !== 'final') {
            ear.cancel()
            if (run.rec === ear) run.rec = null
            return { kind: 'stopped' }
          }
          let wav
          try {
            wav = await ear.stop(MAX_RECORD_SECONDS, Math.max(0, onsetSec - 0.25))
          } finally {
            if (run.rec === ear) run.rec = null
          }
          return { kind: 'speech', wav }
        } finally {
          watchAbort.abort()
          playAbort.abort()
          run.player = null
          player.close()
        }
      }

      async function runConversation(run) {
        const signal = run.abort.signal
        try {
          while (runRef.current === run && run.active) {
            let text = ''
            if (run.initialText) {
              // The wake phrase was followed by a request in the same utterance.
              text = String(run.initialText).trim()
              run.initialText = ''
            } else {
              showPhase(run, 'listening')
              const recorder = new MicRecorder(run.audioCtx)
              run.rec = recorder
              await recorder.start()
              const recStartedAt = performance.now()
              if (!run.active) { recorder.cancel(); run.rec = null; return }

              const heard = await waitForSpeech(run, recorder, { recordingStartedAt: recStartedAt })
              if (!run.active) { recorder.cancel(); run.rec = null; return }
              if (heard.kind === 'idle') { recorder.cancel(); run.rec = null; finishRun(run, 'error', tt('msg.noSpeech')); return }
              if (heard.kind !== 'final') { recorder.cancel(); run.rec = null; return }

              let wav
              try {
                wav = await recorder.stop(MAX_RECORD_SECONDS, Math.max(0, (heard.onsetSec || 0) - 0.25))
              } catch (error) {
                run.rec = null
                if (!run.active) return
                const code = error && error.code
                if (code === 'mic-cancelled') return
                finishRun(run, 'error', tt('msg.noAudio'))
                return
              }
              run.rec = null
              if (!run.active) return

              try {
                text = await transcribeWav(run, wav)
              } catch (error) {
                if (!run.active) return
                finishRun(run, 'error', error && error.message ? error.message : tt('msg.transcribeFailed'))
                return
              }
              if (!run.active) return
              if (!text) {
                showPhase(run, 'listening')
                await delay(150, signal)
                continue
              }
            }
            if ((draftRef.current || '').trim() !== '') {
              finishRun(run, 'error', tt('msg.draftNotEmpty'))
              return
            }
            if (inputPhaseRef.current !== 'plain') {
              finishRun(run, 'error', tt('msg.busy'))
              return
            }

            let baseline = lastAssistantIdRef.current || ''
            showPhase(run, 'sending')
            inputActions.setDraft(text)
            inputActions.submit()
            if (!run.active) return

            // One cycle waits for a reply (accepting steers while it runs),
            // speaks it, and repeats if the user interrupts the playback.
            while (run.active) {
              const reply = await waitThroughInterruptions(run, baseline)
              if (!run.active || !reply) return

              showPhase(run, 'speaking')
              let outcome
              try {
                outcome = await speakReply(run, reply)
              } catch (error) {
                if (!run.active) return
                const reason = error && error.message
                finishRun(run, 'error', tt('msg.readFailed') + (reason ? '：' + reason : ''))
                return
              }
              if (!run.active) return
              if (outcome.kind !== 'speech') break

              // The user interrupted the playback: transcribe the captured
              // utterance and immediately continue the conversation with it.
              let spokenText
              try {
                spokenText = await transcribeWav(run, outcome.wav)
              } catch (error) {
                if (!run.active) return
                finishRun(run, 'error', error && error.message ? error.message : tt('msg.transcribeFailed'))
                return
              }
              if (!run.active) return
              if (!spokenText) break

              if (runningRef.current === true) {
                try {
                  await steerToSession(run, spokenText)
                } catch (error) {
                  if (!run.active) return
                  baseline = lastAssistantIdRef.current || ''
                  showPhase(run, 'sending')
                  if (!sendViaComposer(spokenText)) { finishRun(run, 'error', tt('msg.busy')); return }
                }
              } else {
                baseline = lastAssistantIdRef.current || ''
                showPhase(run, 'sending')
                if (!sendViaComposer(spokenText)) { finishRun(run, 'error', tt('msg.draftNotEmpty')); return }
              }
            }
          }
        } catch (error) {
          if (!run.active) return
          const code = error && error.code
          if (code === 'mic-permission') { finishRun(run, 'error', tt('msg.permission')); return }
          if (code === 'mic-missing' || code === 'mic-unavailable') { finishRun(run, 'error', tt('msg.noMic')); return }
          if (code === 'mic-cancelled') return
          if (error && error.name === 'AbortError') return
          finishRun(run, 'error', tt('msg.failed') + (error && error.message ? '：' + error.message : ''))
        }
      }

      function beginConversation(initialText, reuseCtx) {
        if (runRef.current) return
        if ((draftRef.current || '').trim() !== '') {
          setStatus({ phase: 'error', detail: tt('msg.draftNotEmpty') })
          return
        }
        if (runningRef.current || inputPhaseRef.current !== 'plain') {
          setStatus({ phase: 'error', detail: tt('msg.busy') })
          return
        }
        const AudioContextClass = window.AudioContext || window.webkitAudioContext
        if (!AudioContextClass) {
          setStatus({ phase: 'error', detail: tt('msg.audioUnsupported') })
          return
        }
        let audioCtx = reuseCtx && reuseCtx.state !== 'closed' ? reuseCtx : null
        if (!audioCtx) {
          try {
            audioCtx = new AudioContextClass()
          } catch (error) {
            setStatus({ phase: 'error', detail: tt('msg.audioUnsupported') })
            return
          }
        }
        try { if (audioCtx.state === 'suspended') void audioCtx.resume().catch(() => {}) } catch (error) { /* ignore */ }
        const run = {
          active: true, abort: new AbortController(), audioCtx, rec: null, player: null,
          initialText: typeof initialText === 'string' ? initialText.trim() : '',
        }
        runRef.current = run
        setStatus({ phase: 'starting', detail: '' })
        void runConversation(run)
      }

      function stopConversation() {
        const run = runRef.current
        if (run) finishRun(run, 'idle', '')
      }

      function toggleFromUi() {
        if (runRef.current) stopConversation()
        else beginConversation()
      }
      toggleRef.current = toggleFromUi

      useEffect(() => {
        const onKeyDown = (event) => {
          if (shortcutCaptureActive) return
          if (event.defaultPrevented || event.isComposing || event.repeat) return
          if (runRef.current && event.key === 'Escape') {
            event.preventDefault()
            event.stopPropagation()
            toggleRef.current()
            return
          }
          const parsed = parseShortcut(shortcut)
          if (!parsed.ok || !matchesEvent(event, parsed)) return
          if (isEditableTarget(event.target)) {
            const targetIsComposer = !!(event.target && event.target.isContentEditable)
            const strongModifier = parsed.mods.ctrl || parsed.mods.alt || parsed.mods.meta
            if (!strongModifier) {
              if (!targetIsComposer) return
              if ((draftRef.current || '').trim() !== '') return
            }
          }
          event.preventDefault()
          event.stopPropagation()
          toggleRef.current()
        }
        window.addEventListener('keydown', onKeyDown, true)
        return () => window.removeEventListener('keydown', onKeyDown, true)
      }, [shortcut])

      const active = status.phase !== 'idle' && status.phase !== 'error'
      const phaseKey = status.phase === 'error' ? 'phase.error' : 'phase.' + status.phase
      const dotColor = status.phase === 'error'
        ? 'var(--dsw-alias-state-error-primary)'
        : 'var(--dsw-alias-state-business-primary)'

      return h('div', { style: S.dock, 'data-voice-chat-phase': status.phase },
        h('button', {
          type: 'button', style: S.button, onClick: toggleFromUi, title: tt('dock.hint'),
          'aria-label': tt('dock.hint'), 'aria-pressed': active,
        }, tt(active ? 'dock.stop' : 'dock.launch')),
        active
          ? h('div', { role: 'status', 'aria-live': 'polite', style: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' } },
              h('span', { style: Object.assign({}, S.dot, { background: dotColor }), 'aria-hidden': true }),
              h('span', null, tt(phaseKey)),
              h('span', { style: S.hint },
                tt('dock.hintSwitchPrefix') + ' ',
                h('kbd', { style: S.kbd }, shortcut),
                ' ' + tt('dock.hintSwitchSuffix')),
            )
          : wakeListening && wakeConfig.enabled
            ? h('span', { style: S.hint },
                tt('dock.wakeListening') + '「' + wakeConfig.words.join('」「') + '」' + tt('dock.wakeSuffix'),
                ' · ' + tt('dock.hintSwitchPrefix') + ' ',
                h('kbd', { style: S.kbd }, shortcut),
              )
            : h('span', { style: S.hint },
                h('kbd', { style: S.kbd }, shortcut), ' ' + tt('dock.idleHint')),
        status.phase === 'error'
          ? h('span', { role: 'alert', style: S.error }, status.detail || tt('phase.error'))
          : null,
      )
    }

    function VoiceChatSettings(props) {
      const { t } = props
      const tt = (key) => {
        try {
          const value = typeof t === 'function' ? t(key) : undefined
          return value || zh[key] || key
        } catch (error) { return zh[key] || key }
      }
      const saved = useShortcutValue()
      const wakeSaved = useWakeConfig()
      const [draft, setDraft] = useState(saved)
      const [wakeEnabled, setWakeEnabled] = useState(wakeSaved.enabled)
      const [wakeWordsText, setWakeWordsText] = useState(wakeSaved.words.join('，'))
      const [wakeSavedNotice, setWakeSavedNotice] = useState(false)
      const [wakeError, setWakeError] = useState('')
      const [recording, setRecording] = useState(false)
      const [savedNotice, setSavedNotice] = useState(false)
      const [error, setError] = useState('')

      useEffect(() => { setDraft(saved) }, [saved])
      useEffect(() => {
        setWakeEnabled(wakeSaved.enabled)
        setWakeWordsText(wakeSaved.words.join('，'))
      }, [wakeSaved])

      useEffect(() => {
        if (!recording) return undefined
        shortcutCaptureActive = true
        const onKeyDown = (event) => {
          event.preventDefault()
          event.stopPropagation()
          if (event.key === 'Escape') { setRecording(false); return }
          if (event.repeat) return
          if (MODIFIER_KEYS.has(event.key)) return
          const combo = comboTextFromEvent(event)
          if (!combo) return
          setDraft(combo)
          setError('')
          setSavedNotice(false)
          setRecording(false)
        }
        window.addEventListener('keydown', onKeyDown, true)
        return () => {
          window.removeEventListener('keydown', onKeyDown, true)
          shortcutCaptureActive = false
        }
      }, [recording])

      const save = () => {
        const result = saveShortcut(draft)
        if (!result.ok) { setError(tt('settings.invalid')); setSavedNotice(false); return }
        setDraft(result.text)
        setError('')
        setSavedNotice(true)
      }
      const reset = () => {
        saveShortcut(DEFAULT_SHORTCUT)
        setDraft(DEFAULT_SHORTCUT)
        setError('')
        setSavedNotice(true)
      }
      const saveWake = () => {
        const words = splitWakeWords(wakeWordsText)
        if (words.length === 0) {
          setWakeError(tt('settings.wakeInvalid'))
          setWakeSavedNotice(false)
          return
        }
        const result = saveWakeConfig({ enabled: wakeEnabled, words })
        if (!result.ok) {
          setWakeError(tt('settings.wakeInvalid'))
          setWakeSavedNotice(false)
          return
        }
        setWakeWordsText(result.config.words.join('，'))
        setWakeError('')
        setWakeSavedNotice(true)
      }
      const resetWake = () => {
        setWakeEnabled(true)
        setWakeWordsText(DEFAULT_WAKE_WORDS.join('，'))
        saveWakeConfig({ enabled: true, words: DEFAULT_WAKE_WORDS.slice() })
        setWakeError('')
        setWakeSavedNotice(true)
      }

      return h('div', { style: S.settings },
        h('div', { style: { fontWeight: 600, fontSize: '14px' } }, tt('settings.title')),
        h('p', { style: { margin: 0, color: 'var(--dsw-alias-label-secondary)' } }, tt('settings.desc')),
        h('div', { style: S.settingsRow },
          h('label', { htmlFor: 'minimax-voice-chat-shortcut', style: { color: 'var(--dsw-alias-label-secondary)' } }, tt('settings.shortcut')),
          h('input', {
            id: 'minimax-voice-chat-shortcut', style: S.input, type: 'text', value: draft, spellCheck: false,
            'aria-label': tt('settings.shortcut'), onChange: (event) => { setDraft(event.target.value); setError(''); setSavedNotice(false) },
          }),
          h('button', { type: 'button', style: S.button, onClick: save }, tt('settings.save')),
          h('button', { type: 'button', style: S.button, onClick: () => { setRecording(true); setError(''); setSavedNotice(false) } },
            tt(recording ? 'settings.recording' : 'settings.record')),
          h('button', { type: 'button', style: S.button, onClick: reset }, tt('settings.reset')),
        ),
        error ? h('div', { role: 'alert', style: S.error }, error) : null,
        savedNotice ? h('div', { role: 'status', style: { color: 'var(--dsw-alias-state-business-primary)' } }, tt('settings.saved') + '：' + saved) : null,
        h('div', { style: S.settingsNote }, tt('settings.defaultHint') + ' ' + tt('settings.appOnly')),
        h('div', { style: { borderTop: '0.5px solid var(--dsw-alias-border-l1)', paddingTop: '10px', fontWeight: 600 } }, tt('settings.wakeTitle')),
        h('label', { style: { display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' } },
          h('input', {
            type: 'checkbox', checked: wakeEnabled,
            onChange: (event) => { setWakeEnabled(event.target.checked); setWakeError(''); setWakeSavedNotice(false) },
          }),
          tt('settings.wakeEnable'),
        ),
        h('div', { style: S.settingsRow },
          h('label', { htmlFor: 'minimax-voice-chat-wake-words', style: { color: 'var(--dsw-alias-label-secondary)' } }, tt('settings.wakeWords')),
          h('input', {
            id: 'minimax-voice-chat-wake-words', style: Object.assign({}, S.input, { minWidth: '260px', flex: '1 1 260px' }),
            type: 'text', value: wakeWordsText, spellCheck: false,
            'aria-label': tt('settings.wakeWords'),
            onChange: (event) => { setWakeWordsText(event.target.value); setWakeError(''); setWakeSavedNotice(false) },
          }),
          h('button', { type: 'button', style: S.button, onClick: saveWake }, tt('settings.wakeSave')),
          h('button', { type: 'button', style: S.button, onClick: resetWake }, tt('settings.reset')),
        ),
        wakeError ? h('div', { role: 'alert', style: S.error }, wakeError) : null,
        wakeSavedNotice ? h('div', { role: 'status', style: { color: 'var(--dsw-alias-state-business-primary)' } }, tt('settings.wakeSaved')) : null,
        h('div', { style: S.settingsNote }, tt('settings.wakeWordsHint') + ' ' + tt('settings.wakePrivacy')),
      )
    }

    let clientContext = null

    function apply(ctx) {
      clientContext = ctx
      ctx.effect(() => ctx.locale.register(NS, { zh, en }))
      // This slot is rendered both by the blank New Session hero composer and by
      // the regular composer, so the shortcut and button exist in a fresh chat.
      ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
        name: 'conversation.input.dock', id: 'minimax-voice-chat', order: 30, locale: NS,
      }, VoiceChatDock))
      ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
        name: 'plugins.bundle.config', key: '@local/dsh-minimax-voice-chat', locale: NS,
      }, VoiceChatSettings))
    }

    return { inject: ['slots', 'locale', 'remote', 'remote.speech', 'remote.readAloud', 'sessions'], apply }
  },
})
