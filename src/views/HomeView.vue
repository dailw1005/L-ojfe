<template>
  <div
    id="homeView"
    :class="{ 'is-chatting': messages.length > 0, 'is-empty': messages.length === 0 }"
  >
    <div class="page-glow"></div>

    <div class="home-shell">
      <Transition name="fade-slide">
        <section v-if="messages.length === 0" class="welcome-section">
          <div class="hero-copy">
            <h1>今天准备解决什么问题？</h1>
          </div>
        </section>
      </Transition>

      <div v-if="messages.length > 0" class="chat-section">
        <div class="messages-container" ref="messagesContainerRef">
          <TransitionGroup name="msg">
            <div
              v-for="msg in messages"
              :key="msg.id"
              class="message-row"
              :class="msg.role"
            >
              <div v-if="msg.role === 'assistant'" class="msg-avatar">
                <div class="ai-avatar">
                  <Icon icon="mdi:robot-outline" width="22" />
                </div>
              </div>

              <div class="msg-content-wrapper" :class="msg.role">
                <div class="msg-bubble" :class="msg.role">
                  <template v-if="msg.role === 'user'">
                    {{ msg.content }}
                  </template>
                  <template v-else>
                    <Viewer :value="msg.content" :plugins="plugins" />
                    <div v-if="msg.isStreaming" class="streaming-cursor">
                      <span class="cursor-dot"></span>
                    </div>
                  </template>
                </div>

                <div v-if="msg.role === 'assistant' && !msg.isStreaming" class="msg-actions">
                  <a-button
                    size="mini"
                    type="text"
                    @click="copyContent(msg.content)"
                    class="action-btn"
                  >
                    <template #icon><Icon icon="mdi:content-copy" width="14" /></template>
                  </a-button>
                </div>
              </div>

            </div>
          </TransitionGroup>

          <div ref="scrollAnchorRef" class="scroll-anchor"></div>
        </div>
      </div>

      <div
        class="input-area"
        :class="{ 'has-messages': messages.length > 0, 'is-empty': messages.length === 0 }"
      >
        <Transition name="fade-slide">
          <button
            v-if="messages.length > 0 && showScrollToBottom"
            type="button"
            class="scroll-to-bottom-btn"
            aria-label="回到底部"
            title="回到底部"
            @click="handleScrollToBottom"
          >
            <Icon icon="mdi:arrow-down" width="18" />
          </button>
        </Transition>

        <div class="input-wrapper" :class="{ 'empty-mode': messages.length === 0 }">
          <div class="input-main" :class="{ 'empty-mode': messages.length === 0 }">
            <div class="input-prefix" :class="{ 'empty-mode': messages.length === 0 }">
              <Icon
                :icon="messages.length === 0 ? 'mdi:creation-outline' : 'mdi:message-text-outline'"
                width="18"
              />
            </div>

            <a-textarea
              v-model="inputText"
              :placeholder="messages.length === 0 ? '输入题目、代码片段或报错信息' : '继续追问、补充上下文或贴代码...'"
              :auto-size="{ minRows: 1, maxRows: 5 }"
              class="chat-input"
              :disabled="isStreaming"
              @keydown="handleKeydown"
            />

            <div class="input-actions">
              <a-button
                v-if="!isStreaming"
                class="send-btn"
                shape="circle"
                :disabled="!inputText.trim()"
                @click="sendMessage()"
              >
                <template #icon>
                  <Icon icon="mdi:arrow-up" width="18" />
                </template>
              </a-button>
              <a-button
                v-else
                class="stop-btn"
                shape="circle"
                status="danger"
                @click="stopStreaming"
              >
                <template #icon>
                  <Icon icon="mdi:stop" width="18" />
                </template>
              </a-button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Message } from '@arco-design/web-vue'
import { Icon } from '@iconify/vue'
import { Viewer } from '@bytemd/vue-next'
import gfm from '@bytemd/plugin-gfm'
import highlight from '@bytemd/plugin-highlight'
import math from '@bytemd/plugin-math'
import 'bytemd/dist/index.css'
import 'highlight.js/styles/github.css'
import 'katex/dist/katex.min.css'
import { useUserStore } from '@/stores/user'
import {
  sendChatMessage,
  createMessage,
  type ChatMessage,
} from '@/lib/ai-chat'

const router = useRouter()
const userStore = useUserStore()

const plugins = [gfm(), highlight(), math()]

const messages = ref<ChatMessage[]>([])
const inputText = ref('')
const isStreaming = ref(false)
const messagesContainerRef = ref<HTMLElement | null>(null)
const scrollAnchorRef = ref<HTMLElement | null>(null)
const shouldAutoScroll = ref(true)
const streamScrollInterruptedByWheel = ref(false)
const showScrollToBottom = ref(false)

