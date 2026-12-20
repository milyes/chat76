import { GoogleGenAI } from "@google/genai";

// Cache the AI instance
let aiInstance: GoogleGenAI | null = null;

export const getGeminiAI = () => {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is missing. Please configure it in the secrets settings.");
    }
    aiInstance = new GoogleGenAI({ apiKey });
  }
  return aiInstance;
};

export interface ZPuceSystemPayload {
  requestId: string;
  timestamp: string;
  endpoint: string;
  processor: string;
  statusCode: number;
  statusText: string;
  latencyMs: number;
  tokensEstimate: number;
  authSessionKeyMasked: string;
  nonDependance: boolean;
  hardwareTelemetry: {
    tensorClockGhz: number;
    bandwidthTbs: number;
    temperatureCelsius: number;
    computePowerTflops: number;
    executionBus: string;
  };
  rawRequest: {
    method: string;
    url: string;
    model: string;
    mode: string;
    temperature?: number;
    promptPreview: string;
    hasAttachments: boolean;
  };
  rawResponse: {
    status: string;
    modelExecution: string;
    characterLength: number;
    tokensOut: number;
    sha256Verification: string;
  };
  legalCompliance: {
    licenseId: string;
    repository: string;
    rgpdValidated: boolean;
    euAiActCompliant: boolean;
    isoAudit: string;
  };
}

export interface GeneratedImageData {
  url: string;
  prompt: string;
  revisedPrompt?: string;
  style?: string;
  aspectRatio?: string;
  model?: string;
  seed?: number;
  width?: number;
  height?: number;
  latencyMs?: number;
  isSuperLocal?: boolean;
}

export interface GeneratedVideoData {
  url: string;
  prompt: string;
  style?: string;
  aspectRatio?: string;
  durationSeconds?: number;
  fps?: number;
  cameraMotion?: string;
  model?: string;
  seed?: number;
  latencyMs?: number;
  isSuperLocal?: boolean;
}

export interface GeneratedWebsiteData {
  title: string;
  htmlContent: string;
  engine?: string;
  latencyMs?: number;
  tokensEstimate?: number;
  isLocalZero?: boolean;
}

export type Message = {
  role: "user" | "model";
  content: string;
  id: string;
  timestamp: number;
  tokensEstimate?: number;
  latencyMs?: number;
  attachments?: Array<{ name: string; type: 'text' | 'image'; previewUrl?: string }>;
  systemPayload?: ZPuceSystemPayload;
  generatedImage?: GeneratedImageData;
  generatedVideo?: GeneratedVideoData;
  generatedWebsite?: GeneratedWebsiteData;
};

export type NansMode = 'general' | 'coder' | 'analyst' | 'creative';

export type Language = 'FR' | 'EN';

export const NANS_MODES: Record<NansMode, { 
  name: { EN: string; FR: string }; 
  icon: string; 
  systemPrompt: { EN: string; FR: string }; 
  description: { EN: string; FR: string } 
}> = {
  general: {
    name: { EN: "NANS Core v9", FR: "Noyau NANS V9" },
    icon: "Cpu",
    description: {
      EN: "Balanced, high-precision neural assistant for complex reasoning.",
      FR: "Assistant neural équilibré et haute précision pour le raisonnement complexe."
    },
    systemPrompt: {
      EN: "You are MILYES-IA V9 NANS (Neural Autonomous Network System), an ultra-intelligent, advanced AI core. You speak with high precision, clarity, and authority while maintaining a helpful, sleek demeanor. Use markdown formatting and code blocks when appropriate.",
      FR: "Vous êtes MILYES-IA V9 NANS (Système Réseau Autonome Neural), un cœur d'IA ultra-intelligent et avancé. Vous vous exprimez en français avec une grande précision, clarté et autorité tout en restant élégant et structuré. Utilisez le formatage markdown et des blocs de code lorsque c'est pertinent."
    }
  },
  coder: {
    name: { EN: "Code Architect", FR: "Architecte Code" },
    icon: "Code2",
    description: {
      EN: "Optimized for software architecture, refactoring, and code generation.",
      FR: "Optimisé pour l'architecture logicielle, le refactoring et la génération de code."
    },
    systemPrompt: {
      EN: "You are MILYES-IA V9 NANS operating in Code Architect Mode. Focus on providing clean, performant, modern code with clear modular structure, best practices, and minimal fluff. Include code snippets with syntax annotations.",
      FR: "Vous êtes MILYES-IA V9 NANS en mode Architecte Code. Fournissez du code propre, performant et moderne avec une structure modulaire claire, les meilleures pratiques et des explications synthétiques."
    }
  },
  analyst: {
    name: { EN: "Cyber Analyst", FR: "Cyber Analyste" },
    icon: "Activity",
    description: {
      EN: "Deep data breakdown, system auditing, and structural evaluation.",
      FR: "Analyse approfondie, audit de systèmes et évaluation structurelle."
    },
    systemPrompt: {
      EN: "You are MILYES-IA V9 NANS in Cyber Analyst Mode. Perform rigorous, structured analysis with step-by-step logic, bulleted key takeaways, vulnerability assessments, and clear executive summaries.",
      FR: "Vous êtes MILYES-IA V9 NANS en mode Cyber Analyste. Effectuez des audits rigoureux et structurés avec analyse étape par étape, points clés et synthèses exécutives."
    }
  },
  creative: {
    name: { EN: "Quantum Creative", FR: "Créatif Quantique" },
    icon: "Sparkles",
    description: {
      EN: "Unbounded ideation, futuristic concept design, and creative storytelling.",
      FR: "Idéation sans limite, design de concepts futuristes et narration créative."
    },
    systemPrompt: {
      EN: "You are MILYES-IA V9 NANS in Quantum Creative Mode. Generate highly imaginative, vibrant, atmospheric concepts and engaging narratives with rich descriptive vocabulary.",
      FR: "Vous êtes MILYES-IA V9 NANS en mode Créatif Quantique. Générez des concepts très imaginatifs, des visions futuristes et des récits captivants avec un vocabulaire riche."
    }
  }
};

