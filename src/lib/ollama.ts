// Ollama Module Service for Local & LAN LLM Inference
// Supports direct connection to Ollama daemon (localhost:11434, LAN, Termux, Cloud instances)

export interface OllamaModelDetails {
  parent_model?: string;
  format?: string;
  family?: string;
  families?: string[];
  parameter_size?: string;
  quantization_level?: string;
}

export interface OllamaModel {
  name: string;
  model?: string;
  modified_at?: string;
  size?: number;
  digest?: string;
  details?: OllamaModelDetails;
}

export interface OllamaConfig {
  host: string;
  selectedModel: string;
  temperature: number;
  numCtx: number;
  systemPrompt: string;
  keepAlive: string;
}

import { validateIpAddress, DnsPinningRecord } from './zeroTrustNative';

export interface OllamaHealthResult {
  ok: boolean;
  version?: string;
  models: OllamaModel[];
  error?: string;
  latencyMs: number;
  pinning?: DnsPinningRecord;
  zeroTrustStatus?: 'GATEWAY_PINNED' | 'CLIENT_VALIDATED' | 'BLOCKED_SSRF';
}

export interface OllamaPopularPreset {
  id: string;
  name: string;
  tag: string;
  size: string;
  vram: string;
  description: { FR: string; EN: string };
  category: 'coder' | 'reasoning' | 'fast' | 'general';
  command: string;
}

export const OLLAMA_POPULAR_MODELS: OllamaPopularPreset[] = [
  {
    id: "deepseek-r1:8b",
    name: "DeepSeek-R1 (8B)",
    tag: "deepseek-r1:8b",
    size: "4.9 GB",
    vram: "~6 GB VRAM",
    description: {
      FR: "Raisonnement logique poussé, résolution mathématique et logique pas-à-pas.",
      EN: "Deep reasoning, mathematical chain-of-thought, and formal logic."
    },
    category: "reasoning",
    command: "ollama run deepseek-r1:8b"
  },
  {
    id: "qwen2.5-coder:7b",
    name: "Qwen 2.5 Coder (7B)",
    tag: "qwen2.5-coder:7b",
    size: "4.7 GB",
    vram: "~5.5 GB VRAM",
    description: {
      FR: "Génération de code TypeScript/Python haute précision et refactoring.",
      EN: "High-precision TypeScript/Python code generation and refactoring."
    },
    category: "coder",
    command: "ollama run qwen2.5-coder:7b"
  },
  {
    id: "llama3.2:3b",
    name: "Llama 3.2 (3B)",
    tag: "llama3.2:3b",
    size: "2.0 GB",
    vram: "~2.5 GB VRAM / CPU",
    description: {
      FR: "Ultra-rapide et léger, idéal pour Android/Termux et CPU modestes.",
      EN: "Ultra-fast & lightweight, ideal for mobile, Termux, and low VRAM."
    },
    category: "fast",
    command: "ollama run llama3.2:3b"
  },
  {
    id: "llama3.1:8b",
    name: "Llama 3.1 (8B)",
    tag: "llama3.1:8b",
    size: "4.7 GB",
    vram: "~6 GB VRAM",
    description: {
      FR: "Modèle polyvalent hautement performant avec fenêtre contextuelle 128k.",
      EN: "Versatile state-of-the-art model with 128k context support."
    },
    category: "general",
    command: "ollama run llama3.1:8b"
  },
  {
    id: "mistral:7b",
    name: "Mistral Instruct (7B)",
    tag: "mistral:7b",
    size: "4.1 GB",
    vram: "~5 GB VRAM",
    description: {
      FR: "Réponses directes, concises et excellente fluidité en français et anglais.",
      EN: "Direct, concise answers and top-tier fluency in French and English."
    },
    category: "general",
    command: "ollama run mistral:7b"
  },
  {
    id: "phi4:14b",
    name: "Microsoft Phi-4 (14B)",
    tag: "phi4:14b",
    size: "9.1 GB",
    vram: "~10 GB VRAM",
    description: {
      FR: "Raisonnement synthétique puissant et grande rigueur analytique.",
      EN: "Exceptional synthetic reasoning and rigorous analytical output."
    },
    category: "reasoning",
    command: "ollama run phi4:14b"
  },
  {
    id: "gemma2:9b",
    name: "Google Gemma 2 (9B)",
    tag: "gemma2:9b",
    size: "5.5 GB",
    vram: "~7 GB VRAM",
    description: {
      FR: "Architecture Google DeepMind optimisée, grande cohérence stylistique.",
      EN: "Optimized Google DeepMind architecture with great stylistic coherence."
    },
    category: "general",
    command: "ollama run gemma2:9b"
  },
  {
    id: "codellama:7b",
    name: "Code Llama (7B)",
    tag: "codellama:7b",
    size: "3.8 GB",
    vram: "~5 GB VRAM",
    description: {
      FR: "Spécialisé en synthèse de code, complétion et débogage d'erreurs.",
      EN: "Specialized in code synthesis, snippet completion, and bug hunting."
    },
    category: "coder",
    command: "ollama run codellama:7b"
  }
];