let abortController: AbortController | null = null
const AUTO_SCROLL_THRESHOLD = 140
const CODE_BLOCK_BUTTON_CLASS = 'code-copy-btn'

function isNearBottom() {
  const doc = document.documentElement
  const bottomOffset = doc.scrollHeight - (window.innerHeight + window.scrollY)
  return bottomOffset <= AUTO_SCROLL_THRESHOLD
}

function updateAutoScrollState() {
  const nearBottom = isNearBottom()
  shouldAutoScroll.value = nearBottom
  showScrollToBottom.value = !nearBottom

  if (nearBottom) {
    streamScrollInterruptedByWheel.value = false
  }
}

function handleWheel() {
  if (!isStreaming.value) return

  window.requestAnimationFrame(() => {
    const nearBottom = isNearBottom()
    shouldAutoScroll.value = nearBottom
    streamScrollInterruptedByWheel.value = !nearBottom
    showScrollToBottom.value = !nearBottom
  })
}

function scrollToBottom(behavior: ScrollBehavior = 'smooth', force = false) {
  if (force) {
    shouldAutoScroll.value = true
    streamScrollInterruptedByWheel.value = false
    showScrollToBottom.value = false
  }

  nextTick(() => {
    const allowAutoFollow =
      !streamScrollInterruptedByWheel.value || shouldAutoScroll.value

    if (!force && !allowAutoFollow) return
    scrollAnchorRef.value?.scrollIntoView({ behavior, block: 'end' })
  })
}

function handleScrollToBottom() {
  scrollToBottom('smooth', true)
}

function extractCodeText(preElement: HTMLElement) {
  const codeElement = preElement.querySelector('code')
  return codeElement?.textContent ?? preElement.textContent ?? ''
}

function updateCodeCopyButtonState(button: HTMLButtonElement, copied: boolean) {
  button.dataset.copied = copied ? 'true' : 'false'
  button.setAttribute('aria-label', copied ? '代码已复制' : '复制代码')
  button.title = copied ? '代码已复制' : '复制代码'
  button.innerHTML = copied
    ? '<span class="code-copy-label">已复制</span>'
    : '<span class="code-copy-label">复制</span>'
}

async function copyCodeBlock(preElement: HTMLElement, button: HTMLButtonElement) {
  const code = extractCodeText(preElement)
  if (!code.trim()) {
    Message.warning('代码块内容为空')
    return
  }

  try {
    await navigator.clipboard.writeText(code)
    updateCodeCopyButtonState(button, true)
    window.setTimeout(() => {
      if (document.body.contains(button)) {
        updateCodeCopyButtonState(button, false)
      }
    }, 1600)
  } catch {
    Message.error('复制失败')
  }
}

function enhanceCodeBlocks() {
  const container = messagesContainerRef.value
  if (!container) return

  const preElements = container.querySelectorAll<HTMLElement>('.message-row.assistant .markdown-body pre')
  preElements.forEach((preElement) => {
    if (preElement.querySelector(`.${CODE_BLOCK_BUTTON_CLASS}`)) return

    const button = document.createElement('button')
    button.type = 'button'
    button.className = CODE_BLOCK_BUTTON_CLASS
    updateCodeCopyButtonState(button, false)
    button.addEventListener('click', () => {
      void copyCodeBlock(preElement, button)
    })

    preElement.appendChild(button)
  })
}

function scheduleCodeBlockEnhancement() {
  nextTick(() => {
    enhanceCodeBlocks()
  })
}

onMounted(() => {
  updateAutoScrollState()
  window.addEventListener('scroll', updateAutoScrollState, { passive: true })
  window.addEventListener('wheel', handleWheel, { passive: true })
  window.addEventListener('resize', updateAutoScrollState)
  scheduleCodeBlockEnhancement()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateAutoScrollState)
  window.removeEventListener('wheel', handleWheel)
  window.removeEventListener('resize', updateAutoScrollState)
})

watch(
  messages,
  () => {
    scheduleCodeBlockEnhancement()
  },
  { deep: true },
)

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    sendMessage()
  }
}