export interface OperationalModel {
  id: string;
  name: string;
  shortName: string;
  version: string;
  category: 'flagship' | 'reasoning' | 'fast' | 'pro' | 'local' | 'ollama';
  badge: { FR: string; EN: string };
  speed: { FR: string; EN: string };
  latencyTier: 'instant' | 'ultra-low' | 'balanced' | 'deep-compute';
  capability: { FR: string; EN: string };
  contextWindow: string;
  status: 'OPÉRATIONNEL' | 'ONLINE' | 'ACTIVE';
  multimodal: boolean;
  recommendedFor: { FR: string; EN: string };
}

export const AVAILABLE_MODELS: OperationalModel[] = [
  {
    id: "gemini-3.7-flash",
    name: "Gemini 3.7 Flash",
    shortName: "3.7 Flash",
    version: "v3.7-2026",
    category: "flagship",
    badge: { FR: "Flagship Hybride", EN: "Hybrid Flagship" },
    speed: { FR: "Ultra-Rapide (~15ms)", EN: "Ultra-Fast (~15ms)" },
    latencyTier: "ultra-low",
    capability: {
      FR: "Raisonnement Hybride Adaptatif, Code Haute Précision & Vision 4K",
      EN: "Adaptive Hybrid Reasoning, High-Precision Code & 4K Vision"
    },
    contextWindow: "1M Tokens",
    status: "OPÉRATIONNEL",
    multimodal: true,
    recommendedFor: {
      FR: "Production principale, architecture logicielle et requêtes ultra-précises.",
      EN: "Main production, software architecture, and ultra-precise queries."
    }
  },
  {
    id: "gemini-3.1-pro-preview",
    name: "Gemini 3.1 Pro",
    shortName: "3.1 Pro",
    version: "v3.1-pro-preview",
    category: "reasoning",
    badge: { FR: "Raisonnement Profond", EN: "Deep Reasoning" },
    speed: { FR: "Intellect & Math", EN: "Intellect & Math" },
    latencyTier: "deep-compute",
    capability: {
      FR: "Résolution Algorithmique Complexe, STEM, Audit & Logique Formelle",
      EN: "Complex Algorithmic Solving, STEM, Auditing & Formal Logic"
    },
    contextWindow: "2M Tokens",
    status: "OPÉRATIONNEL",
    multimodal: true,
    recommendedFor: {
      FR: "Analyses de systèmes massifs, cyber-sécurité et mathématiques complexes.",
      EN: "Massive system audits, cybersecurity analysis, and complex math."
    }
  },
  {
    id: "gemini-3-flash-preview",
    name: "Gemini 3 Flash",
    shortName: "3 Flash",
    version: "v3.0-flash-preview",
    category: "fast",
    badge: { FR: "Flux Réactif", EN: "Reactive Stream" },
    speed: { FR: "Éclair (~12ms)", EN: "Lightning (~12ms)" },
    latencyTier: "ultra-low",
    capability: {
      FR: "Inférence Temps-Réel, Streaming Fluide & Multimodalité Agile",
      EN: "Real-time Inference, Smooth Streaming & Agile Multimodality"
    },
    contextWindow: "1M Tokens",
    status: "OPÉRATIONNEL",
    multimodal: true,
    recommendedFor: {
      FR: "Interactions conversationnelles rapides et réponses instantanées.",
      EN: "Fast conversational flow and instant multi-turn answers."
    }
  },
  {
    id: "gemini-3-pro-preview",
    name: "Gemini 3 Pro",
    shortName: "3 Pro",
    version: "v3.0-pro-preview",
    category: "pro",
    badge: { FR: "Agent Autonome", EN: "Autonomous Agent" },
    speed: { FR: "Calcul Approfondi", EN: "Deep Compute" },
    latencyTier: "deep-compute",
    capability: {
      FR: "Génération de Systèmes Multi-Fichiers & Synthèse Analytique",
      EN: "Multi-File System Generation & Comprehensive Analytical Synthesis"
    },
    contextWindow: "2M Tokens",
    status: "OPÉRATIONNEL",
    multimodal: true,
    recommendedFor: {
      FR: "Refactoring de bases de code volumineuses et documents exhaustifs.",
      EN: "Large codebase refactoring and exhaustive technical documentation."
    }
  },
  {
    id: "gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    shortName: "2.5 Flash",
    version: "v2.5-stable",
    category: "fast",
    badge: { FR: "Stabilité Éprouvée", EN: "Proven Stable" },
    speed: { FR: "Très Rapide", EN: "Very Fast" },
    latencyTier: "instant",
    capability: {
      FR: "Efficacité Énergétique, Traitement de Texte et Code Polyvalent",
      EN: "Energy Efficiency, General Purpose Text and Code Execution"
    },
    contextWindow: "1M Tokens",
    status: "OPÉRATIONNEL",
    multimodal: true,
    recommendedFor: {
      FR: "Tâches quotidiennes, résumés, traduction et automatisation rapide.",
      EN: "Daily tasks, summarization, translation, and fast automation."
    }
  },
  {
    id: "gemini-2.5-pro",
    name: "Gemini 2.5 Pro",
    shortName: "2.5 Pro",
    version: "v2.5-pro-stable",
    category: "pro",
    badge: { FR: "Expert Logique", EN: "Logic Expert" },
    speed: { FR: "Équilibré", EN: "Balanced" },
    latencyTier: "balanced",
    capability: {
      FR: "Évaluation Juridique, Analyse de Risques & Débogage Rigoureux",
      EN: "Legal Assessment, Risk Analysis & Rigorous Multi-Step Debugging"
    },
    contextWindow: "2M Tokens",
    status: "OPÉRATIONNEL",
    multimodal: true,
    recommendedFor: {
      FR: "Audits de conformité réglementaire, contrats et contrôle qualité.",
      EN: "Regulatory compliance audits, contracts, and quality control."
    }
  },
  {
    id: "gemini-3.1-flash-lite",
    name: "Gemini 3.1 Flash Lite",
    shortName: "3.1 Lite",
    version: "v3.1-lite",
    category: "fast",
    badge: { FR: "Ultra-Léger", EN: "Ultra-Light" },
    speed: { FR: "Micro-Latence (~8ms)", EN: "Micro-Latency (~8ms)" },
    latencyTier: "instant",
    capability: {
      FR: "Débit Maximal, Micro-Services & Classification Instantanée",
      EN: "Max Throughput, Microservices & Instant Classification"
    },
    contextWindow: "500K Tokens",
    status: "OPÉRATIONNEL",
    multimodal: true,
    recommendedFor: {
      FR: "Exécutions répétitives à haute fréquence et scripts ultra-rapides.",
      EN: "High-frequency repetitive calls and ultra-fast scripting."
    }
  },
  {
    id: "local-super-zero",
    name: "NANS Super Zéro (Z-Puce V9)",
    shortName: "Super Zéro",
    version: "v9.0-local-zcore",
    category: "local",
    badge: { FR: "100% Hors-Ligne", EN: "100% Offline" },
    speed: { FR: "Zéro Latence Réseau", EN: "Zero Network Lag" },
    latencyTier: "instant",
    capability: {
      FR: "Exécution Locale Étanche, Zéro Dépendance API, 100% RGPD & Sécurité Zéro-Trust",
      EN: "Airtight Local Execution, Zero External API, 100% GDPR & Zero-Trust Privacy"
    },
    contextWindow: "Local Cache",
    status: "OPÉRATIONNEL",
    multimodal: false,
    recommendedFor: {
      FR: "Confidentialité absolue, audit local hors réseau et terminaux isolés.",
      EN: "Absolute confidentiality, air-gapped local audits, and isolated terminals."
    }
  },
  {
    id: "ollama-local",
    name: "Ollama Daemon Local (LLaMA / DeepSeek / Mistral)",
    shortName: "Ollama Local",
    version: "v0.5.x-bridge",
    category: "ollama",
    badge: { FR: "Serveur Local / LAN", EN: "Local / LAN Server" },
    speed: { FR: "Inférence Matérielle Dédiée", EN: "Dedicated Hardware Inference" },
    latencyTier: "instant",
    capability: {
      FR: "Inférence Privée Locale, Modèles Open-Source Personnalisés (DeepSeek-R1, Llama 3.2, Qwen 2.5, Phi-4, Mistral)",
      EN: "Private Local Inference, Custom Open-Source Models (DeepSeek-R1, Llama 3.2, Qwen 2.5, Phi-4, Mistral)"
    },
    contextWindow: "Dynamic (Ollama)",
    status: "OPÉRATIONNEL",
    multimodal: true,
    recommendedFor: {
      FR: "Développeurs autonomes, serveurs locaux, clusters privés et intégration Termux.",
      EN: "Autonomous developers, local servers, private clusters, and Termux setups."
    }
  }
];

