import React, { useState, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  Copy, Check, Code, Quote, Table, Download,
  WrapText, Info, AlertTriangle, Lightbulb, ShieldAlert, ExternalLink, ChevronDown, ChevronUp
} from 'lucide-react';
import { copyToClipboard } from '../lib/clipboard';
import hljs from 'highlight.js';
import 'highlight.js/styles/github-dark.css';

interface MarkdownRendererProps {
  content: string;
  isStreaming?: boolean;
  role?: 'user' | 'model';
}

function extractText(node: any): string {
  if (node === null || node === undefined) return '';
  if (typeof node === 'string') return node;
  if (typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (React.isValidElement(node)) {
    return extractText((node.props as any)?.children);
  }
  return String(node);
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ 
  content, 
  isStreaming = false,
  role = 'model' 
}) => {
  const isUser = role === 'user';

  return (
    <div className={`markdown-body font-sans text-[13.5px] leading-relaxed relative overflow-hidden space-y-3 ${
      isUser ? 'text-orange-50/95' : 'text-slate-100/95'
    }`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          pre({ children }: any) {
            // Code block handler: ReactMarkdown passes <code className="language-xyz">...</code> as child of <pre>
            if (React.isValidElement(children)) {
              const childProps: any = children.props || {};
              const className = childProps.className || '';
              const match = /language-(\w+)/.exec(className);
              const language = match ? match[1] : '';
              const rawCode = extractText(childProps.children).replace(/\n$/, '');
              return <CodeBlock language={language || 'text'} code={rawCode} role={role} />;
            }
            const rawText = extractText(children).replace(/\n$/, '');
            return <CodeBlock language="text" code={rawText} role={role} />;
          },
          code({ className, children, ...props }: any) {
            // Standalone code handler: only executed for inline code (fenced blocks go through pre)
            return (
              <code
                className={`px-1.5 py-0.5 mx-0.5 rounded-md font-mono text-[12px] inline-block align-baseline font-medium ${
                  isUser
                    ? 'bg-black/40 border border-orange-400/40 text-orange-200'
                    : 'bg-orange-500/15 border border-orange-500/30 text-orange-200'
                }`}
                {...props}
              >
                {children}
              </code>
            );
          },
          p({ children }) {
            return (
              <p className={`mb-3 last:mb-0 leading-relaxed break-words ${
                isUser ? 'text-orange-50/95' : 'text-slate-100/95'
              }`}>
                {children}
              </p>
            );
          },
          h1({ children }) {
            return (
              <h1 className="text-lg sm:text-xl font-mono font-bold text-orange-400 my-4 pb-2 border-b border-orange-500/30 flex items-center gap-2">
                <span className="w-1.5 h-4 rounded-full bg-orange-500 inline-block" />
                <span>{children}</span>
              </h1>
            );
          },
          h2({ children }) {
            return (
              <h2 className="text-base sm:text-lg font-mono font-semibold text-orange-300 my-3.5 pb-1.5 border-b border-white/10 flex items-center gap-2">
                <span className="w-1 h-3 rounded-full bg-amber-400 inline-block" />
                <span>{children}</span>
              </h2>
            );
          },
          h3({ children }) {
            return (
              <h3 className="text-sm sm:text-base font-mono font-semibold text-amber-200 my-2.5 flex items-center gap-1.5">
                <span>{children}</span>
              </h3>
            );
          },
          h4({ children }) {
            return (
              <h4 className="text-xs sm:text-sm font-mono font-bold text-amber-300/90 my-2 uppercase tracking-wide">
                {children}
              </h4>
            );
          },
          ul({ children }) {
            return (
              <ul className={`list-disc list-outside ml-5 space-y-1.5 my-2.5 ${
                isUser ? 'marker:text-orange-300 text-orange-100/90' : 'marker:text-orange-400 text-slate-100/90'
              } [&_ul]:my-1.5 [&_ol]:my-1.5 [&_ul]:list-[circle] [&_ul_ul]:list-[square]`}>
                {children}
              </ul>
            );
          },
          ol({ children, start }) {
            return (
              <ol
                start={start}
                className={`list-decimal list-outside ml-5 space-y-1.5 my-2.5 font-sans ${
                  isUser ? 'marker:text-orange-300 text-orange-100/90' : 'marker:text-orange-400 text-slate-100/90'
                } marker:font-mono marker:font-bold [&_ul]:my-1.5 [&_ol]:my-1.5`}
              >
                {children}
              </ol>
            );
          },
          li({ className, children, ...props }: any) {
            const isTask = className?.includes('task-list-item');
            if (isTask) {
              return (
                <li className="list-none -ml-5 flex items-start gap-2.5 my-1.5 leading-relaxed text-slate-100/95" {...props}>
                  {children}
                </li>
              );
            }
            return (
              <li className="leading-relaxed pl-1 my-0.5 text-slate-100/95" {...props}>
                {children}
              </li>
            );
          },
          blockquote({ children }) {
            return <QuoteBlock role={role}>{children}</QuoteBlock>;
          },
          table({ children }) {
            return <TableContainer role={role}>{children}</TableContainer>;
          },
          thead({ children }) {
            return (
              <thead className="bg-white/5 border-b border-white/15 text-orange-300 font-mono text-[11px] uppercase tracking-wider">
                {children}
              </thead>
            );
          },
          th({ children }) {
            return <th className="px-3.5 py-2.5 font-bold">{children}</th>;
          },
          td({ children }) {
            return <td className="px-3.5 py-2 border-b border-white/5 text-slate-200 text-xs">{children}</td>;
          },
          tr({ children }) {
            return <tr className="hover:bg-white/[0.04] transition-colors odd:bg-white/[0.01]">{children}</tr>;
          },
          a({ href, children }) {
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-orange-400 hover:text-amber-300 underline underline-offset-4 font-medium transition-colors"
              >
                <span>{children}</span>
                <ExternalLink className="w-3 h-3 opacity-60" />
              </a>
            );
          },
          hr() {
            return <hr className="border-white/10 my-4" />;
          },
          strong({ children }) {
            return <strong className="font-bold text-amber-200">{children}</strong>;
          },
          em({ children }) {
            return <em className="italic text-orange-200/90">{children}</em>;
          },
          del({ children }) {
            return <del className="line-through text-white/50">{children}</del>;
          },
          input({ type, checked, ...props }: any) {
            if (type === 'checkbox') {
              return (
                <span className="inline-flex items-center mt-1 flex-shrink-0 select-none mr-1.5">
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center border transition-all ${
                      checked
                        ? 'bg-orange-500 border-orange-400 text-black shadow-[0_0_8px_rgba(249,115,22,0.4)]'
                        : 'bg-black/50 border-white/20 text-transparent'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                </span>
              );
            }
            return <input type={type} {...props} />;
          }
        }}
      >
        {content}
      </ReactMarkdown>

      {/* Atmospheric Streaming Typing Cursor Indicator */}
      {isStreaming && (
        <span className="inline-flex items-center gap-1.5 ml-1 text-orange-400 align-baseline my-1 font-mono select-none">
          <span className="inline-block w-2.5 h-4 bg-gradient-to-t from-orange-600 via-amber-400 to-yellow-300 rounded-[2px] animate-nans-cursor" />
          <span className="text-[9.5px] font-mono text-orange-400/90 font-bold tracking-widest uppercase animate-pulse">
            NANS_CORE_TYPING
          </span>
        </span>
      )}
    </div>
  );
};