async function sendMessage(promptText?: string) {
  const text = (promptText ?? inputText.value).trim()
  if (!text || isStreaming.value) return

  if (!userStore.token) {
    Message.warning('请先登录后再使用 AI 助手')
    router.push('/login')
    return
  }

  inputText.value = ''
  shouldAutoScroll.value = true
  streamScrollInterruptedByWheel.value = false

  const userMsg = createMessage('user', text)
  userMsg.isStreaming = false
  messages.value.push(userMsg)
  scrollToBottom('smooth', true)

  const aiMsg = createMessage('assistant', '')
  messages.value.push(aiMsg)
  // 必须从数组中取回 Proxy 代理引用，原始 aiMsg 不触发响应式更新
  const aiMsgIdx = messages.value.length - 1
  scrollToBottom('smooth', true)

  isStreaming.value = true
  abortController = new AbortController()

  await sendChatMessage(
    text,
    messages.value.slice(0, -1),
    (token) => {
      messages.value[aiMsgIdx].content += token
      scheduleCodeBlockEnhancement()
      scrollToBottom('auto')
    },
    () => {
      messages.value[aiMsgIdx].isStreaming = false
      isStreaming.value = false
      abortController = null
      scheduleCodeBlockEnhancement()
      scrollToBottom('auto')
    },
    (err) => {
      messages.value[aiMsgIdx].content += '\n\n> ⚠️ 请求失败，请稍后重试'
      messages.value[aiMsgIdx].isStreaming = false
      isStreaming.value = false
      abortController = null
      Message.error(err.message || '请求失败')
    },
    abortController.signal,
  )
}

function stopStreaming() {
  abortController?.abort()
}

async function copyContent(content: string) {
  try {
    await navigator.clipboard.writeText(content)
    Message.success('已复制到剪贴板')
  } catch {
    Message.error('复制失败')
  }
}
</script>

<style scoped>
#homeView {
  --ink-strong: #111827;
  --ink-soft: #4b5563;
  --surface-light: rgba(255, 255, 255, 0.88);
  --surface-border: rgba(15, 23, 42, 0.08);
  --surface-shadow: 0 16px 40px rgba(15, 23, 42, 0.06);
  --accent-gold: #b8955f;
  --chat-safe-bottom: 176px;
  position: relative;
  max-width: 1120px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 148px);
  padding: 16px 0 28px;
  overflow: hidden;
}

.page-glow {
  position: absolute;
  pointer-events: none;
}

.home-shell {
  position: relative;
  width: min(100%, 900px);
  margin: 0 auto;
  display: flex;
  flex: 1;
  flex-direction: column;
}

#homeView.is-empty .home-shell {
  width: min(100%, 720px);
  align-items: center;
  justify-content: center;
  gap: 34px;
}

.page-glow {
  top: 56px;
  left: 50%;
  transform: translateX(-50%);
  width: 560px;
  height: 220px;
  border-radius: 999px;
  filter: blur(72px);
  opacity: 0.45;
  background: radial-gradient(circle, rgba(184, 149, 95, 0.18), transparent 68%);
}

body[arco-theme='dark'] #homeView {
  --ink-strong: #f3f4f6;
  --ink-soft: rgba(229, 231, 235, 0.72);
  --surface-light: rgba(22, 28, 37, 0.88);
  --surface-border: rgba(255, 255, 255, 0.08);
  --surface-shadow: 0 18px 44px rgba(0, 0, 0, 0.22);
}

.welcome-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 126px 0 18px;
}

#homeView.is-empty .welcome-section {
  width: 100%;
  padding: 0;
}

.hero-copy {
  max-width: 680px;
}

.hero-copy h1 {
  margin: 0;
  font-size: clamp(40px, 6vw, 60px);
  line-height: 1.06;
  font-weight: 700;
  letter-spacing: -0.045em;
  color: var(--ink-strong);
}

.chat-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 8px 0 16px;
}

.messages-container {
  display: flex;
  flex-direction: column;
  gap: 22px;
  padding: 6px 0 var(--chat-safe-bottom);
}

.scroll-anchor {
  height: 1px;
  scroll-margin-bottom: var(--chat-safe-bottom);
}

.message-row {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  max-width: 84%;
}

