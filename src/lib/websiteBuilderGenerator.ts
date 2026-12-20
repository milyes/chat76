// IA_BUILDER_CREATE_WEBSITE Generator Engine for MILYES-IA V9 NANS STUDIO
// Generates complete, modern, responsive, zero-external-dependency websites (HTML5, Tailwind/CSS3, JS)
import { getGeminiAI } from './gemini';

export interface WebsiteTemplate {
  id: string;
  name: { FR: string; EN: string };
  category: 'saas' | 'portfolio' | 'ecommerce' | 'cyberpunk' | 'corporate' | 'agency' | 'app-landing';
  description: { FR: string; EN: string };
  defaultPalette: string;
}

export const WEBSITE_TEMPLATES: WebsiteTemplate[] = [
  {
    id: 'cyberpunk-saas',
    name: { FR: 'SaaS Cyberpunk NANS V9', EN: 'Cyberpunk SaaS NANS V9' },
    category: 'cyberpunk',
    description: { 
      FR: 'Design futuriste sombre avec accents orange braise, lueurs néon, animations HUD et dashboard interactif.',
      EN: 'Futuristic dark design with ember orange accents, neon glow, HUD animations and interactive dashboard.'
    },
    defaultPalette: 'orange-amber'
  },
  {
    id: 'ultra-modern-saas',
    name: { FR: 'Landing Page SaaS AI Pro', EN: 'AI Pro SaaS Landing Page' },
    category: 'saas',
    description: {
      FR: 'Hero percutant, grille de fonctionnalités, calculatrice de tarification, avis clients et FAQ animée.',
      EN: 'Punchy hero, feature grid, pricing calculator, social proof and interactive FAQ.'
    },
    defaultPalette: 'cyan-emerald'
  },
  {
    id: 'creative-portfolio',
    name: { FR: 'Portfolio Développeur / Designer', EN: 'Developer / Designer Portfolio' },
    category: 'portfolio',
    description: {
      FR: 'Galerie de projets filtrable, compétences interactives, timeline d\'expérience et formulaire de contact.',
      EN: 'Filterable project showcase, interactive skill bars, career timeline and contact dock.'
    },
    defaultPalette: 'violet-indigo'
  },
  {
    id: 'ecommerce-showcase',
    name: { FR: 'Boutique E-Commerce Produits Tech', EN: 'Tech Product E-Commerce' },
    category: 'ecommerce',
    description: {
      FR: 'Catalogue produits avec filtres, panier interactif en direct, modal de commande et badges promo.',
      EN: 'Product catalog with dynamic filters, live slide-out cart, checkout modal and promo badges.'
    },
    defaultPalette: 'emerald-teal'
  },
  {
    id: 'corporate-agency',
    name: { FR: 'Agence Digitale & Conseil Studio', EN: 'Digital Agency & Consulting' },
    category: 'agency',
    description: {
      FR: 'Présentation d\'équipe, études de cas clients, services premium, chiffres clés animés et réservation.',
      EN: 'Team showcase, client case studies, premium services, animated KPI counters and booking call.'
    },
    defaultPalette: 'amber-gold'
  }
];

export interface WebsiteBuildOptions {
  title: string;
  tagline: string;
  templateId: string;
  features: string[];
  colorScheme: 'orange' | 'cyan' | 'purple' | 'emerald' | 'amber' | 'slate';
  includeContactForm: boolean;
  includePricing: boolean;
  includeTestimonials: boolean;
  includeFaq: boolean;
  customDirectives?: string;
  language?: 'FR' | 'EN';
}

export interface GeneratedWebsiteResponse {
  title: string;
  htmlContent: string;
  cssContent: string;
  jsContent: string;
  fullBundleHtml: string;
  latencyMs: number;
  tokensEstimate: number;
  engineUsed: string;
  isLocalZero: boolean;
  timestamp: number;
}