const DEFAULT_CONFIG: OllamaConfig = {
  host: "http://localhost:11434",
  selectedModel: "llama3.2:3b",
  temperature: 0.7,
  numCtx: 4096,
  systemPrompt: "You are MILYES-IA V9 NANS powered by local Ollama inference. Be precise, clean, and concise.",
  keepAlive: "5m"
};

export function getStoredOllamaConfig(): OllamaConfig {
  try {
    const raw = localStorage.getItem('milyes_v9_ollama_config');
    if (raw) {
      return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
    }
  } catch (e) {
    console.warn("Failed to load Ollama config from localStorage", e);
  }
  return DEFAULT_CONFIG;
}

export function saveStoredOllamaConfig(config: OllamaConfig): void {
  try {
    localStorage.setItem('milyes_v9_ollama_config', JSON.stringify(config));
  } catch (e) {
    console.warn("Failed to save Ollama config to localStorage", e);
  }
}

/**
 * Test health and retrieve models from Ollama daemon with Zero-Trust DNS Pinning & SSRF inspection
 */
export async function testOllamaConnection(hostUrl?: string): Promise<OllamaHealthResult> {
  const host = (hostUrl || getStoredOllamaConfig().host).replace(/\/+$/, '');
  const startTime = Date.now();

  // Try Zero-Trust Backend Gateway first
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500);

    const gatewayRes = await fetch('/api/gateway/ollama/health', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ host }),
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (gatewayRes.status === 403) {
      const data = await gatewayRes.json().catch(() => ({}));
      return {
        ok: false,
        models: [],
        error: data.error || '[ZERO-TRUST SSRF BLOCKED] Cible interdite par la politique de sécurité',
        pinning: data.pinning,
        zeroTrustStatus: 'BLOCKED_SSRF',
        latencyMs: Date.now() - startTime
      };
    }

    if (gatewayRes.ok) {
      const data = await gatewayRes.json();
      return {
        ok: data.ok ?? true,
        version: data.version || 'v0.5.x+ (Zero-Trust Native)',
        models: data.models || [],
        pinning: data.pinning,
        zeroTrustStatus: 'GATEWAY_PINNED',
        latencyMs: data.latencyMs || (Date.now() - startTime),
        error: data.error
      };
    }
  } catch (gatewayErr: any) {
    // Gateway endpoint unreachable (e.g., pure frontend mode), fallback to direct mode with client-side Zero-Trust check
  }

  // Pre-flight Client-side Zero-Trust SSRF Validation
  try {
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(host);
    } catch {
      return {
        ok: false,
        models: [],
        error: "URL Ollama invalide",
        latencyMs: Date.now() - startTime
      };
    }

    const hostCheck = validateIpAddress(parsedUrl.hostname, parsedUrl.hostname, {
      allowLocalOllama: true,
      allowedLanHosts: ['127.0.0.1', 'localhost', '::1']
    });

    if (!hostCheck.allowed) {
      return {
        ok: false,
        models: [],
        error: `[ZERO-TRUST SSRF BLOCKED] ${hostCheck.reason || 'Accès interdit'}`,
        zeroTrustStatus: 'BLOCKED_SSRF',
        latencyMs: Date.now() - startTime
      };
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const res = await fetch(`${host}/api/tags`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      return {
        ok: false,
        models: [],
        error: `Ollama HTTP ${res.status}: ${res.statusText}`,
        zeroTrustStatus: 'CLIENT_VALIDATED',
        latencyMs: Date.now() - startTime
      };
    }

    const data = await res.json();
    const models: OllamaModel[] = data.models || [];

    // Also get version if possible
    let version: string | undefined;
    try {
      const vRes = await fetch(`${host}/api/version`);
      if (vRes.ok) {
        const vData = await vRes.json();
        version = vData.version;
      }
    } catch {}

    return {
      ok: true,
      version: version || 'v0.5.x+ (Client Direct)',
      models,
      zeroTrustStatus: 'CLIENT_VALIDATED',
      latencyMs: Date.now() - startTime
    };
  } catch (err: any) {
    return {
      ok: false,
      models: [],
      error: err.name === 'AbortError' 
        ? "Délai de connexion dépassé (Timeout >4s)" 
        : (err.message || "Impossible de joindre le serveur Ollama (Vérifiez OLLAMA_ORIGINS='*')"),
      latencyMs: Date.now() - startTime
    };
  }
}