.message-row.user {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.message-row.assistant {
  align-self: flex-start;
  max-width: min(100%, 900px);
}

.msg-avatar {
  flex-shrink: 0;
  padding-top: 2px;
}

.ai-avatar {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: #1f2937;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.msg-content-wrapper {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.msg-content-wrapper.assistant {
  flex: 1;
}

.msg-bubble {
  padding: 14px 18px;
  border-radius: 20px;
  font-size: 14px;
  line-height: 1.72;
}

.msg-bubble.user {
  background: #1f2937;
  color: white;
  border-bottom-right-radius: 8px;
  white-space: pre-wrap;
  word-break: break-word;
}

.msg-bubble.assistant {
  background: var(--surface-light);
  border: 1px solid var(--surface-border);
  border-bottom-left-radius: 8px;
  color: var(--ink-strong);
  box-shadow: var(--surface-shadow);
  backdrop-filter: blur(12px);
}

/* ---- Markdown 基础排版 ---- */
.msg-bubble.assistant :deep(.markdown-body) {
  background: transparent;
  color: var(--ink-strong);
  font-size: 14px;
  line-height: 1.75;
  padding: 0;
  word-break: break-word;
}

.msg-bubble.assistant :deep(.markdown-body p) {
  margin: 0 0 10px;
}

.msg-bubble.assistant :deep(.markdown-body p:last-child) {
  margin-bottom: 0;
}

.msg-bubble.assistant :deep(.markdown-body .katex) {
  font-size: 1.02em;
}

.msg-bubble.assistant :deep(.markdown-body .katex-display) {
  margin: 12px 0;
  overflow-x: auto;
  overflow-y: hidden;
}

/* ---- 标题 h1-h6 ---- */
.msg-bubble.assistant :deep(.markdown-body h1),
.msg-bubble.assistant :deep(.markdown-body h2),
.msg-bubble.assistant :deep(.markdown-body h3),
.msg-bubble.assistant :deep(.markdown-body h4),
.msg-bubble.assistant :deep(.markdown-body h5),
.msg-bubble.assistant :deep(.markdown-body h6) {
  color: var(--ink-strong);
  margin-top: 18px;
  margin-bottom: 10px;
  font-weight: 600;
  line-height: 1.35;
}

.msg-bubble.assistant :deep(.markdown-body h1) {
  font-size: 1.4em;
  border-bottom: 1px solid var(--surface-border);
  padding-bottom: 6px;
}

.msg-bubble.assistant :deep(.markdown-body h2) {
  font-size: 1.25em;
  border-bottom: 1px solid var(--surface-border);
  padding-bottom: 5px;
}

.msg-bubble.assistant :deep(.markdown-body h3) { font-size: 1.1em; }
.msg-bubble.assistant :deep(.markdown-body h4) { font-size: 1.05em; }
.msg-bubble.assistant :deep(.markdown-body h5) { font-size: 1em; }
.msg-bubble.assistant :deep(.markdown-body h6) { font-size: 0.95em; color: var(--ink-soft); }

/* ---- 链接 ---- */
.msg-bubble.assistant :deep(.markdown-body a) {
  color: #2563eb;
  text-decoration: none;
  border-bottom: 1px solid rgba(37, 99, 235, 0.3);
  transition: border-color 0.2s;
}

.msg-bubble.assistant :deep(.markdown-body a:hover) {
  border-bottom-color: #2563eb;
}

body[arco-theme='dark'] .msg-bubble.assistant :deep(.markdown-body a) {
  color: #60a5fa;
  border-bottom-color: rgba(96, 165, 250, 0.3);
}

/* ---- 列表 ---- */
.msg-bubble.assistant :deep(.markdown-body ul),
.msg-bubble.assistant :deep(.markdown-body ol) {
  padding-left: 22px;
  margin: 6px 0 12px;
}

.msg-bubble.assistant :deep(.markdown-body li) {
  margin-bottom: 4px;
}

.msg-bubble.assistant :deep(.markdown-body li > ul) {
  margin-top: 4px;
  margin-bottom: 0;
}

.msg-bubble.assistant :deep(.markdown-body li > ol) {
  margin-top: 4px;
  margin-bottom: 0;
}

/* GFM task list */
.msg-bubble.assistant :deep(.markdown-body input[type='checkbox']) {
  margin-right: 6px;
  accent-color: var(--accent-gold);
}

/* ---- 引用块 ---- */
.msg-bubble.assistant :deep(.markdown-body blockquote) {
  border-left: 3px solid var(--accent-gold);
  padding: 6px 14px;
  margin: 10px 0;
  color: var(--ink-soft);
  background: rgba(184, 149, 95, 0.06);
  border-radius: 0 8px 8px 0;
}

.msg-bubble.assistant :deep(.markdown-body blockquote p) {
  margin-bottom: 4px;
}

/* ---- 水平分割线 ---- */
.msg-bubble.assistant :deep(.markdown-body hr) {
  border: none;
  height: 1px;
  background: var(--surface-border);
  margin: 16px 0;
}

/* ---- 图片 ---- */
.msg-bubble.assistant :deep(.markdown-body img) {
  max-width: 100%;
  border-radius: 8px;
  margin: 8px 0;
}

/* ---- 键盘标签 ---- */
.msg-bubble.assistant :deep(.markdown-body kbd) {
  display: inline-block;
  padding: 2px 6px;
  font-size: 12px;
  font-family: inherit;
  line-height: 1.4;
  color: var(--ink-strong);
  background: rgba(15, 23, 42, 0.06);
  border: 1px solid rgba(15, 23, 42, 0.12);
  border-radius: 4px;
  box-shadow: 0 1px 0 rgba(15, 23, 42, 0.08);
}

body[arco-theme='dark'] .msg-bubble.assistant :deep(.markdown-body kbd) {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.12);
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.06);
}