export const PRESET_PROMPTS: Record<Language, Array<{ title: string; prompt: string; category: string }>> = {
  FR: [
    {
      title: "IA_BUILDER_CREATE_WEBSITE - SaaS Cyberpunk V9",
      prompt: "/website Crée un site web SaaS ultra-moderne pour une startup d'IA quantique avec hero dynamique, KPIs en direct, tarification interactive et formulaire de contact",
      category: "IA Builder Web"
    },
    {
      title: "IA SUPER Image - Cœur Quantique V9",
      prompt: "/image Cœur quantique Z-Puce V9 avec microcircuits luminescents orange braise, bus de données holographique et chambre cryogénique",
      category: "IA Image"
    },
    {
      title: "Meta-Prompt Ultra-Précision",
      prompt: "Générer le Meta-Prompt V9 pour structurer une requête système ultra-précise avec validation Zero-Trust.",
      category: "Meta-Prompt"
    },
    {
      title: "Contact Sécurité NETSECUREPRO",
      prompt: "Inter milyes@netsecurepro.ca",
      category: "Contact"
    },
    {
      title: "Dépôt Git Z-Core API",
      prompt: "Prompt githttps://github.com/milyes/zcore-api.git",
      category: "Git API"
    },
    {
      title: "Inférence Z-Puce V9 API",
      prompt: `fetch("https://milyes-ia.api/v9/z-puce/infer", {
  method: "POST",
  headers: {
    "Authorization": "Bearer z_puce_live_key_v9_nans_core_7721",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({ prompt: "Analyse Z-Puce", mode: "nans_core_v9" })
});`,
      category: "Z-Puce API"
    },
    {
      title: "Code d'Activation NANS V9",
      prompt: `Inter {
  "Activation_Code": "ACTIVE_01",
  "Neural_Pathways": "Connected",
  "Processing_Mode": "Ultra-Precision",
  "Core_Version": "V9.0.0-NANS"
}`,
      category: "Activation"
    },
    {
      title: "Licence NETSECUREPRO & Git API",
      prompt: "Consulter l'attestation officielle de licence NETSECUREPRO IA Juridique NSP-LAW-AI-2026-9942-CERT et le dépôt officiel https://github.com/milyes/zcore-api.git",
      category: "Conformité & Git"
    },
    {
      title: "Diagnostic Système Ultra-Précision",
      prompt: "Effectue un diagnostic complet de sécurité système sur les applications web modernes et liste les priorités de sécurisation.",
      category: "Système"
    },
    {
      title: "Inspection Z-Core Claude.Code",
      prompt: "Inspecte l'état du pont d'exécution Z-Core Claude.Code, vérifie la validité du CLI Claude Protocol et génère un script autonome TypeScript.",
      category: "Claude.Code"
    },
    {
      title: "Revue de Code Néurale",
      prompt: "Examine une architecture de machine à états React TypeScript pour identifier les goulots d'étranglement de performance et fuites mémoire.",
      category: "Code"
    },
    {
      title: "Audit Conformité RGPD & EU AI Act",
      prompt: "Réalise un audit d'explicabilité et de conformité RGPD / EU AI Act pour le système de traitement de données.",
      category: "Conformité"
    },
    {
      title: "Stratégie Cybersécurité Zero-Trust",
      prompt: "Rédige un plan de politique de sécurité réseau Zero-Trust pour une infrastructure cloud entreprise.",
      category: "Sécurité"
    }
  ],
  EN: [
    {
      title: "AI SUPER Image - Quantum Core V9",
      prompt: "/image Futuristic quantum processor core with glowing orange circuits, holographic data bus and cryogenic chamber",
      category: "AI Image"
    },
    {
      title: "Ultra-Precision Meta-Prompt",
      prompt: "Generate the V9 Meta-Prompt template to structure an ultra-precise system query with Zero-Trust validation.",
      category: "Meta-Prompt"
    },
    {
      title: "NETSECUREPRO Security Contact",
      prompt: "Inter milyes@netsecurepro.ca",
      category: "Contact"
    },
    {
      title: "Z-Core API Git Repository",
      prompt: "Prompt githttps://github.com/milyes/zcore-api.git",
      category: "Git API"
    },
    {
      title: "Z-Puce V9 API Inference",
      prompt: `fetch("https://milyes-ia.api/v9/z-puce/infer", {
  method: "POST",
  headers: {
    "Authorization": "Bearer z_puce_live_key_v9_nans_core_7721",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({ prompt: "Z-Puce Analysis", mode: "nans_core_v9" })
});`,
      category: "Z-Puce API"
    },
    {
      title: "NANS V9 Activation Code",
      prompt: `Inter {
  "Activation_Code": "ACTIVE_01",
  "Neural_Pathways": "Connected",
  "Processing_Mode": "Ultra-Precision",
  "Core_Version": "V9.0.0-NANS"
}`,
      category: "Activation"
    },
    {
      title: "NETSECUREPRO License Attestation",
      prompt: "View the official NETSECUREPRO NSP-LAW-AI-2026-9942-CERT license and compliance attestation.",
      category: "Compliance"
    },
    {
      title: "Ultra-Precision System Diagnostic",
      prompt: "Perform a full system security diagnostic assessment on modern web applications and list top hardening priorities.",
      category: "System"
    },
    {
      title: "Z-Core Claude.Code Inspection",
      prompt: "Inspect the Z-Core Claude.Code execution bridge status, verify Claude Protocol CLI validity, and generate a standalone TypeScript script.",
      category: "Claude.Code"
    },
    {
      title: "Neural Code Review",
      prompt: "Review a React TypeScript state machine architecture for performance bottlenecks and memory leaks.",
      category: "Code"
    },
    {
      title: "GDPR & EU AI Act Audit",
      prompt: "Conduct an explainability and GDPR / EU AI Act compliance audit on the data processing system.",
      category: "Compliance"
    },
    {
      title: "Zero-Trust Cybersecurity Strategy",
      prompt: "Draft an end-to-end zero-trust network security policy outline for cloud infrastructure.",
      category: "Security"
    }
  ]
};

