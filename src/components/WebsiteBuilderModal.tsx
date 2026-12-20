// WebsiteBuilderModal.tsx
// Dedicated modal studio for the module IA_BUILDER_CREATE_WEBSITE in MILYES-IA V9 NANS STUDIO
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, Layout, Sparkles, X, Play, Download, Copy, Check, RefreshCw, 
  Layers, Sliders, ShieldCheck, Cpu, Code, Eye, Laptop, Palette, CheckCircle2,
  ExternalLink, Terminal, FileCode
} from 'lucide-react';
import { 
  WEBSITE_TEMPLATES, 
  WebsiteBuildOptions, 
  GeneratedWebsiteResponse, 
  generateWebsiteWithAI 
} from '../lib/websiteBuilderGenerator';
import { NansWebsiteFrame } from './NansWebsiteFrame';

export interface WebsiteBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPrompt?: string;
  onSendToChat?: (websiteData: GeneratedWebsiteResponse) => void;
  language?: 'FR' | 'EN';
  showToast: (msg: string) => void;
}

export const WebsiteBuilderModal: React.FC<WebsiteBuilderModalProps> = ({
  isOpen,
  onClose,
  initialPrompt = '',
  onSendToChat,
  language = 'FR',
  showToast
}) => {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [siteTitle, setSiteTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('cyberpunk-saas');
  const [colorScheme, setColorScheme] = useState<'orange' | 'cyan' | 'purple' | 'emerald' | 'amber' | 'slate'>('orange');
  const [includePricing, setIncludePricing] = useState(true);
  const [includeTestimonials, setIncludeTestimonials] = useState(true);
  const [includeFaq, setIncludeFaq] = useState(true);
  const [includeContactForm, setIncludeContactForm] = useState(true);
  const [customDirectives, setCustomDirectives] = useState('');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<GeneratedWebsiteResponse | null>(null);

  const handleEnhancePrompt = () => {
    if (!prompt.trim()) {
      showToast(language === 'FR' ? "Entrez d'abord une ébauche de sujet" : "Enter a website topic first");
      return;
    }
    const tpl = WEBSITE_TEMPLATES.find(t => t.id === selectedTemplate);
    const enhanced = `${prompt.trim()} — Plateforme web haute performance avec hero percutant, grille de fonctionnalités interactives, dark glassmorphism NANS V9, KPI temps-réel, design responsive mobile-first ultra moderne et formulaire de contact direct.`;
    setPrompt(enhanced);
    if (!siteTitle) {
      setSiteTitle(prompt.slice(0, 30).trim());
    }
    showToast(language === 'FR' ? "Directives enrichies par Meta-Prompt V9 !" : "Prompt enhanced by Meta-Prompt V9!");
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      showToast(language === 'FR' ? "Veuillez renseigner le thème ou sujet du site web" : "Please enter a website brief");
      return;
    }

    setIsGenerating(true);
    showToast(language === 'FR' ? "Compilation du site web par IA_BUILDER V9..." : "Compiling website with IA_BUILDER V9...");

    try {
      const options: Partial<WebsiteBuildOptions> = {
        title: siteTitle.trim() || prompt.slice(0, 32),
        tagline: tagline.trim(),
        templateId: selectedTemplate,
        colorScheme,
        includeContactForm,
        includePricing,
        includeTestimonials,
        includeFaq,
        customDirectives,
        language
      };

      const result = await generateWebsiteWithAI(prompt, options);
      setGeneratedResult(result);
      showToast(
        language === 'FR' 
          ? `Site web "${result.title}" compilé avec succès (${result.latencyMs}ms) !` 
          : `Website "${result.title}" compiled successfully (${result.latencyMs}ms)!`
      );
    } catch (err: any) {
      showToast(
        language === 'FR'
          ? `Erreur de génération : ${err?.message || 'Erreur inconnue'}`
          : `Generation error: ${err?.message || 'Unknown error'}`
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleInsertInChat = () => {
    if (!generatedResult) return;
    if (onSendToChat) {
      onSendToChat(generatedResult);
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 15 }}
          className="relative w-full max-w-5xl max-h-[92vh] overflow-hidden rounded-3xl glass-panel border border-orange-500/50 bg-[#090403]/98 shadow-[0_0_60px_rgba(249,115,22,0.35)] flex flex-col font-mono"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-orange-500/30 bg-gradient-to-r from-[#1c0c06] via-[#2a1107] to-[#1c0c06] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-orange-600 via-amber-500 to-yellow-400 p-0.5 shadow-lg shadow-orange-950/60">
                <div className="w-full h-full bg-[#0d0604] rounded-[14px] flex items-center justify-center">
                  <Globe className="w-5 h-5 text-orange-400 animate-spin" style={{ animationDuration: '14s' }} />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-base text-white tracking-wide">
                    IA_BUILDER_CREATE_WEBSITE
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/40 font-bold uppercase">
                    V9 NANS STUDIO
                  </span>
                </div>
                <p className="text-[11px] text-white/50">
                  {language === 'FR' 
                    ? 'Générateur Neural de Sites Web Complets, Réactifs et Exécutables' 
                    : 'Neural Generator for Complete, Responsive & Standalone Websites'}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            {/* Quick Template Selector */}
            <div className="space-y-2">
              <label className="text-xs text-orange-300 font-bold flex items-center gap-1.5 uppercase tracking-wider">
                <Layout className="w-4 h-4 text-orange-400" />
                <span>{language === 'FR' ? '1. Choisissez une Architecture & Template' : '1. Choose Template & Architecture'}</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                {WEBSITE_TEMPLATES.map((tmpl) => (
                  <button
                    key={tmpl.id}
                    onClick={() => {
                      setSelectedTemplate(tmpl.id);
                      if (!siteTitle) setSiteTitle(tmpl.name[language]);
                    }}
                    className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between gap-1 shadow-sm ${
                      selectedTemplate === tmpl.id
                        ? 'bg-gradient-to-b from-orange-600/30 to-amber-600/20 border-orange-400 text-white shadow-[0_0_20px_rgba(249,115,22,0.3)] ring-1 ring-orange-400/50'
                        : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/10 text-white/70 hover:text-white'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-orange-200 line-clamp-1">{tmpl.name[language]}</div>
                      <div className="text-[10px] text-white/40 uppercase mt-0.5">{tmpl.category}</div>
                    </div>
                    <p className="text-[10px] text-white/60 line-clamp-2 mt-1 leading-tight">
                      {tmpl.description[language]}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Inputs & Parameters Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Left Column: Directives & Title */}
              <div className="lg:col-span-2 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-white/70 uppercase mb-1 block">
                      {language === 'FR' ? 'Nom du Projet / Marque' : 'Project / Brand Title'}
                    </label>
                    <input
                      type="text"
                      value={siteTitle}
                      onChange={(e) => setSiteTitle(e.target.value)}
                      placeholder={language === 'FR' ? 'Ex: NEURALPULSE V9 SAAS' : 'Ex: NEURALPULSE V9 SAAS'}
                      className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-white/70 uppercase mb-1 block">
                      {language === 'FR' ? 'Slogan ou Accroche (Optionnel)' : 'Tagline / Hook (Optional)'}
                    </label>
                    <input
                      type="text"
                      value={tagline}
                      onChange={(e) => setTagline(e.target.value)}
                      placeholder={language === 'FR' ? 'Ex: L\'accélération intelligente sans compromis' : 'Ex: Intelligent acceleration without compromise'}
                      className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] text-white/70 uppercase block">
                      {language === 'FR' ? 'Description & Directives Spécifiques du Site' : 'Website Specification & Directives'}
                    </label>
                    <button
                      onClick={handleEnhancePrompt}
                      className="text-[10px] text-orange-400 hover:text-orange-300 flex items-center gap-1 font-bold"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>{language === 'FR' ? 'Meta-Prompt V9' : 'Meta-Prompt V9'}</span>
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={
                      language === 'FR'
                        ? "Ex: Une landing page pour une startup IA spécialisée dans la cybersécurité automatisée. Hero avec statistiques en direct, grille de fonctionnalités, calculatrice interactive de ROI, témoignages clients et formulaire de devis..."
                        : "Ex: A landing page for an AI cybersecurity startup. Hero with live stats, feature matrix, interactive ROI calculator, testimonials, and demo booking form..."
                    }
                    className="w-full bg-black/60 border border-white/15 rounded-xl p-3 text-xs text-white placeholder-white/30 focus:outline-none focus:border-orange-500 resize-none font-mono"
                  />
                </div>
              </div>

              {/* Right Column: Style & Module Checkboxes */}
              <div className="space-y-3 p-3.5 rounded-2xl bg-white/[0.02] border border-white/10">
                <div>
                  <label className="text-[11px] text-white/70 uppercase mb-1.5 flex items-center gap-1.5 block">
                    <Palette className="w-3 h-3 text-amber-400" />
                    <span>{language === 'FR' ? 'Palette Chromatique' : 'Color Scheme'}</span>
                  </label>
                  <select
                    value={colorScheme}
                    onChange={(e) => setColorScheme(e.target.value as any)}
                    className="w-full bg-black/70 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs text-orange-200 focus:outline-none focus:border-orange-500"
                  >
                    <option value="orange">{language === 'FR' ? '🔥 Orange Braise & Ambre (NANS)' : '🔥 Ember Orange & Amber (NANS)'}</option>
                    <option value="cyan">{language === 'FR' ? '💎 Cyan Cyber & Bleu Néon' : '💎 Cyber Cyan & Neon Blue'}</option>
                    <option value="purple">{language === 'FR' ? '🔮 Violet Quantum & Indigo' : '🔮 Quantum Violet & Indigo'}</option>
                    <option value="emerald">{language === 'FR' ? '🌿 Émeraude Matrix & Vert' : '🌿 Matrix Emerald & Green'}</option>
                    <option value="amber">{language === 'FR' ? '⚡ Or & Jaune Solaire' : '⚡ Solar Gold & Amber'}</option>
                    <option value="slate">{language === 'FR' ? '🌑 Slate Minimaliste & Titane' : '🌑 Minimalist Slate & Titanium'}</option>
                  </select>
                </div>

                <div className="space-y-2 pt-2 border-t border-white/10 text-xs">
                  <div className="text-[10px] text-white/50 uppercase tracking-wider font-bold">
                    {language === 'FR' ? 'Modules Inclus :' : 'Included Modules:'}
                  </div>
                  
                  <label className="flex items-center gap-2 cursor-pointer text-white/80 hover:text-white">
                    <input
                      type="checkbox"
                      checked={includePricing}
                      onChange={(e) => setIncludePricing(e.target.checked)}
                      className="accent-orange-500 rounded"
                    />
                    <span>{language === 'FR' ? 'Grille de Tarification / Plans' : 'Pricing Matrix / Plans'}</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-white/80 hover:text-white">
                    <input
                      type="checkbox"
                      checked={includeTestimonials}
                      onChange={(e) => setIncludeTestimonials(e.target.checked)}
                      className="accent-orange-500 rounded"
                    />
                    <span>{language === 'FR' ? 'Avis Clients & Preuves Sociales' : 'Customer Reviews & Social Proof'}</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-white/80 hover:text-white">
                    <input
                      type="checkbox"
                      checked={includeFaq}
                      onChange={(e) => setIncludeFaq(e.target.checked)}
                      className="accent-orange-500 rounded"
                    />
                    <span>{language === 'FR' ? 'FAQ Accordéon Interactive' : 'Interactive FAQ Accordion'}</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-white/80 hover:text-white">
                    <input
                      type="checkbox"
                      checked={includeContactForm}
                      onChange={(e) => setIncludeContactForm(e.target.checked)}
                      className="accent-orange-500 rounded"
                    />
                    <span>{language === 'FR' ? 'Formulaire de Contact Direct' : 'Direct Contact Form'}</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Launch Compile Button */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2 text-xs text-white/50">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>
                  {language === 'FR'
                    ? 'Sortie 100% Autonome (HTML5 + Tailwind CDN + Vanilla JS)'
                    : '100% Standalone Output (HTML5 + Tailwind CDN + Vanilla JS)'}
                </span>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating || !prompt.trim()}
                  className={`w-full sm:w-auto px-6 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg ${
                    isGenerating || !prompt.trim()
                      ? 'bg-white/10 text-white/30 cursor-not-allowed'
                      : 'bg-gradient-to-r from-orange-600 via-amber-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white shadow-orange-950/80 hover:scale-[1.02] cursor-pointer'
                  }`}
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-amber-300" />
                      <span>{language === 'FR' ? 'COMPILATION EN COURS...' : 'COMPILING WEBSITE...'}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-300" />
                      <span>{language === 'FR' ? 'GÉNÉRER LE SITE WEB (V9)' : 'GENERATE WEBSITE (V9)'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Generated Website Live Frame Section */}
            {generatedResult && (
              <div className="pt-4 border-t border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{language === 'FR' ? 'Site Web Compilé avec Succès' : 'Website Compiled Successfully'}</span>
                  </div>

                  <button
                    onClick={handleInsertInChat}
                    className="px-4 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    <span>{language === 'FR' ? 'Insérer dans le Chat' : 'Insert into Chat'}</span>
                  </button>
                </div>

                <NansWebsiteFrame
                  title={generatedResult.title}
                  htmlContent={generatedResult.fullBundleHtml}
                  engine={generatedResult.engineUsed}
                  latencyMs={generatedResult.latencyMs}
                  tokensEstimate={generatedResult.tokensEstimate}
                  isLocalZero={generatedResult.isLocalZero}
                  language={language}
                  showToast={showToast}
                />
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