/* ---- 内联代码 ---- */
.msg-bubble.assistant :deep(.markdown-body code) {
  background: rgba(15, 23, 42, 0.06);
  padding: 2px 6px;
  border-radius: 5px;
  font-size: 0.9em;
  font-family: 'Cascadia Code', 'Fira Code', 'JetBrains Mono', 'SF Mono', Consolas, monospace;
  color: #c7254e;
}

body[arco-theme='dark'] .msg-bubble.assistant :deep(.markdown-body code) {
  background: rgba(255, 255, 255, 0.08);
  color: #f0a0a0;
}

/* ---- 代码块容器 ---- */
.msg-bubble.assistant :deep(.markdown-body pre) {
  position: relative;
  background: #f6f8fa;
  border: 1px solid rgba(15, 23, 42, 0.07);
  border-radius: 12px;
  padding: 16px;
  margin: 12px 0;
  overflow-x: auto;
  font-size: 13.5px;
  line-height: 1.6;
}

body[arco-theme='dark'] .msg-bubble.assistant :deep(.markdown-body pre) {
  background: #1a1e26;
  border-color: rgba(255, 255, 255, 0.06);
}

.msg-bubble.assistant :deep(.markdown-body .code-copy-btn) {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  height: 24px;
  padding: 0 8px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.94);
  color: #334155;
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0.01em;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.08);
  opacity: 0;
  transform: translateY(-2px);
  transition:
    opacity 0.18s ease,
    transform 0.18s ease,
    background 0.18s ease,
    border-color 0.18s ease,
    color 0.18s ease;
}

.msg-bubble.assistant :deep(.markdown-body pre:hover .code-copy-btn),
.msg-bubble.assistant :deep(.markdown-body pre:focus-within .code-copy-btn),
.msg-bubble.assistant :deep(.markdown-body .code-copy-btn[data-copied='true']) {
  opacity: 1;
  transform: translateY(0);
}

.msg-bubble.assistant :deep(.markdown-body .code-copy-btn:hover) {
  background: #ffffff;
  border-color: rgba(37, 99, 235, 0.24);
  color: #1d4ed8;
}

.msg-bubble.assistant :deep(.markdown-body .code-copy-btn:focus-visible) {
  opacity: 1;
  transform: translateY(0);
  outline: 2px solid rgba(37, 99, 235, 0.3);
  outline-offset: 2px;
}

.msg-bubble.assistant :deep(.markdown-body .code-copy-btn[data-copied='true']) {
  background: rgba(16, 185, 129, 0.12);
  border-color: rgba(16, 185, 129, 0.28);
  color: #047857;
}

body[arco-theme='dark'] .msg-bubble.assistant :deep(.markdown-body .code-copy-btn) {
  background: rgba(15, 23, 42, 0.82);
  border-color: rgba(255, 255, 255, 0.08);
  color: rgba(226, 232, 240, 0.92);
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.24);
}

body[arco-theme='dark'] .msg-bubble.assistant :deep(.markdown-body .code-copy-btn:hover) {
  background: rgba(30, 41, 59, 0.96);
  border-color: rgba(96, 165, 250, 0.3);
  color: #bfdbfe;
}

body[arco-theme='dark'] .msg-bubble.assistant :deep(.markdown-body .code-copy-btn[data-copied='true']) {
  background: rgba(16, 185, 129, 0.18);
  border-color: rgba(52, 211, 153, 0.28);
  color: #6ee7b7;
}

/* 代码块内的 code 重置 */
.msg-bubble.assistant :deep(.markdown-body pre code) {
  background: transparent;
  padding: 0;
  border-radius: 0;
  font-size: inherit;
  color: inherit;
  word-break: normal;
  white-space: pre;
}

/* ---- 表格 ---- */
.msg-bubble.assistant :deep(.markdown-body table) {
  border-collapse: collapse;
  width: 100%;
  margin: 10px 0;
  font-size: 13.5px;
}

.msg-bubble.assistant :deep(.markdown-body th),
.msg-bubble.assistant :deep(.markdown-body td) {
  border: 1px solid var(--surface-border);
  padding: 8px 14px;
  text-align: left;
}

.msg-bubble.assistant :deep(.markdown-body th) {
  background: rgba(15, 23, 42, 0.04);
  font-weight: 600;
  white-space: nowrap;
}

body[arco-theme='dark'] .msg-bubble.assistant :deep(.markdown-body th) {
  background: rgba(255, 255, 255, 0.04);
}