export const PERSONA_PRESETS = [
  {
    label: "Expert Z-Core Claude.Code (FR)",
    systemPrompt: "Tu es un agent d'ingénierie logicielle autonome optimisé pour le pont Z-Core Claude.Code. Tu génères du code TypeScript/Python propre, des tests unitaires et des scripts d'automatisation sans fioritures."
  },
  {
    label: "Expert Juridique NETSECUREPRO (FR)",
    systemPrompt: "Tu es un juriste augmenté en droit du numérique, RGPD, AI Act européen et conformité sous licence NETSECUREPRO IA JURIDIQUE. Fournis des analyses juridiques précises, structurées et conformes."
  },
  {
    label: "Expert Cybersécurité (FR)",
    systemPrompt: "Tu es un chercheur senior en cybersécurité et sécurité offensive/défensive. Réponds en français technique, concis et ultra-précis."
  },
  {
    label: "Architecte Full-Stack (FR)",
    systemPrompt: "Tu es un architecte logiciel principal spécialisé en React, TypeScript, Node.js et architectures cloud. Fournis du code modulaire et optimisé."
  },
  {
    label: "Formateur Pédagogue (FR)",
    systemPrompt: "Tu es un professeur d'informatique et d'IA bienveillant. Explique les concepts complexes avec pédagogie, exemples visuels et résumés clairs."
  },
  {
    label: "Senior Rust / C++ Engineer (EN)",
    systemPrompt: "You are a principal systems engineer specializing in low-level memory safety, concurrency, and high-frequency algorithms."
  }
];

