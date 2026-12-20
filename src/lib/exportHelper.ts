import { Language, Message, NansMode } from './gemini';

export type ExportFormat = 'json' | 'md';
export type ExportScope = 'active' | 'all-sessions';
export type ExportContentMode = 'full' | 'snippets-only' | 'conversation-only';

export interface ExportableSession {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
  mode: NansMode;
  language?: Language;
}

export interface ExtractedCodeSnippet {
  id: string;
  index: number;
  sessionId: string;
  sessionTitle: string;
  messageId: string;
  messageNumber: number;
  role: 'user' | 'model';
  timestamp: number;
  isoTimestamp: string;
  language: string;
  extension: string;
  suggestedFilename: string;
  lineCount: number;
  charCount: number;
  source: 'fenced-block' | 'generated-website';
  code: string;
}

export interface ExportBuildOptions {
  format: ExportFormat;
  scope: ExportScope;
  contentMode: ExportContentMode;
  language: Language;
  activeSessionId: string | null;
  activeSessionTitle: string;
  activeMode: NansMode;
  activeModel: string;
  customSystemPrompt?: string;
  messages: Message[];
  sessions: ExportableSession[];
  includeTimestamps: boolean;
  includeMetadata: boolean;
  includeSystemPayloads: boolean;
  includeGeneratedAssets: boolean;
  prettyPrintJson: boolean;
}

export interface ExportBuildResult {
  content: string;
  filename: string;
  mimeType: string;
  byteSize: number;
  lineCount: number;
  sessionCount: number;
  messageCount: number;
  snippetCount: number;
  languageBreakdown: Record<string, number>;
  snippets: ExtractedCodeSnippet[];
}

const LANGUAGE_EXTENSIONS: Record<string, string> = {
  javascript: 'js',
  js: 'js',
  mjs: 'mjs',
  cjs: 'cjs',
  typescript: 'ts',
  ts: 'ts',
  tsx: 'tsx',
  jsx: 'jsx',
  python: 'py',
  py: 'py',
  bash: 'sh',
  shell: 'sh',
  sh: 'sh',
  zsh: 'sh',
  powershell: 'ps1',
  ps1: 'ps1',
  json: 'json',
  jsonc: 'json',
  html: 'html',
  htm: 'html',
  xml: 'xml',
  svg: 'svg',
  css: 'css',
  scss: 'scss',
  sass: 'sass',
  less: 'less',
  sql: 'sql',
  markdown: 'md',
  md: 'md',
  yaml: 'yaml',
  yml: 'yml',
  toml: 'toml',
  ini: 'ini',
  env: 'env',
  rust: 'rs',
  rs: 'rs',
  go: 'go',
  golang: 'go',
  c: 'c',
  h: 'h',
  cpp: 'cpp',
  cc: 'cpp',
  csharp: 'cs',
  cs: 'cs',
  java: 'java',
  kotlin: 'kt',
  kt: 'kt',
  swift: 'swift',
  php: 'php',
  ruby: 'rb',
  rb: 'rb',
  r: 'r',
  dart: 'dart',
  dockerfile: 'dockerfile',
  docker: 'dockerfile',
  graphql: 'graphql',
  gql: 'graphql',
  vue: 'vue',
  svelte: 'svelte',
  text: 'txt',
  txt: 'txt',
  plaintext: 'txt',
};

export function getExtensionForLanguage(lang: string): string {
  const normalized = (lang || 'text').toLowerCase().trim();
  return LANGUAGE_EXTENSIONS[normalized] || 'txt';
}

function sanitizeFilenameSegment(input: string, fallback: string): string {
  const cleaned = input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned || fallback;
}