.msg-bubble.assistant :deep(.markdown-body tr:nth-child(even) td) {
  background: rgba(15, 23, 42, 0.015);
}

body[arco-theme='dark'] .msg-bubble.assistant :deep(.markdown-body tr:nth-child(even) td) {
  background: rgba(255, 255, 255, 0.015);
}

/* ---- 滚动条美化 (代码块) ---- */
.msg-bubble.assistant :deep(.markdown-body pre::-webkit-scrollbar) {
  height: 6px;
}

.msg-bubble.assistant :deep(.markdown-body pre::-webkit-scrollbar-track) {
  background: transparent;
}

.msg-bubble.assistant :deep(.markdown-body pre::-webkit-scrollbar-thumb) {
  background: rgba(15, 23, 42, 0.12);
  border-radius: 3px;
}

body[arco-theme='dark'] .msg-bubble.assistant :deep(.markdown-body pre::-webkit-scrollbar-thumb) {
  background: rgba(255, 255, 255, 0.12);
}

/* ---- details / summary (折叠块) ---- */
.msg-bubble.assistant :deep(.markdown-body details) {
  margin: 10px 0;
  border: 1px solid var(--surface-border);
  border-radius: 8px;
  padding: 10px 14px;
}

.msg-bubble.assistant :deep(.markdown-body summary) {
  cursor: pointer;
  font-weight: 600;
  outline: none;
}

.streaming-cursor {
  display: inline;
}

.cursor-dot {
  display: inline-block;
  width: 4px;
  height: 16px;
  background: var(--accent-gold);
  border-radius: 2px;
  animation: blink 1s step-end infinite;
  vertical-align: text-bottom;
  margin-left: 2px;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

.msg-actions {
  display: flex;
  gap: 4px;
  padding-left: 2px;
}

.action-btn {
  opacity: 0.38;
  transition: all 0.2s ease;
  color: var(--color-text-3);
}

.action-btn:hover {
  opacity: 1;
}

/* ========== Input Area ========== */
.input-area {
  width: 100%;
  margin: 0 auto;
}

.input-area.is-empty {
  width: 100%;
  max-width: 720px;
  padding: 0;
}

.input-area.has-messages {
  position: fixed;
  left: 50%;
  bottom: 24px;
  transform: translateX(-50%);
  z-index: 4;
  max-width: 900px;
  width: min(100%, 900px);
  padding: 16px 0 20px;
  background: linear-gradient(to top, var(--color-bg-1) 76%, transparent);
}

.scroll-to-bottom-btn {
  position: absolute;
  right: 18px;
  bottom: calc(100% + 12px);
  z-index: 5;
  width: 40px;
  height: 40px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.96);
  color: var(--ink-strong);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow:
    0 8px 24px rgba(15, 23, 42, 0.12),
    0 2px 8px rgba(15, 23, 42, 0.08);
  backdrop-filter: blur(12px);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    background 0.2s ease,
    border-color 0.2s ease;
}

.scroll-to-bottom-btn:hover {
  transform: translateY(-2px);
  border-color: rgba(37, 99, 235, 0.18);
  box-shadow:
    0 12px 28px rgba(15, 23, 42, 0.16),
    0 4px 10px rgba(15, 23, 42, 0.1);
}

.scroll-to-bottom-btn:focus-visible {
  outline: 3px solid rgba(59, 130, 246, 0.2);
  outline-offset: 2px;
}

body[arco-theme='dark'] .scroll-to-bottom-btn {
  background: rgba(22, 28, 37, 0.94);
  color: #f3f4f6;
  border-color: rgba(255, 255, 255, 0.08);
  box-shadow:
    0 10px 28px rgba(0, 0, 0, 0.24),
    0 4px 12px rgba(0, 0, 0, 0.18);
}

body[arco-theme='dark'] .scroll-to-bottom-btn:hover {
  border-color: rgba(96, 165, 250, 0.24);
}

/* --- Wrapper --- */
.input-wrapper {
  position: relative;
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.98) 0%,
    rgba(255, 255, 255, 0.94) 100%
  );
  border: 1px solid rgba(15, 23, 42, 0.07);
  border-radius: 24px;
  padding: 10px 12px 10px 14px;
  transition:
    border-color 0.28s cubic-bezier(0.4, 0, 0.2, 1),
    box-shadow 0.28s cubic-bezier(0.4, 0, 0.2, 1),
    transform 0.28s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow:
    0 1px 2px rgba(15, 23, 42, 0.03),
    0 4px 12px rgba(15, 23, 42, 0.04),
    0 12px 32px rgba(15, 23, 42, 0.04);
  backdrop-filter: blur(12px);
}