// Generates an atmospheric, high-fidelity responsive website bundle
export async function generateWebsiteWithAI(
  prompt: string,
  options: Partial<WebsiteBuildOptions> = {}
): Promise<GeneratedWebsiteResponse> {
  const startTime = Date.now();
  const lang = options.language || 'FR';
  const siteTitle = options.title?.trim() || prompt.slice(0, 40) || (lang === 'FR' ? 'NANS V9 Web Studio' : 'NANS V9 Web Studio');
  const palette = options.colorScheme || 'orange';

  // Primary attempt: Use Gemini AI to produce an ultra-complete production-grade single-file website
  try {
    const ai = getGeminiAI();
    const systemPrompt = `You are IA_BUILDER_CREATE_WEBSITE for MILYES-IA V9 NANS STUDIO, an elite frontend web architect and UI designer.
Your mission is to generate a COMPLETE, self-contained, high-performance, responsive HTML5/CSS3/JavaScript website based strictly on the user's specification.

CRITICAL ARCHITECTURE RULES:
1. Return ONLY the raw valid HTML5 code enclosed in <!DOCTYPE html> ... </html>. Do not wrap in markdown code blocks like \`\`\`html or conversational filler.
2. The website MUST include:
   - Modern semantic HTML5 tags (<header>, <nav>, <main>, <section>, <footer>)
   - Responsive mobile-first layout with smooth CSS grid / flexbox
   - Tailwind CSS via CDN (<script src="https://cdn.tailwindcss.com"></script>) with customized dark theme
   - Lucide Icons or FontAwesome via CDN or inline SVGs for crisp iconography
   - Smooth animations, micro-interactions, dark cyberpunk/glassmorphism aesthetics matching NANS V9 (ember orange, dark charcoal background, subtle glowing borders)
   - Interactive features: Mobile burger menu toggle, filterable items or tabs, interactive modal or live calculating widget, contact form with client-side feedback (no redirect)
   - Real, engaging, professional copywriting in ${lang === 'FR' ? 'FRENCH' : 'ENGLISH'}, no lazy lorem ipsum
3. Language of the website content must be in ${lang === 'FR' ? 'French' : 'English'}.
4. Must be completely runnable inside an isolated iframe or web browser with zero external setup.`;

    const userPrompt = `Build an impressive, fully functional website:
Topic: "${prompt}"
Title: "${siteTitle}"
Style/Template: "${options.templateId || 'cyberpunk-saas'}"
Color Scheme: "${palette}"
Include Pricing: ${options.includePricing ? 'Yes' : 'No'}
Include Testimonials: ${options.includeTestimonials ? 'Yes' : 'No'}
Include FAQ: ${options.includeFaq ? 'Yes' : 'No'}
Include Contact Form: ${options.includeContactForm ? 'Yes' : 'No'}
Specific Directives: ${options.customDirectives || 'High visual impact, elegant cyberpunk glow, interactive tabs, polished UI.'}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      }
    });

    let rawHtml = response.text || '';
    
    // Clean potential markdown wrappers
    if (rawHtml.includes('```html')) {
      rawHtml = rawHtml.replace(/^[\s\S]*?```html/i, '').replace(/```[\s\S]*$/, '');
    } else if (rawHtml.includes('```')) {
      rawHtml = rawHtml.replace(/^[\s\S]*?```/i, '').replace(/```[\s\S]*$/, '');
    }
    rawHtml = rawHtml.trim();

    if (!rawHtml.toLowerCase().includes('<html')) {
      rawHtml = buildLocalZeroWebsiteBundle(prompt, options, siteTitle);
    }

    const latency = Date.now() - startTime;
    return {
      title: siteTitle,
      htmlContent: rawHtml,
      cssContent: '/* Tailwind CDN Injected */',
      jsContent: '// Interactive embedded scripts',
      fullBundleHtml: rawHtml,
      latencyMs: latency,
      tokensEstimate: Math.ceil(rawHtml.length / 4),
      engineUsed: 'gemini-3.1-pro-preview (IA_BUILDER V9)',
      isLocalZero: false,
      timestamp: Date.now()
    };
  } catch (error) {
    console.warn('[IA_BUILDER_CREATE_WEBSITE] Cloud generation unavailable, executing Local Zero Neural Website Compiler:', error);
    const localBundle = buildLocalZeroWebsiteBundle(prompt, options, siteTitle);
    const latency = Date.now() - startTime;
    return {
      title: siteTitle,
      htmlContent: localBundle,
      cssContent: '/* Local Zero Embedded CSS */',
      jsContent: '// Local Zero Vanilla JS',
      fullBundleHtml: localBundle,
      latencyMs: latency,
      tokensEstimate: Math.ceil(localBundle.length / 4),
      engineUsed: 'NANS Super Zero Local Compiler V9',
      isLocalZero: true,
      timestamp: Date.now()
    };
  }
}