function parseFenceInfo(infoString: string): { lang: string; explicitFilename?: string } {
  const trimmed = infoString.trim();
  if (!trimmed) return { lang: 'text' };

  // Match title="foo.ts" or filename=foo.py or file="src/app.tsx"
  const explicitMatch = trimmed.match(/(?:title|filename|file)\s*=\s*["']?([^\s"']+)["']?/i);
  const firstToken = trimmed.split(/\s+/)[0].replace(/[^a-zA-Z0-9_+#.-]/g, '');

  // If the first token itself looks like a filename with an extension (e.g. ```App.tsx)
  const isBareFilename = !explicitMatch && /^[a-zA-Z0-9_.-]+\.[a-zA-Z0-9]{1,8}$/.test(firstToken);
  if (isBareFilename) {
    const ext = firstToken.split('.').pop()?.toLowerCase() || 'txt';
    return { lang: ext, explicitFilename: firstToken.split('/').pop() };
  }

  return {
    lang: firstToken ? firstToken.toLowerCase() : 'text',
    explicitFilename: explicitMatch?.[1]?.split('/').pop(),
  };
}

/**
 * Computes a markdown fence string (at least 3 backticks) that will not collide
 * with any backtick sequence contained inside `code`.
 */
function getSafeMarkdownFence(code: string): string {
  const matches = code.match(/`{3,}/g);
  if (!matches) return '```';
  const maxLen = matches.reduce((acc, m) => Math.max(acc, m.length), 3);
  return '`'.repeat(maxLen + 1);
}

/**
 * Extracts all fenced code blocks (and generated website HTML bundles) from a list of messages.
 */
export function extractCodeSnippetsFromMessages(
  messages: Message[],
  sessionId = 'active-session',
  sessionTitle = 'Active Session',
  startingIndex = 1
): ExtractedCodeSnippet[] {
  const snippets: ExtractedCodeSnippet[] = [];
  let runningIndex = startingIndex;

  messages.forEach((msg, msgIdx) => {
    const messageNumber = msgIdx + 1;
    const content = msg.content || '';
    const ts = msg.timestamp || Date.now();
    const iso = new Date(ts).toISOString();

    // Parse line-by-line so nested/alternate fences (``` and ~~~) and CRLF are handled cleanly
    const lines = content.replace(/\r\n/g, '\n').split('\n');
    let inFence = false;
    let fenceChar = '';
    let fenceLength = 0;
    let currentInfo = '';
    let buffer: string[] = [];

    const flushSnippet = () => {
      const code = buffer.join('\n').replace(/\n$/, '');
      if (code.trim().length === 0) return;

      const { lang, explicitFilename } = parseFenceInfo(currentInfo);
      const ext = getExtensionForLanguage(lang);
      const baseName = explicitFilename
        ? sanitizeFilenameSegment(explicitFilename.replace(/\.[^.]+$/, ''), `snippet-${runningIndex}`)
        : `msg-${messageNumber}-snippet-${runningIndex}`;
      const finalExt = explicitFilename?.includes('.')
        ? sanitizeFilenameSegment(explicitFilename.split('.').pop() || ext, ext)
        : ext;

      snippets.push({
        id: `snip-${sessionId}-${messageNumber}-${runningIndex}`,
        index: runningIndex,
        sessionId,
        sessionTitle,
        messageId: msg.id,
        messageNumber,
        role: msg.role,
        timestamp: ts,
        isoTimestamp: iso,
        language: lang,
        extension: finalExt,
        suggestedFilename: `${baseName}.${finalExt}`,
        lineCount: code.split('\n').length,
        charCount: code.length,
        source: 'fenced-block',
        code,
      });
      runningIndex += 1;
    };

    for (const line of lines) {
      if (!inFence) {
        const openMatch = line.match(/^\s{0,3}(`{3,}|~{3,})(.*)$/);
        if (openMatch) {
          inFence = true;
          fenceChar = openMatch[1][0];
          fenceLength = openMatch[1].length;
          currentInfo = openMatch[2] || '';
          buffer = [];
        }
      } else {
        const closeRegex = new RegExp(`^\\s{0,3}${fenceChar}{${fenceLength},}\\s*$`);
        if (closeRegex.test(line)) {
          flushSnippet();
          inFence = false;
          fenceChar = '';
          fenceLength = 0;
          currentInfo = '';
          buffer = [];
        } else {
          buffer.push(line);
        }
      }
    }

    // Handle unclosed fence gracefully (e.g. interrupted stream)
    if (inFence && buffer.length > 0) {
      flushSnippet();
    }

    // Include generated websites as full HTML code snippets
    if (msg.generatedWebsite?.htmlContent) {
      const html = msg.generatedWebsite.htmlContent;
      const slug = sanitizeFilenameSegment(msg.generatedWebsite.title || 'website', `website-${runningIndex}`);
      snippets.push({
        id: `snip-${sessionId}-${messageNumber}-${runningIndex}-web`,
        index: runningIndex,
        sessionId,
        sessionTitle,
        messageId: msg.id,
        messageNumber,
        role: msg.role,
        timestamp: ts,
        isoTimestamp: iso,
        language: 'html',
        extension: 'html',
        suggestedFilename: `${slug}.html`,
        lineCount: html.split('\n').length,
        charCount: html.length,
        source: 'generated-website',
        code: html,
      });
      runningIndex += 1;
    }
  });

  return snippets;
}

export function resolveExportSessions(options: Pick<
  ExportBuildOptions,
  'scope' | 'activeSessionId' | 'activeSessionTitle' | 'activeMode' | 'language' | 'messages' | 'sessions'
>): ExportableSession[] {
  const activeTitle = options.activeSessionTitle.trim() ||
    (options.messages.find(m => m.role === 'user')?.content?.slice(0, 40) ||
      (options.language === 'FR' ? 'Session Active' : 'Active Session'));

  const currentSession: ExportableSession = {
    id: options.activeSessionId || 'active-session',
    title: activeTitle,
    messages: options.messages,
    updatedAt: Date.now(),
    mode: options.activeMode,
    language: options.language,
  };

  if (options.scope === 'active') {
    return options.messages.length > 0 ? [currentSession] : [];
  }

  // Merge saved sessions with the live active session (if active session has messages)
  const merged = new Map<string, ExportableSession>();
  for (const s of options.sessions) {
    merged.set(s.id, s);
  }
  if (options.messages.length > 0) {
    merged.set(currentSession.id, currentSession);
  }

  return Array.from(merged.values()).sort((a, b) => b.updatedAt - a.updatedAt);
}

function buildLanguageBreakdown(snippets: ExtractedCodeSnippet[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const s of snippets) {
    counts[s.language] = (counts[s.language] || 0) + 1;
  }
  return Object.fromEntries(
    Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  );
}

function formatTimestamp(ts: number, lang: Language): string {
  return new Date(ts).toLocaleString(lang === 'FR' ? 'fr-FR' : 'en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function slugifyAnchor(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function escapeMdCell(value: string): string {
  return value.replace(/\|/g, '\\|').replace(/\n/g, ' ');
}

export function buildFormattedExport(options: ExportBuildOptions): ExportBuildResult {
  const isFR = options.language === 'FR';
  const targetSessions = resolveExportSessions(options);
  const now = new Date();
  const exportIso = now.toISOString();
  const exportReadable = formatTimestamp(now.getTime(), options.language);

  // Extract snippets across all selected sessions
  const allSnippets: ExtractedCodeSnippet[] = [];
  const snippetsBySessionId = new Map<string, ExtractedCodeSnippet[]>();
  const snippetIdsByMessageKey = new Map<string, string[]>();
  let totalMessages = 0;
  let totalTokens = 0;
  let userMessagesCount = 0;
  let modelMessagesCount = 0;
  let nextSnippetIndex = 1;

  for (const session of targetSessions) {
    const extracted = extractCodeSnippetsFromMessages(
      session.messages,
      session.id,
      session.title,
      nextSnippetIndex
    );
    nextSnippetIndex += extracted.length;
    snippetsBySessionId.set(session.id, extracted);
    allSnippets.push(...extracted);

    for (const snip of extracted) {
      const key = `${session.id}::${snip.messageId}`;
      const list = snippetIdsByMessageKey.get(key) || [];
      list.push(snip.id);
      snippetIdsByMessageKey.set(key, list);
    }

    for (const msg of session.messages) {
      totalMessages += 1;
      totalTokens += msg.tokensEstimate || Math.ceil((msg.content?.length || 0) / 4);
      if (msg.role === 'user') userMessagesCount += 1;
      else modelMessagesCount += 1;
    }
  }

  const languageBreakdown = buildLanguageBreakdown(allSnippets);
  const includeSnippets = options.contentMode === 'full' || options.contentMode === 'snippets-only';
  const includeConversation = options.contentMode === 'full' || options.contentMode === 'conversation-only';

  const scopeSuffix = options.scope === 'all-sessions' ? 'all-sessions' : 'session';
  const contentSuffix = options.contentMode === 'snippets-only'
    ? 'code-snippets'
    : options.contentMode === 'conversation-only'
      ? 'conversation'
      : 'full-export';
  const dateTag = exportIso.slice(0, 10);
  const baseSlug = options.scope === 'active'
    ? sanitizeFilenameSegment(targetSessions[0]?.title || 'chat', 'chat')
    : 'milyes-ia-v9';
  const filename = `${baseSlug}_${contentSuffix}_${scopeSuffix}_${dateTag}.${options.format}`;

  let content = '';
  let mimeType = 'text/plain';

  if (options.format === 'json') {
    mimeType = 'application/json';
    const payload: Record<string, unknown> = {
      schema: 'milyes-ia-v9/export@1.0',
      exportType: options.contentMode,
      scope: options.scope,
    };

    if (options.includeMetadata) {
      payload.metadata = {
        system: 'MILYES-IA V9 NANS CORE',
        exportedAt: exportIso,
        exportedAtLocal: exportReadable,
        language: options.language,
        activeModel: options.activeModel,
        activeMode: options.activeMode,
        customSystemPrompt: options.customSystemPrompt || undefined,
        license: 'NETSECUREPRO SECURITY & LEGAL DIVISION (NSP-LAW-AI-2026-9942-CERT)',
      };
    }

    payload.summary = {
      sessionCount: targetSessions.length,
      messageCount: totalMessages,
      userMessages: userMessagesCount,
      assistantMessages: modelMessagesCount,
      codeSnippetCount: allSnippets.length,
      estimatedTokens: totalTokens,
      codeLanguages: languageBreakdown,
    };

    if (includeSnippets) {
      payload.codeSnippets = allSnippets.map((s) => ({
        id: s.id,
        index: s.index,
        suggestedFilename: s.suggestedFilename,
        language: s.language,
        extension: s.extension,
        source: s.source,
        lineCount: s.lineCount,
        charCount: s.charCount,
        sessionId: s.sessionId,
        sessionTitle: s.sessionTitle,
        messageId: s.messageId,
        messageNumber: s.messageNumber,
        role: s.role,
        ...(options.includeTimestamps ? { timestamp: s.timestamp, isoTimestamp: s.isoTimestamp } : {}),
        code: s.code,
      }));
    }

    if (includeConversation) {
      payload.sessions = targetSessions.map((session) => ({
        id: session.id,
        title: session.title,
        mode: session.mode,
        language: session.language || options.language,
        ...(options.includeTimestamps
          ? { updatedAt: session.updatedAt, updatedAtIso: new Date(session.updatedAt).toISOString() }
          : {}),
        messageCount: session.messages.length,
        snippetCount: (snippetsBySessionId.get(session.id) || []).length,
        messages: session.messages.map((m, idx) => {
          const msgKey = `${session.id}::${m.id}`;
          const linkedSnippets = snippetIdsByMessageKey.get(msgKey) || [];
          const entry: Record<string, unknown> = {
            index: idx + 1,
            id: m.id,
            role: m.role,
            content: m.content,
          };

          if (options.includeTimestamps) {
            entry.timestamp = m.timestamp;
            entry.isoTimestamp = new Date(m.timestamp).toISOString();
          }
          if (options.includeMetadata) {
            entry.tokensEstimate = m.tokensEstimate;
            if (m.latencyMs !== undefined) entry.latencyMs = m.latencyMs;
          }
          if (linkedSnippets.length > 0) {
            entry.codeSnippetIds = linkedSnippets;
          }
          if (m.attachments && m.attachments.length > 0) {
            entry.attachments = m.attachments.map((att) => ({
              name: att.name,
              type: att.type,
            }));
          }
          if (options.includeGeneratedAssets) {
            if (m.generatedImage) {
              entry.generatedImage = {
                prompt: m.generatedImage.prompt,
                style: m.generatedImage.style,
                aspectRatio: m.generatedImage.aspectRatio,
                model: m.generatedImage.model,
                seed: m.generatedImage.seed,
                latencyMs: m.generatedImage.latencyMs,
              };
            }
            if (m.generatedVideo) {
              entry.generatedVideo = {
                prompt: m.generatedVideo.prompt,
                style: m.generatedVideo.style,
                aspectRatio: m.generatedVideo.aspectRatio,
                durationSeconds: m.generatedVideo.durationSeconds,
                fps: m.generatedVideo.fps,
                cameraMotion: m.generatedVideo.cameraMotion,
                model: m.generatedVideo.model,
                seed: m.generatedVideo.seed,
                latencyMs: m.generatedVideo.latencyMs,
              };
            }
            if (m.generatedWebsite) {
              entry.generatedWebsite = {
                title: m.generatedWebsite.title,
                engine: m.generatedWebsite.engine,
                latencyMs: m.generatedWebsite.latencyMs,
                tokensEstimate: m.generatedWebsite.tokensEstimate,
                isLocalZero: m.generatedWebsite.isLocalZero,
                htmlLength: m.generatedWebsite.htmlContent?.length || 0,
              };
            }
          }
          if (options.includeSystemPayloads && m.systemPayload) {
            entry.systemPayload = m.systemPayload;
          }

          return entry;
        }),
      }));
    }

    content = options.prettyPrintJson ? JSON.stringify(payload, null, 2) : JSON.stringify(payload);
  } else {
    // Markdown formatting
    mimeType = 'text/markdown';
    const parts: string[] = [];

    const docTitle = options.contentMode === 'snippets-only'
      ? (isFR ? 'Bibliothèque d\'Extraits de Code — MILYES-IA V9' : 'Code Snippets Library — MILYES-IA V9')
      : options.contentMode === 'conversation-only'
        ? (isFR ? 'Archive de Conversation — MILYES-IA V9' : 'Conversation History — MILYES-IA V9')
        : (isFR ? 'Export Conversation & Extraits de Code — MILYES-IA V9' : 'Conversation & Code Snippets Export — MILYES-IA V9');

    parts.push(`# ${docTitle}`);
    parts.push('');

    if (options.includeMetadata) {
      parts.push(`| ${isFR ? 'Propriété' : 'Property'} | ${isFR ? 'Valeur' : 'Value'} |`);
      parts.push('| --- | --- |');
      parts.push(`| **${isFR ? 'Date d\'export' : 'Exported At'}** | ${exportReadable} (\`${exportIso}\`) |`);
      parts.push(`| **${isFR ? 'Portée' : 'Scope'}** | ${options.scope === 'all-sessions' ? (isFR ? `Toutes les sessions (${targetSessions.length})` : `All saved sessions (${targetSessions.length})`) : escapeMdCell(targetSessions[0]?.title || 'Active Session')} |`);
      parts.push(`| **${isFR ? 'Modèle Actif' : 'Active Model'}** | \`${options.activeModel}\` |`);
      parts.push(`| **${isFR ? 'Mode Opérationnel' : 'Mode'}** | \`${options.activeMode.toUpperCase()}\` |`);
      parts.push(`| **${isFR ? 'Langue' : 'Language'}** | ${options.language} |`);
      parts.push(`| **${isFR ? 'Messages' : 'Messages'}** | ${totalMessages} (${userMessagesCount} ${isFR ? 'utilisateur' : 'user'}, ${modelMessagesCount} ${isFR ? 'assistant' : 'assistant'}) |`);
      parts.push(`| **${isFR ? 'Extraits de Code' : 'Code Snippets'}** | ${allSnippets.length} |`);
      parts.push(`| **${isFR ? 'Tokens Estimés' : 'Estimated Tokens'}** | ~${totalTokens.toLocaleString()} |`);
      parts.push(`| **${isFR ? 'Licence' : 'License'}** | NETSECUREPRO (NSP-LAW-AI-2026-9942-CERT) |`);
      parts.push('');

      if (options.customSystemPrompt?.trim()) {
        parts.push(`> **${isFR ? 'Instruction Système Personnalisée' : 'Custom System Prompt'}:** ${options.customSystemPrompt.trim().replace(/\n/g, '\n> ')}`);
        parts.push('');
      }
    }

    // Table of contents
    if (includeConversation || (includeSnippets && allSnippets.length > 0)) {
      parts.push(`## ${isFR ? 'Sommaire' : 'Contents'}`);
      parts.push('');
      if (includeSnippets && allSnippets.length > 0) {
        parts.push(`- [${isFR ? `Extraits de Code Extraits (${allSnippets.length})` : `Extracted Code Snippets (${allSnippets.length})`}](#${slugifyAnchor(isFR ? 'Extraits de Code' : 'Code Snippets')})`);
      }
      if (includeConversation) {
        targetSessions.forEach((s, i) => {
          const heading = options.scope === 'all-sessions'
            ? `${isFR ? 'Session' : 'Session'} ${i + 1}: ${s.title}`
            : (isFR ? 'Historique de la Conversation' : 'Conversation History');
          parts.push(`- [${escapeMdCell(heading)}](#${slugifyAnchor(heading)})`);
        });
      }
      parts.push('');
      parts.push('---');
      parts.push('');
    }

    // Code Snippets Section
    if (includeSnippets) {
      parts.push(`## ${isFR ? 'Extraits de Code' : 'Code Snippets'}`);
      parts.push('');

      if (allSnippets.length === 0) {
        parts.push(`_${isFR ? 'Aucun extrait de code détecté dans la sélection.' : 'No code snippets detected in the selected conversation.'}_`);
        parts.push('');
      } else {
        // Summary table
        parts.push(`| # | ${isFR ? 'Fichier Suggéré' : 'Suggested File'} | ${isFR ? 'Langage' : 'Language'} | ${isFR ? 'Lignes' : 'Lines'} | ${isFR ? 'Source' : 'Source'} |`);
        parts.push('| ---: | --- | --- | ---: | --- |');
        for (const s of allSnippets) {
          const roleLabel = s.role === 'user' ? (isFR ? 'Utilisateur' : 'User') : 'Assistant';
          const sourceLabel = s.source === 'generated-website'
            ? `${isFR ? 'Site Web Généré' : 'Generated Website'} (Msg #${s.messageNumber})`
            : `${roleLabel} (Msg #${s.messageNumber})`;
          parts.push(`| ${s.index} | \`${escapeMdCell(s.suggestedFilename)}\` | \`${s.language}\` | ${s.lineCount} | ${escapeMdCell(sourceLabel)} |`);
        }
        parts.push('');

        // Full code blocks
        for (const s of allSnippets) {
          const roleLabel = s.role === 'user' ? (isFR ? 'Utilisateur' : 'User') : 'MILYES-IA V9';
          const fence = getSafeMarkdownFence(s.code);
          parts.push(`### ${s.index}. \`${s.suggestedFilename}\``);
          parts.push('');
          const metaLine: string[] = [
            `**${isFR ? 'Langage' : 'Language'}:** \`${s.language}\``,
            `**${isFR ? 'Lignes' : 'Lines'}:** ${s.lineCount}`,
            `**${isFR ? 'Source' : 'Source'}:** ${roleLabel} (Msg #${s.messageNumber})`,
          ];
          if (options.scope === 'all-sessions') {
            metaLine.push(`**${isFR ? 'Session' : 'Session'}:** ${s.sessionTitle}`);
          }
          if (options.includeTimestamps) {
            metaLine.push(`**${isFR ? 'Horodatage' : 'Timestamp'}:** ${formatTimestamp(s.timestamp, options.language)}`);
          }
          parts.push(metaLine.join(' · '));
          parts.push('');
          parts.push(`${fence}${s.language}`);
          parts.push(s.code);
          parts.push(fence);
          parts.push('');
        }
      }

      if (includeConversation) {
        parts.push('---');
        parts.push('');
      }
    }

    // Conversation History Section
    if (includeConversation) {
      targetSessions.forEach((session, sIdx) => {
        const heading = options.scope === 'all-sessions'
          ? `${isFR ? 'Session' : 'Session'} ${sIdx + 1}: ${session.title}`
          : (isFR ? 'Historique de la Conversation' : 'Conversation History');
        parts.push(`## ${heading}`);
        parts.push('');

        if (options.scope === 'all-sessions' && options.includeMetadata) {
          parts.push(`_${isFR ? 'Mode' : 'Mode'}: \`${session.mode.toUpperCase()}\` · ${isFR ? 'Messages' : 'Messages'}: ${session.messages.length}${options.includeTimestamps ? ` · ${isFR ? 'Mise à jour' : 'Updated'}: ${formatTimestamp(session.updatedAt, options.language)}` : ''}_`);
          parts.push('');
        }

        session.messages.forEach((m, idx) => {
          const sender = m.role === 'user'
            ? (isFR ? 'Utilisateur' : 'User')
            : 'MILYES-IA V9 NANS';
          const badgeParts: string[] = [];
          if (options.includeTimestamps && m.timestamp) {
            badgeParts.push(formatTimestamp(m.timestamp, options.language));
          }
          if (options.includeMetadata && m.tokensEstimate) {
            badgeParts.push(`~${m.tokensEstimate} tok`);
          }
          if (options.includeMetadata && m.latencyMs !== undefined) {
            badgeParts.push(`${m.latencyMs}ms`);
          }

          parts.push(`### ${idx + 1}. ${sender}${badgeParts.length > 0 ? ` — _${badgeParts.join(' · ')}_` : ''}`);
          parts.push('');
          parts.push(m.content || '');
          parts.push('');

          if (m.attachments && m.attachments.length > 0) {
            parts.push(`**${isFR ? 'Pièces jointes' : 'Attachments'}:** ${m.attachments.map((a) => `\`${a.name}\` (${a.type})`).join(', ')}`);
            parts.push('');
          }

          if (options.includeGeneratedAssets) {
            if (m.generatedImage) {
              parts.push(`> **${isFR ? 'Image Générée' : 'Generated Image'}:** ${m.generatedImage.prompt} (\`${m.generatedImage.model || 'imagen'}\`, ${m.generatedImage.aspectRatio || '1:1'}${m.generatedImage.style ? `, ${m.generatedImage.style}` : ''})`);
              parts.push('');
            }
            if (m.generatedVideo) {
              parts.push(`> **${isFR ? 'Vidéo Générée' : 'Generated Video'}:** ${m.generatedVideo.prompt} (\`${m.generatedVideo.model || 'veo'}\`, ${m.generatedVideo.aspectRatio || '16:9'}, ${m.generatedVideo.durationSeconds || 5}s)`);
              parts.push('');
            }
            if (m.generatedWebsite) {
              parts.push(`> **${isFR ? 'Site Web Généré' : 'Generated Website'}:** \`${m.generatedWebsite.title}\` (${m.generatedWebsite.engine || 'IA_BUILDER V9'}, ${m.generatedWebsite.htmlContent.split('\n').length} ${isFR ? 'lignes HTML' : 'HTML lines'})`);
              parts.push('');
            }
          }

          if (options.includeSystemPayloads && m.systemPayload) {
            parts.push('<details>');
            parts.push(`<summary>${isFR ? 'Payload Système Z-Puce (JSON)' : 'Z-Puce System Payload (JSON)'}</summary>`);
            parts.push('');
            parts.push('```json');
            parts.push(JSON.stringify(m.systemPayload, null, 2));
            parts.push('```');
            parts.push('');
            parts.push('</details>');
            parts.push('');
          }

          if (idx < session.messages.length - 1) {
            parts.push('---');
            parts.push('');
          }
        });

        if (sIdx < targetSessions.length - 1) {
          parts.push('---');
          parts.push('');
        }
      });
    }

    content = parts.join('\n').trim() + '\n';
  }

  const byteSize = new TextEncoder().encode(content).length;
  const lineCount = content.split('\n').length;

  return {
    content,
    filename,
    mimeType,
    byteSize,
    lineCount,
    sessionCount: targetSessions.length,
    messageCount: totalMessages,
    snippetCount: allSnippets.length,
    languageBreakdown,
    snippets: allSnippets,
  };
}

export function triggerFileDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