/* subtle top highlight — light catching the upper rim */
.input-wrapper::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.4) 0%,
    transparent 40%
  );
  z-index: 1;
}

body[arco-theme='dark'] .input-wrapper {
  background: linear-gradient(
    180deg,
    rgba(28, 34, 44, 0.98) 0%,
    rgba(22, 28, 37, 0.94) 100%
  );
  border-color: rgba(255, 255, 255, 0.07);
  box-shadow:
    0 1px 2px rgba(0, 0, 0, 0.1),
    0 4px 12px rgba(0, 0, 0, 0.14),
    0 12px 32px rgba(0, 0, 0, 0.16);
}

body[arco-theme='dark'] .input-wrapper::before {
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.06) 0%,
    transparent 40%
  );
}

.input-wrapper.empty-mode {
  border-radius: 26px;
  padding: 12px 14px 12px 16px;
}

/* focus ring */
.input-wrapper:focus-within {
  border-color: rgba(59, 130, 246, 0.58);
  box-shadow:
    0 1px 2px rgba(15, 23, 42, 0.03),
    0 8px 20px rgba(15, 23, 42, 0.06),
    0 0 0 4px rgba(59, 130, 246, 0.18);
  transform: translateY(-1px);
}

body[arco-theme='dark'] .input-wrapper:focus-within {
  border-color: rgba(96, 165, 250, 0.62);
  box-shadow:
    0 1px 2px rgba(0, 0, 0, 0.1),
    0 8px 20px rgba(0, 0, 0, 0.18),
    0 0 0 4px rgba(96, 165, 250, 0.2);
}

/* --- Main row --- */
.input-main {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 10px;
}

.input-main.empty-mode {
  min-height: 48px;
}

/* --- Prefix icon --- */
.input-prefix {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  color: rgba(17, 24, 39, 0.3);
  background: transparent;
  border: 1px solid rgba(15, 23, 42, 0.06);
  margin-bottom: 0;
  transition:
    color 0.28s cubic-bezier(0.4, 0, 0.2, 1),
    background 0.28s cubic-bezier(0.4, 0, 0.2, 1),
    border-color 0.28s cubic-bezier(0.4, 0, 0.2, 1);
}

.input-prefix.empty-mode {
  width: 34px;
  height: 34px;
  margin-bottom: 0;
}

body[arco-theme='dark'] .input-prefix {
  color: rgba(243, 244, 246, 0.28);
  background: transparent;
  border-color: rgba(255, 255, 255, 0.08);
}

.input-wrapper:focus-within .input-prefix {
  color: rgba(17, 24, 39, 0.55);
  background: rgba(15, 23, 42, 0.02);
  border-color: rgba(17, 24, 39, 0.1);
}

body[arco-theme='dark'] .input-wrapper:focus-within .input-prefix {
  color: rgba(243, 244, 246, 0.5);
  background: rgba(255, 255, 255, 0.02);
  border-color: rgba(255, 255, 255, 0.12);
}

/* --- Textarea --- */
.chat-input {
  flex: 1;
  min-width: 0;
  background: transparent;
  border: none;
  border-radius: 0;
  box-shadow: none;
  outline: none;
}

.chat-input:hover,
.chat-input:focus-within,
.chat-input.arco-textarea-focus {
  background: transparent;
  border: none;
  box-shadow: none;
  outline: none;
}

.chat-input :deep(.arco-textarea) {
  background: transparent;
  border: none;
  border-radius: 0;
  resize: none;
  font-size: 15px;
  line-height: 1.65;
  padding: 6px 0 7px;
  color: var(--ink-strong);
  caret-color: #2563eb;
  cursor: text;
}

.input-main.empty-mode .chat-input :deep(.arco-textarea) {
  font-size: 15px;
  line-height: 1.6;
}

.chat-input :deep(.arco-textarea::placeholder) {
  color: rgba(75, 85, 99, 0.45);
  transition: color 0.28s ease;
}

body[arco-theme='dark'] .chat-input :deep(.arco-textarea::placeholder) {
  color: rgba(229, 231, 235, 0.35);
}

body[arco-theme='dark'] .chat-input :deep(.arco-textarea) {
  caret-color: #60a5fa;
}

.input-wrapper:focus-within .chat-input :deep(.arco-textarea::placeholder) {
  color: rgba(75, 85, 99, 0.28);
}

body[arco-theme='dark'] .input-wrapper:focus-within .chat-input :deep(.arco-textarea::placeholder) {
  color: rgba(229, 231, 235, 0.2);
}

.chat-input :deep(.arco-textarea:focus) {
  box-shadow: none;
  outline: none;
}

.chat-input :deep(.arco-textarea::selection) {
  background: rgba(37, 99, 235, 0.18);
}