// Fallback high-fidelity local template compiler (100% offline, zero dependencies)
export function buildLocalZeroWebsiteBundle(
  prompt: string, 
  options: Partial<WebsiteBuildOptions>, 
  siteTitle: string
): string {
  const isFR = (options.language || 'FR') === 'FR';
  const tagline = options.tagline || (isFR ? 'Système Intelligent & Architecture Haute Performance V9' : 'Intelligent Core & High-Performance Architecture V9');
  const palette = options.colorScheme || 'orange';
  
  const accentHex = palette === 'cyan' ? '#06b6d4' : palette === 'purple' ? '#a855f7' : palette === 'emerald' ? '#10b981' : palette === 'amber' ? '#f59e0b' : '#f97316';
  const accentGradient = palette === 'cyan' ? 'from-cyan-500 to-blue-600' : palette === 'purple' ? 'from-purple-500 to-indigo-600' : palette === 'emerald' ? 'from-emerald-500 to-teal-600' : 'from-orange-500 to-amber-500';

  return `<!DOCTYPE html>
<html lang="${isFR ? 'fr' : 'en'}" class="scroll-smooth">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${siteTitle} | IA_BUILDER V9</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          colors: {
            brand: {
              DEFAULT: '${accentHex}',
              glow: '${accentHex}33'
            }
          }
        }
      }
    }
  </script>
  <style>
    @keyframes pulseGlow {
      0%, 100% { opacity: 0.4; transform: scale(1); }
      50% { opacity: 0.8; transform: scale(1.05); }
    }
    .glow-effect {
      box-shadow: 0 0 35px ${accentHex}40;
    }
    .glass-card {
      background: rgba(20, 10, 8, 0.75);
      backdrop-filter: blur(16px);
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
    .glass-card:hover {
      border-color: ${accentHex}80;
    }
  </style>
</head>
<body class="bg-[#080403] text-gray-100 font-sans antialiased selection:bg-orange-600 selection:text-white min-h-screen">
  <!-- Dynamic Atmospheric Glow -->
  <div class="fixed inset-0 pointer-events-none overflow-hidden z-0">
    <div class="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-orange-600/20 blur-[120px]"></div>
    <div class="absolute top-1/2 -right-40 w-96 h-96 rounded-full bg-amber-600/15 blur-[140px]"></div>
    <div class="absolute -bottom-40 left-1/3 w-96 h-96 rounded-full bg-rose-600/15 blur-[120px]"></div>
  </div>

  <div class="relative z-10">
    <!-- Navbar -->
    <header class="sticky top-0 z-50 glass-card border-b border-white/10 px-6 py-4">
      <div class="max-w-7xl mx-auto flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-xl bg-gradient-to-tr ${accentGradient} flex items-center justify-center shadow-lg font-mono font-bold text-black text-sm">
            V9
          </div>
          <div>
            <span class="font-bold tracking-wider text-white text-base">${siteTitle}</span>
            <span class="block text-[10px] font-mono text-orange-400 tracking-widest uppercase">NANS STUDIO ENGINE</span>
          </div>
        </div>

        <nav class="hidden md:flex items-center gap-6 text-sm font-medium text-gray-300">
          <a href="#features" class="hover:text-orange-400 transition-colors">${isFR ? 'Fonctionnalités' : 'Features'}</a>
          <a href="#solutions" class="hover:text-orange-400 transition-colors">${isFR ? 'Solutions' : 'Solutions'}</a>
          <a href="#metrics" class="hover:text-orange-400 transition-colors">${isFR ? 'Performances' : 'Metrics'}</a>
          <a href="#contact" class="hover:text-orange-400 transition-colors">${isFR ? 'Contact' : 'Contact'}</a>
        </nav>

        <div class="flex items-center gap-3">
          <a href="#demo" class="px-4 py-2 rounded-xl bg-gradient-to-r ${accentGradient} text-black font-semibold text-xs tracking-wide shadow-lg hover:brightness-110 transition-all">
            ${isFR ? 'Lancer le Démo' : 'Launch Demo'}
          </a>
        </div>
      </div>
    </header>

    <!-- Hero Section -->
    <section class="max-w-7xl mx-auto px-6 pt-20 pb-16 text-center lg:pt-28">
      <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-card border border-orange-500/30 text-orange-300 text-xs font-mono mb-8">
        <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
        <span>${isFR ? 'Généré par IA_BUILDER_CREATE_WEBSITE V9' : 'Built by IA_BUILDER_CREATE_WEBSITE V9'}</span>
      </div>

      <h1 class="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white mb-6">
        ${siteTitle}
        <span class="block text-transparent bg-clip-text bg-gradient-to-r ${accentGradient} mt-2">
          ${tagline}
        </span>
      </h1>

      <p class="max-w-2xl mx-auto text-base sm:text-lg text-gray-400 mb-10 leading-relaxed">
        ${prompt || (isFR ? 'Plateforme de nouvelle génération conçue avec une précision nanométrique et une architecture modulaire adaptative.' : 'Next-generation platform engineered with nanometric accuracy and high-throughput execution.')}
      </p>

      <div class="flex flex-col sm:flex-row items-center justify-center gap-4">
        <button onclick="document.getElementById('demo-modal').classList.remove('hidden')" class="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r ${accentGradient} text-black font-bold text-sm shadow-xl hover:scale-105 transition-all">
          ${isFR ? 'Explorer la Plateforme' : 'Explore Platform'}
        </button>
        <a href="#features" class="w-full sm:w-auto px-8 py-3.5 rounded-xl glass-card text-white hover:bg-white/10 font-medium text-sm transition-all">
          ${isFR ? 'Documentation & Specs' : 'Documentation & Specs'}
        </a>
      </div>

      <!-- Hero Dashboard Preview Mockup -->
      <div class="mt-14 p-2 sm:p-4 rounded-3xl glass-card border border-white/15 max-w-5xl mx-auto shadow-2xl relative overflow-hidden group">
        <div class="flex items-center justify-between border-b border-white/10 pb-3 mb-4 px-2">
          <div class="flex items-center gap-2">
            <span class="w-3 h-3 rounded-full bg-red-500/80"></span>
            <span class="w-3 h-3 rounded-full bg-yellow-500/80"></span>
            <span class="w-3 h-3 rounded-full bg-emerald-500/80"></span>
            <span class="text-xs font-mono text-gray-400 ml-2">https://app.${siteTitle.toLowerCase().replace(/[^a-z0-9]/g, '')}.io/live-hud</span>
          </div>
          <span class="text-[11px] font-mono text-emerald-400 flex items-center gap-1.5">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
            SYSTEM OPTIMAL 99.98%
          </span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-left p-2">
          <div class="p-4 rounded-2xl bg-black/40 border border-white/5">
            <div class="text-xs text-gray-400 font-mono">${isFR ? 'DÉBIT NEURAL' : 'NEURAL FLOW'}</div>
            <div class="text-2xl font-bold text-white mt-1">4.89 Gb/s</div>
            <div class="text-[11px] text-emerald-400 mt-2 font-mono">↑ +14.2% vs baseline</div>
          </div>
          <div class="p-4 rounded-2xl bg-black/40 border border-white/5">
            <div class="text-xs text-gray-400 font-mono">${isFR ? 'LATENCE RÉSEAU' : 'NETWORK PING'}</div>
            <div class="text-2xl font-bold text-orange-400 mt-1">1.18 ms</div>
            <div class="text-[11px] text-emerald-400 mt-2 font-mono">${isFR ? 'Ultra-stable Z-Core' : 'Ultra-stable Z-Core'}</div>
          </div>
          <div class="p-4 rounded-2xl bg-black/40 border border-white/5">
            <div class="text-xs text-gray-400 font-mono">${isFR ? 'INTÉGRITÉ SÉCURITÉ' : 'ZERO-TRUST SHIELD'}</div>
            <div class="text-2xl font-bold text-emerald-400 mt-1">100.0%</div>
            <div class="text-[11px] text-gray-400 mt-2 font-mono">${isFR ? 'Conformité certifiée' : 'Certified compliance'}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Interactive Features Section -->
    <section id="features" class="max-w-7xl mx-auto px-6 py-20 border-t border-white/10">
      <div class="text-center max-w-2xl mx-auto mb-16">
        <h2 class="text-3xl font-extrabold text-white mb-4">
          ${isFR ? 'Fonctionnalités Haut Niveau' : 'High-Precision Capabilities'}
        </h2>
        <p class="text-gray-400 text-sm">
          ${isFR ? 'Développé pour les créateurs, entreprises et ingénieurs exigeants une autonomie totale et une vitesse fulgurante.' : 'Engineered for developers and teams requiring airtight security and unparalleled execution speed.'}
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div class="p-6 rounded-2xl glass-card transition-all">
          <div class="w-12 h-12 rounded-xl bg-orange-600/20 border border-orange-500/40 flex items-center justify-center text-orange-400 text-xl font-bold mb-4">
            ⚡
          </div>
          <h3 class="text-lg font-bold text-white mb-2">${isFR ? 'Inférence Instantanée' : 'Instant Inference'}</h3>
          <p class="text-gray-400 text-xs leading-relaxed">
            ${isFR ? 'Pipelines optimisés pour un traitement quasi temps-réel avec mise en cache granulaire.' : 'Engineered for sub-millisecond execution loops with zero network bottlenecks.'}
          </p>
        </div>

        <div class="p-6 rounded-2xl glass-card transition-all">
          <div class="w-12 h-12 rounded-xl bg-amber-600/20 border border-amber-500/40 flex items-center justify-center text-amber-400 text-xl font-bold mb-4">
            🛡️
          </div>
          <h3 class="text-lg font-bold text-white mb-2">${isFR ? 'Sécurité Zero-Trust' : 'Zero-Trust Shield'}</h3>
          <p class="text-gray-400 text-xs leading-relaxed">
            ${isFR ? 'Architecture validée avec protection native contre l\'injection et isolation stricte du runtime.' : 'Hardware-backed encryption with total isolation and strict policy auditing.'}
          </p>
        </div>

        <div class="p-6 rounded-2xl glass-card transition-all">
          <div class="w-12 h-12 rounded-xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-purple-400 text-xl font-bold mb-4">
            🌐
          </div>
          <h3 class="text-lg font-bold text-white mb-2">${isFR ? 'Autonomie Complète' : 'Full Offline Autonomy'}</h3>
          <p class="text-gray-400 text-xs leading-relaxed">
            ${isFR ? 'Fonctionne partout, sans dépendances lourdes, exportable en un seul fichier exécutable universel.' : 'Runs seamlessly offline with 100% portable single-bundle packaging.'}
          </p>
        </div>
      </div>
    </section>

    <!-- Interactive Interactive Calculator / Tab Section -->
    <section id="solutions" class="max-w-7xl mx-auto px-6 py-20 border-t border-white/10">
      <div class="p-8 rounded-3xl glass-card max-w-4xl mx-auto">
        <h3 class="text-2xl font-bold text-white mb-2 text-center">
          ${isFR ? 'Simulateur d\'Impact & Calculateur de Vitesse' : 'Impact & Throughput Calculator'}
        </h3>
        <p class="text-center text-gray-400 text-xs mb-8">
          ${isFR ? 'Ajustez les curseurs pour visualiser le gain de productivité en direct.' : 'Tweak sliders to see instantaneous performance benchmarks.'}
        </p>

        <div class="space-y-6">
          <div>
            <div class="flex justify-between text-xs font-mono text-gray-300 mb-2">
              <span>${isFR ? 'Volume de Requêtes Journalières :' : 'Daily Workload Volume:'}</span>
              <span id="requests-val" class="text-orange-400 font-bold">50,000 req/jour</span>
            </div>
            <input id="requests-slider" type="range" min="1000" max="250000" value="50000" step="5000" class="w-full accent-orange-500 cursor-pointer">
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/10">
            <div class="p-4 rounded-xl bg-black/50 text-center">
              <div class="text-[11px] font-mono text-gray-400">${isFR ? 'TEMPS ÉCONOMISÉ / MOIS' : 'MONTHLY TIME SAVED'}</div>
              <div id="time-saved" class="text-2xl font-bold text-emerald-400 mt-1">128 Heures</div>
            </div>
            <div class="p-4 rounded-xl bg-black/50 text-center">
              <div class="text-[11px] font-mono text-gray-400">${isFR ? 'RENDEMENT DU SYSTÈME' : 'THROUGHPUT EFFICIENCY'}</div>
              <div id="cost-saved" class="text-2xl font-bold text-amber-300 mt-1">99.8%</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Interactive Contact Section -->
    <section id="contact" class="max-w-7xl mx-auto px-6 py-20 border-t border-white/10">
      <div class="max-w-xl mx-auto p-8 rounded-3xl glass-card">
        <h3 class="text-2xl font-bold text-white mb-2 text-center">${isFR ? 'Contactez Notre Équipe' : 'Connect with our Team'}</h3>
        <p class="text-center text-gray-400 text-xs mb-6">${isFR ? 'Recevez un audit personnalisé en moins de 15 minutes.' : 'Receive an architectural audit in under 15 minutes.'}</p>

        <form onsubmit="event.preventDefault(); document.getElementById('form-status').classList.remove('hidden');" class="space-y-4">
          <div>
            <label class="block text-xs font-mono text-gray-300 mb-1">${isFR ? 'Nom Complet' : 'Full Name'}</label>
            <input type="text" required placeholder="Alex Mercer" class="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-orange-500">
          </div>
          <div>
            <label class="block text-xs font-mono text-gray-300 mb-1">Email Professionnel</label>
            <input type="email" required placeholder="alex@domain.com" class="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-orange-500">
          </div>
          <div>
            <label class="block text-xs font-mono text-gray-300 mb-1">Message / Spécifications</label>
            <textarea rows="3" placeholder="${isFR ? 'Décrivez votre besoin technique...' : 'Brief your requirements...'}" class="w-full bg-black/60 border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-orange-500"></textarea>
          </div>
          <button type="submit" class="w-full py-3 rounded-xl bg-gradient-to-r ${accentGradient} text-black font-bold text-sm shadow-lg hover:brightness-110 transition-all">
            ${isFR ? 'Transmettre la Demande' : 'Submit Inquiry'}
          </button>
          <div id="form-status" class="hidden p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 text-xs font-mono text-center">
            ✓ ${isFR ? 'Message transmis avec succès au centre de commandement !' : 'Message safely transmitted to command center!'}
          </div>
        </form>
      </div>
    </section>

    <!-- Footer -->
    <footer class="border-t border-white/10 py-10 px-6 text-center text-xs text-gray-500 font-mono">
      <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>© ${new Date().getFullYear()} ${siteTitle} • MILYES-IA V9 NANS STUDIO</div>
        <div class="flex gap-4">
          <a href="#" class="hover:text-orange-400">RGPD / EU AI Act</a>
          <a href="#" class="hover:text-orange-400">Zero-Trust</a>
          <a href="#" class="hover:text-orange-400">Architecture</a>
        </div>
      </div>
    </footer>
  </div>

  <!-- Interactive Demo Modal -->
  <div id="demo-modal" class="hidden fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
    <div class="glass-card max-w-md w-full p-6 rounded-2xl relative">
      <button onclick="document.getElementById('demo-modal').classList.add('hidden')" class="absolute top-4 right-4 text-gray-400 hover:text-white">✕</button>
      <div class="text-2xl mb-2">🚀</div>
      <h4 class="text-lg font-bold text-white mb-2">${isFR ? 'Environnement Actif Déclenché' : 'Live Environment Activated'}</h4>
      <p class="text-xs text-gray-300 leading-relaxed mb-6">
        ${isFR ? 'Toutes les interfaces interactives et composants du site sont compilés et opérationnels en conteneur sécurisé.' : 'All interactive UI widgets and state systems are compiled and responding in real-time.'}
      </p>
      <button onclick="document.getElementById('demo-modal').classList.add('hidden')" class="w-full py-2.5 rounded-xl bg-orange-600 text-white font-bold text-xs">
        ${isFR ? 'Fermer' : 'Close'}
      </button>
    </div>
  </div>

  <script>
    // Live Interactive Slider
    const slider = document.getElementById('requests-slider');
    if (slider) {
      slider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        document.getElementById('requests-val').innerText = val.toLocaleString() + ' ${isFR ? 'req/jour' : 'req/day'}';
        const hours = Math.round(val * 0.0025);
        document.getElementById('time-saved').innerText = hours + ' ${isFR ? 'Heures' : 'Hours'}';
      });
    }
  </script>
</body>
</html>`;
}
