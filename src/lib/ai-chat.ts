export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  isStreaming?: boolean
}

export interface ChatRequest {
  messages: { role: string; content: string }[]
}

interface ParsedSSEEvent {
  event: string
  data: string
}

interface TokenEventPayload {
  token?: string
  index?: number
}

interface DoneEventPayload {
  finished?: boolean
}

function generateId(): string {
  return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

function parseSSEEvent(eventChunk: string): ParsedSSEEvent | null {
  const normalizedChunk = eventChunk.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  let event = 'message'
  const dataLines: string[] = []

  for (const line of normalizedChunk.split('\n')) {
    if (line.startsWith('event:')) {
      event = line.slice(6).replace(/^ /, '')
      continue
    }

    if (line.startsWith('data:')) {
      dataLines.push(line.slice(5).replace(/^ /, ''))
    }
  }

  if (dataLines.length === 0) return null

  return {
    event,
    data: dataLines.join('\n'),
  }
}

function handleSSEEvent(
  eventChunk: string,
  onToken: (text: string) => void,
  onDone: () => void,
): boolean {
  const parsedEvent = parseSSEEvent(eventChunk)
  if (!parsedEvent) return false

  const payload = JSON.parse(parsedEvent.data) as TokenEventPayload | DoneEventPayload

  if (parsedEvent.event === 'token') {
    if (typeof (payload as TokenEventPayload).token === 'string') {
      onToken((payload as TokenEventPayload).token!)
    }
    return false
  }

  if (parsedEvent.event === 'done') {
    onDone()
    return true
  }

  return false
}

export async function sendChatMessage(
  userMessage: string,
  _history: ChatMessage[],
  onToken: (text: string) => void,
  onDone: () => void,
  onError: (err: Error) => void,
  signal?: AbortSignal,
): Promise<void> {
  try {
    const url = `/dailw/api/test-agent/chat/stream?message=${encodeURIComponent(userMessage)}`
    const response = await fetch(url, { signal })

    if (!response.ok) {
      throw new Error(`请求失败 (${response.status})`)
    }

    const reader = response.body?.getReader()
    if (!reader) {
      throw new Error('浏览器不支持流式读取')
    }

    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()

      if (done) {
        buffer += decoder.decode()

        if (buffer.trim().length > 0) {
          if (handleSSEEvent(buffer, onToken, onDone)) {
            return
          }
        }
        onDone()
        return
      }

      buffer += decoder.decode(value, { stream: true })

      const normalizedBuffer = buffer.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
      const eventChunks = normalizedBuffer.split('\n\n')
      buffer = eventChunks.pop() || ''

      for (const eventChunk of eventChunks) {
        if (handleSSEEvent(eventChunk, onToken, onDone)) {
          return
        }
      }
    }
  } catch (err) {
    if (signal?.aborted) {
      onDone()
      return
    }
    onError(err instanceof Error ? err : new Error(String(err)))
  }
}

export function createMessage(role: 'user' | 'assistant', content: string): ChatMessage {
  return {
    id: generateId(),
    role,
    content,
    timestamp: Date.now(),
    isStreaming: role === 'assistant',
  }
}