body[arco-theme='dark'] .chat-input :deep(.arco-textarea::selection) {
  background: rgba(96, 165, 250, 0.24);
}

.chat-input :deep(.arco-textarea-wrapper) {
  display: flex;
  align-items: center;
  min-height: 38px;
  background: transparent;
  border: none;
  border-radius: 0;
  box-shadow: none;
}

.chat-input :deep(.arco-textarea-wrapper:hover),
.chat-input :deep(.arco-textarea-wrapper:focus-within),
.chat-input :deep(.arco-textarea-focus) {
  border: none;
  box-shadow: none;
  background: transparent;
}

.chat-input :deep(.arco-textarea-mirror) {
  background: transparent;
}

/* --- Send button --- */
.input-actions {
  display: flex;
  align-items: center;
  padding-bottom: 0;
}

.send-btn {
  flex-shrink: 0;
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  color: white;
  border: none;
  width: 40px;
  height: 40px;
  box-shadow:
    0 2px 6px rgba(15, 23, 42, 0.1),
    0 1px 2px rgba(15, 23, 42, 0.06);
  transition:
    transform 0.22s cubic-bezier(0.4, 0, 0.2, 1),
    box-shadow 0.22s cubic-bezier(0.4, 0, 0.2, 1),
    background 0.22s cubic-bezier(0.4, 0, 0.2, 1),
    opacity 0.22s ease;
}

.send-btn:not(:disabled):hover {
  transform: translateY(-2px);
  box-shadow:
    0 6px 16px rgba(15, 23, 42, 0.18),
    0 2px 4px rgba(15, 23, 42, 0.08);
}

.send-btn:not(:disabled):active {
  transform: translateY(0);
  box-shadow:
    0 1px 3px rgba(15, 23, 42, 0.12),
    0 1px 2px rgba(15, 23, 42, 0.06);
}

.send-btn:disabled {
  background: transparent;
  color: rgba(15, 23, 42, 0.2);
  border: 1px solid rgba(15, 23, 42, 0.08);
  transform: none;
  box-shadow: none;
}

body[arco-theme='dark'] .send-btn {
  box-shadow:
    0 2px 6px rgba(0, 0, 0, 0.2),
    0 1px 2px rgba(0, 0, 0, 0.12);
}

body[arco-theme='dark'] .send-btn:not(:disabled):hover {
  box-shadow:
    0 6px 16px rgba(0, 0, 0, 0.3),
    0 2px 4px rgba(0, 0, 0, 0.16);
}

body[arco-theme='dark'] .send-btn:disabled {
  background: transparent;
  color: rgba(255, 255, 255, 0.18);
  border-color: rgba(255, 255, 255, 0.08);
}

/* --- Stop button --- */
.stop-btn {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  box-shadow:
    0 2px 6px rgba(15, 23, 42, 0.08),
    0 1px 2px rgba(15, 23, 42, 0.04);
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.32s cubic-bezier(0.4, 0, 0.2, 1);
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(16px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-12px);
}

.msg-enter-active {
  transition: all 0.32s cubic-bezier(0.4, 0, 0.2, 1);
}

.msg-enter-from {
  opacity: 0;
  transform: translateY(12px);
}

@media (max-width: 768px) {
  #homeView {
    --chat-safe-bottom: 156px;
    min-height: calc(100vh - 126px);
    padding-top: 8px;
  }

  .welcome-section {
    padding: 98px 0 18px;
  }

  #homeView.is-empty .home-shell {
    width: 100%;
    gap: 28px;
  }

  .message-row,
  .message-row.assistant {
    max-width: 94%;
  }

  .msg-bubble {
    padding: 12px 14px;
    font-size: 13px;
    border-radius: 18px;
  }

  .input-area.is-empty {
    padding-bottom: 16px;
  }

  #homeView.is-empty .input-area.is-empty {
    padding-bottom: 0;
  }

  .input-area.has-messages {
    padding-top: 14px;
    width: calc(100% - 24px);
    bottom: 18px;
  }

  .scroll-to-bottom-btn {
    right: 12px;
    bottom: calc(100% + 10px);
    width: 38px;
    height: 38px;
  }

  .input-wrapper,
  .input-wrapper.empty-mode {
    border-radius: 20px;
    padding: 10px 12px;
  }

  .input-main,
  .input-main.empty-mode {
    align-items: center;
    min-height: 0;
    gap: 8px;
  }

  .input-prefix,
  .input-prefix.empty-mode {
    width: 30px;
    height: 30px;
    margin-bottom: 0;
  }

  .send-btn,
  .stop-btn {
    width: 38px;
    height: 38px;
  }
}
</style>