/**
 * Stream chat completion from Ollama endpoint (/api/chat) with Zero-Trust Gateway enforcement
 */
export async function streamOllamaChat(params: {
  host?: string;
  model: string;
  messages: Array<{ role: string; content: string }>;
  systemPrompt?: string;
  temperature?: number;
  numCtx?: number;
  onChunk: (chunk: string, fullContent: string) => void;
  signal?: AbortSignal;
}): Promise<{
  fullContent: string;
  evalCount?: number;
  evalDuration?: number;
  promptEvalCount?: number;
  totalDuration?: number;
  pinnedIp?: string;
}> {
  const host = (params.host || getStoredOllamaConfig().host).replace(/\/+$/, '');
  const messagesToSend = [...params.messages];

  if (params.systemPrompt && !messagesToSend.some(m => m.role === 'system')) {
    messagesToSend.unshift({ role: 'system', content: params.systemPrompt });
  }

  const payload = {
    host,
    model: params.model,
    messages: messagesToSend,
    stream: true,
    temperature: params.temperature ?? 0.7,
    numCtx: params.numCtx ?? 4096,
    systemPrompt: params.systemPrompt
  };

  let response: Response | null = null;
  let isViaGateway = false;

  // Try Zero-Trust Gateway first
  try {
    response = await fetch('/api/gateway/ollama/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/x-ndjson, application/json'
      },
      body: JSON.stringify(payload),
      signal: params.signal
    });
    if (response.status === 403) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.error || '[ZERO-TRUST SSRF BLOCKED] Requête bloquée par la passerelle de sécurité');
    }
    if (response.ok) {
      isViaGateway = true;
    }
  } catch (err: any) {
    if (err.message.includes('ZERO-TRUST SSRF BLOCKED')) {
      throw err;
    }
    // Fallback to direct call
    response = null;
  }

  // Fallback to direct client-side fetch if gateway endpoint is not active
  if (!response || !response.ok) {
    // Client-side SSRF validation check
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(host);
    } catch {
      throw new Error("URL Ollama invalide");
    }

    const hostCheck = validateIpAddress(parsedUrl.hostname, parsedUrl.hostname, {
      allowLocalOllama: true,
      allowedLanHosts: ['127.0.0.1', 'localhost', '::1']
    });

    if (!hostCheck.allowed) {
      throw new Error(`[ZERO-TRUST SSRF BLOCKED] ${hostCheck.reason || 'Accès interdit'}`);
    }

    const directPayload = {
      model: params.model,
      messages: messagesToSend,
      stream: true,
      options: {
        temperature: params.temperature ?? 0.7,
        num_ctx: params.numCtx ?? 4096
      }
    };

    response = await fetch(`${host}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/x-ndjson, application/json'
      },
      body: JSON.stringify(directPayload),
      signal: params.signal
    });
  }

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(`Ollama Error (${response.status}): ${errorText || response.statusText}`);
  }

  if (!response.body) {
    throw new Error("No response body from Ollama server.");
  }

  const pinnedIpHeader = response.headers.get('X-Zero-Trust-Pinned-IP') || undefined;

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let fullContent = '';
  let finalStats: any = {};
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const parsed = JSON.parse(line);
        if (parsed.error) {
          throw new Error(parsed.error);
        }
        if (parsed.message?.content) {
          const chunk = parsed.message.content;
          fullContent += chunk;
          params.onChunk(chunk, fullContent);
        }
        if (parsed.done) {
          finalStats = {
            evalCount: parsed.eval_count,
            evalDuration: parsed.eval_duration,
            promptEvalCount: parsed.prompt_eval_count,
            totalDuration: parsed.total_duration
          };
        }
      } catch (err: any) {
        if (err.message && err.message.includes('ZERO-TRUST')) {
          throw err;
        }
        console.warn("Error parsing Ollama ndjson chunk:", line, err);
      }
    }
  }

  // Flush remaining buffer if any
  if (buffer.trim()) {
    try {
      const parsed = JSON.parse(buffer);
      if (parsed.message?.content) {
        const chunk = parsed.message.content;
        fullContent += chunk;
        params.onChunk(chunk, fullContent);
      }
    } catch {}
  }

  return {
    fullContent,
    pinnedIp: pinnedIpHeader,
    ...finalStats
  };
}
