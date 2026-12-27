# MiniMax 连续语音对话

给 DeepSeek Harness 加一个连续语音对话模式：按一次快捷键进入后，自动开麦录音，停顿约 1.5 秒自动发送；回复完成后用内置朗读（当前 MiniMax 少女音色）播放，读完自动重新开麦。

**等待回复时也能插话，朗读时可以直接开口打断：**

- 回复还在生成时你开口说话，录音会保留这一轮之前没说完的后续话，转写后作为「插话」送进正在运行的回合，让模型及时接收新想法。
- 朗读时麦克风仍然保持监听。你一开口就会立刻停下当前朗读和还在请求的后续语音，并把你这一段话完整转写后继续发送。

再按快捷键或 `Esc` 可退出整个语音对话。

它**复用 DSH 已经配置好的听写和朗读提供方**（当前为 `minimax-asr` 与 `minimax-tts` / 少女），不重复保存 API Key，也不新增计费渠道。

入口「语音对话」显示在输入框上方一行：空白的新对话（探索未至之境）和已有对话里都会出现，快捷键在两种状态下都可用。

> 非官方社区插件，与 DeepSeek、MiniMax 官方无关。

## 安装

在 DeepSeek Harness 的 **Plugins → 添加插件** 中填入本仓库地址，或运行：

```sh
dsh plugin --profile <profile> add github:lianglitong/dsh-minimax-voice-chat
```

它使用 DSH 当前配置的听写与朗读提供方。要全套使用 MiniMax，可一并安装 [dsh-minimax-asr-provider](https://github.com/lianglitong/dsh-minimax-asr-provider) 和 [dsh-minimax-read-aloud](https://github.com/lianglitong/dsh-minimax-read-aloud)。本插件自己不保存 API Key。

## 默认快捷键

- 默认：**`Shift+Z`**
- 在 DSH 窗口获得焦点时生效
- 正在输入框里打字时不会抢走 Shift+Z 输入的大写字母（输入框为空时可以直接切换）

## 修改快捷键

从左侧 **Plugins → 已安装** 列表里找到「MiniMax 连续语音对话」。详情页里有一张「连续语音对话 · 快捷键」设置卡片：

- 直接在输入框里输入组合键，例如 `Shift+Z`、`Ctrl+Shift+V`
- 或点「录制快捷键」，按下新的组合键（`Esc` 取消录制）
- 点「保存」后立即生效
- 点「恢复默认」回到 `Shift+Z`

快捷键保存在 DSH 页面本地存储里（`dsh.minimax-voice-chat.shortcut.v1`），只在本机这次 DSH 桌面环境生效。

## 对话循环

1. 按快捷键 → 创建 AudioContext（保证后面可以自动播放）、打开麦克风
2. RMS 电平检测到说话并静音约 1.5 秒 → 停止录音并编码为 16 kHz 单声道 PCM16 WAV
3. 调 DSH 的 `speech.transcribe`，走当前选择的识别器（`minimax-asr`）
4. 把转写文字放进输入框并自动提交
5. 等待回复时麦克风仍开着：再次说话会把这段话作为 `steer` 插话发进正在运行的回合
6. 回复完成后用 DSH 的 `readAloud.plan` / `synthesize`（`minimax-tts` 当前音色）朗读；朗读期间同样监听，开口就停播、保留这一段话并从开口前约 0.25 秒开始录下
7. 把打断时说的话转写并继续对话；正常播完则自动重新开麦，直到你再按快捷键、按 `Esc`、或 30 秒内没有声音

## 限制

- 录音只在停顿后做一次性识别，没有边说边出的实时字幕
- 插话打断依赖系统回声消除（`echoCancellation: true`）。外放或没有回声消除的环境下，朗读声可能被自己误判为「开口」；建议用耳机，或者按快捷键/`Esc` 手动停播
- 打断后从开口前约 0.25 秒开始截取；比这更早的句子开头没有保留
- 如果当前会话正在运行、输入框已有草稿、或需要工具审批/提问，语音循环会停下并显示原因
- 语音输入组件会弹出的麦克风授权由浏览器/系统决定；快捷键不是操作系统级全局快捷键，只在 DSH 窗口聚焦时生效
- 首次打开语音对话时需要在弹窗里允许麦克风（一次按站点记住）

## 文件

- `index.js`：Host 半（空操作）
- `client.js`：客户端录音、静音判断、自动发送、朗读、循环与设置 UI
- `cordis.patch.yml`：注册 bundle
- `locale/zh.json`、`locale/en.json`：插件页标题与说明