const CodeBlock: React.FC<{ language: string; code: string; role?: 'user' | 'model' }> = ({ 
  language, 
  code, 
  role = 'model' 
}) => {
  const [copied, setCopied] = useState(false);
  const [wrapLines, setWrapLines] = useState(false);
  const [showLineNumbers, setShowLineNumbers] = useState(true);
  const [isExpanded, setIsExpanded] = useState(true);

  const lines = useMemo(() => code.split('\n'), [code]);
  const isLongCode = lines.length > 25;

  const highlightedHtml = useMemo(() => {
    if (language && hljs.getLanguage(language)) {
      try {
        return hljs.highlight(code, { language }).value;
      } catch {
        // fallback
      }
    }
    try {
      return hljs.highlightAuto(code).value;
    } catch {
      return code;
    }
  }, [code, language]);

  const handleCopy = async () => {
    const success = await copyToClipboard(code);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    const extensions: Record<string, string> = {
      javascript: 'js',
      js: 'js',
      typescript: 'ts',
      ts: 'ts',
      tsx: 'tsx',
      jsx: 'jsx',
      python: 'py',
      py: 'py',
      bash: 'sh',
      sh: 'sh',
      json: 'json',
      html: 'html',
      css: 'css',
      sql: 'sql',
      markdown: 'md',
      md: 'md',
      yaml: 'yaml',
      yml: 'yml',
      rust: 'rs',
      go: 'go',
      c: 'c',
      cpp: 'cpp',
    };
    const ext = extensions[language.toLowerCase()] || 'txt';
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `snippet_${Date.now()}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`my-3.5 rounded-xl border overflow-hidden shadow-2xl font-mono group transition-all ${
      role === 'user'
        ? 'border-orange-500/30 bg-[#0c0502]/95'
        : 'border-white/10 bg-[#090503]'
    }`}>
      {/* Code Header Bar */}
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-white/10 bg-white/[0.03] text-xs text-white/60 select-none">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 uppercase font-bold tracking-wider text-[10px] text-orange-300 bg-orange-500/10 px-2 py-0.5 rounded border border-orange-500/20">
            <Code className="w-3.5 h-3.5 text-orange-400" />
            {language || 'code'}
          </span>
          <span className="text-[10px] text-white/40 font-mono hidden sm:inline">
            {lines.length} {lines.length === 1 ? 'ligne' : 'lignes'} • {code.length} caractères
          </span>
        </div>

        <div className="flex items-center gap-1">
          {/* Toggle Wrap */}
          <button
            onClick={() => setWrapLines(!wrapLines)}
            className={`p-1 px-1.5 rounded text-[10px] font-mono transition-colors flex items-center gap-1 cursor-pointer ${
              wrapLines ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40' : 'text-white/40 hover:text-white/80'
            }`}
            title={wrapLines ? "Désactiver retour à la ligne" : "Activer retour à la ligne"}
          >
            <WrapText className="w-3 h-3" />
            <span className="hidden md:inline">Wrap</span>
          </button>

          {/* Toggle Line Numbers */}
          <button
            onClick={() => setShowLineNumbers(!showLineNumbers)}
            className={`p-1 px-1.5 rounded text-[10px] font-mono transition-colors flex items-center gap-1 cursor-pointer ${
              showLineNumbers ? 'bg-orange-500/20 text-orange-300 border border-orange-500/40' : 'text-white/40 hover:text-white/80'
            }`}
            title="Afficher/masquer numéros de ligne"
          >
            <span className="text-[10px] font-bold">#</span>
          </button>

          {/* Download Snippet */}
          <button
            onClick={handleDownload}
            className="p-1 px-1.5 rounded text-white/40 hover:text-orange-200 hover:bg-white/5 transition-colors cursor-pointer"
            title="Télécharger l'extrait de code"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          {/* Copy Code */}
          <button
            onClick={handleCopy}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10.5px] font-mono font-medium transition-all cursor-pointer shadow-sm border ml-1 ${
              copied
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                : 'bg-white/5 hover:bg-orange-500/25 text-white/80 hover:text-orange-200 border-white/10 hover:border-orange-500/40'
            }`}
            title="Copier le code"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-400 font-bold text-[10px]">Copié !</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3 text-orange-400 group-hover:scale-110 transition-transform" />
                <span className="text-[10px]">Copier</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code Content */}
      <div className="relative">
        <div className={`overflow-x-auto text-xs leading-relaxed ${isLongCode && !isExpanded ? 'max-h-60 overflow-y-hidden' : 'max-h-[550px] overflow-y-auto'}`}>
          <div className="flex">
            {showLineNumbers && (
              <div className="select-none py-3.5 pl-3 pr-2 text-right text-[11px] font-mono text-white/20 border-r border-white/5 bg-black/20 flex flex-col">
                {lines.map((_, i) => (
                  <span key={i} className="leading-[1.625rem]">{i + 1}</span>
                ))}
              </div>
            )}
            <pre className={`p-3.5 text-xs leading-[1.625rem] hljs !bg-transparent select-text flex-1 ${wrapLines ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'}`}>
              <code dangerouslySetInnerHTML={{ __html: highlightedHtml }} />
            </pre>
          </div>
        </div>

        {/* Collapsible toggle for large code blocks */}
        {isLongCode && (
          <div className={`p-2 border-t border-white/10 bg-black/60 flex items-center justify-center ${!isExpanded ? 'absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/90 to-transparent pt-8' : ''}`}>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="px-3 py-1 rounded-lg bg-white/10 hover:bg-orange-500/20 text-orange-200 text-[10.5px] border border-white/15 flex items-center gap-1.5 cursor-pointer transition-all"
            >
              {isExpanded ? (
                <>
                  <ChevronUp className="w-3 h-3 text-orange-400" />
                  <span>Réduire le bloc ({lines.length} lignes)</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3 h-3 text-orange-400" />
                  <span>Afficher tout le code ({lines.length} lignes)</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const QuoteBlock: React.FC<{ children: React.ReactNode; role?: 'user' | 'model' }> = ({ children, role = 'model' }) => {
  const [copied, setCopied] = useState(false);

  const rawText = useMemo(() => {
    return extractText(children);
  }, [children]);

  // Detect Admonition type if any
  const firstChildStr = String(Array.isArray(children) ? children[0] : (children || ''));
  const isTip = firstChildStr.includes('[!TIP]');
  const isWarning = firstChildStr.includes('[!WARNING]') || firstChildStr.includes('[!CAUTION]');
  const isImportant = firstChildStr.includes('[!IMPORTANT]');
  const isNote = firstChildStr.includes('[!NOTE]');

  let borderColor = role === 'user' ? 'border-orange-400' : 'border-orange-500';
  let bgColor = role === 'user' ? 'bg-orange-950/40' : 'bg-orange-500/10';
  let icon = <Quote className="w-4 h-4 text-orange-400 flex-shrink-0" />;

  if (isTip) {
    borderColor = 'border-emerald-500';
    bgColor = 'bg-emerald-500/10';
    icon = <Lightbulb className="w-4 h-4 text-emerald-400 flex-shrink-0" />;
  } else if (isWarning) {
    borderColor = 'border-amber-500';
    bgColor = 'bg-amber-500/10';
    icon = <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />;
  } else if (isImportant) {
    borderColor = 'border-purple-500';
    bgColor = 'bg-purple-500/10';
    icon = <ShieldAlert className="w-4 h-4 text-purple-400 flex-shrink-0" />;
  } else if (isNote) {
    borderColor = 'border-cyan-500';
    bgColor = 'bg-cyan-500/10';
    icon = <Info className="w-4 h-4 text-cyan-400 flex-shrink-0" />;
  }

  const handleCopy = async () => {
    if (rawText) {
      const success = await copyToClipboard(rawText);
      if (success) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  return (
    <div className="relative group my-3.5">
      <blockquote className={`border-l-4 ${borderColor} ${bgColor} px-4 py-3 rounded-r-xl text-slate-100/95 shadow-sm pr-10 space-y-1`}>
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5">{icon}</div>
          <div className="flex-1 overflow-hidden">{children}</div>
        </div>
      </blockquote>
      <button
        onClick={handleCopy}
        className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/40 hover:bg-orange-500/30 border border-white/10 hover:border-orange-500/40 text-white/50 hover:text-orange-200 opacity-0 group-hover:opacity-100 transition-all text-[10px] flex items-center gap-1 cursor-pointer"
        title="Copier la citation"
      >
        {copied ? (
          <Check className="w-3 h-3 text-emerald-400" />
        ) : (
          <Copy className="w-3 h-3 text-orange-400" />
        )}
      </button>
    </div>
  );
};

const TableContainer: React.FC<{ children: React.ReactNode; role?: 'user' | 'model' }> = ({ children, role = 'model' }) => {
  const [copied, setCopied] = useState(false);
  const tableRef = React.useRef<HTMLDivElement>(null);

  const handleCopyTable = async () => {
    if (tableRef.current) {
      const text = tableRef.current.innerText;
      const success = await copyToClipboard(text);
      if (success) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  return (
    <div className={`my-4 rounded-xl border shadow-xl overflow-hidden group ${
      role === 'user' ? 'border-orange-500/30 bg-[#090402]' : 'border-white/10 bg-[#070302]'
    }`}>
      <div className="px-3 py-1.5 bg-white/[0.03] border-b border-white/10 flex items-center justify-between text-[10px] text-white/50 select-none">
        <span className="font-mono flex items-center gap-1 text-orange-300 font-bold uppercase">
          <Table className="w-3 h-3 text-orange-400" />
          <span>Données Tabulaires</span>
        </span>
        <button
          onClick={handleCopyTable}
          className="px-2 py-0.5 rounded bg-white/5 hover:bg-orange-500/20 text-white/70 hover:text-orange-200 border border-white/10 flex items-center gap-1 font-mono transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-orange-400" />}
          <span>{copied ? 'Copié !' : 'Copier Tableau'}</span>
        </button>
      </div>
      <div ref={tableRef} className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse text-white/90">
          {children}
        </table>
      </div>
    </div>
  );
};
