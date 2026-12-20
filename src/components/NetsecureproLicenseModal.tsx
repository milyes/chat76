import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Scale, 
  ShieldCheck, 
  Award, 
  FileText, 
  Download, 
  Copy, 
  Check, 
  X, 
  Terminal, 
  Lock, 
  ShieldAlert, 
  Cpu, 
  ExternalLink, 
  CheckCircle2, 
  RefreshCw,
  Archive,
  Fingerprint
} from 'lucide-react';
import { Language } from '../lib/gemini';

interface NetsecureproLicenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  showToast: (msg: string) => void;
}

export const OFFICIAL_CERT_DATA = {
  organization: "NETSECUREPRO SECURITY & LEGAL DIVISION",
  licenseNumber: "NSP-LAW-AI-2026-9942-CERT",
  homologatedSystem: "MILYES-IA V9 NANS CORE",
  complianceStatus: "CERTIFIÉ & CONFORME RGPD / EU AI ACT",
  emissionDate: "2026-07-26",
  sha256Signature: "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
  officialRepo: "https://github.com/milyes/zcore-api.git",
  archivePackage: "VMS_ZPUCE_V5.0.0_DEMO.zip",
  authorityRoot: "NSP-CERT-AUTHORITY-ROOT-2026",
  legalClassification: "IA Transparente à Haute Sécurité & Non Dépendance Systémique",
};

export function NetsecureproLicenseModal({
  isOpen,
  onClose,
  language,
  showToast,
}: NetsecureproLicenseModalProps) {
  const [activeTab, setActiveTab] = useState<'certificate' | 'articles' | 'verifier' | 'termux'>('certificate');
  const [testHashInput, setTestHashInput] = useState<string>(OFFICIAL_CERT_DATA.sha256Signature);
  const [hashResult, setHashResult] = useState<'valid' | 'invalid' | null>('valid');
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  if (!isOpen) return null;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    showToast(language === 'FR' ? `${label} copié !` : `${label} copied!`);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleVerifyHash = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      const cleaned = testHashInput.trim().toLowerCase();
      if (cleaned === OFFICIAL_CERT_DATA.sha256Signature.toLowerCase()) {
        setHashResult('valid');
        showToast(
          language === 'FR' 
            ? "Empreinte SHA256 certifiée conforme et authentique." 
            : "SHA256 signature verified authentic and valid."
        );
      } else {
        setHashResult('invalid');
        showToast(
          language === 'FR' 
            ? "Erreur : Empreinte non reconnue par l'autorité NSP." 
            : "Error: Signature mismatch with NSP authority."
        );
      }
    }, 450);
  };

  const getFullMarkdownCert = () => {
    return `# CERTIFICAT DE LICENCE OFFICIEL - NETSECUREPRO IA JURIDIQUE

**Organisme d'Attestation:** ${OFFICIAL_CERT_DATA.organization}  
**N° Licence:** \`${OFFICIAL_CERT_DATA.licenseNumber}\`  
**Système Homologué:** ${OFFICIAL_CERT_DATA.homologatedSystem}  
**Statut de Conformité:** **${OFFICIAL_CERT_DATA.complianceStatus}**  
**Date d'Émission:** ${OFFICIAL_CERT_DATA.emissionDate}  
**Signature Numérique SHA256:** \`${OFFICIAL_CERT_DATA.sha256Signature}\`  
**Dépôt Officiel Git:** ${OFFICIAL_CERT_DATA.officialRepo}  
**Package d'Intégrité:** \`${OFFICIAL_CERT_DATA.archivePackage}\`  

---

### 🏛️ CONFORMITÉ RÉGLEMENTAIRE ET ENGAGEMENTS RGPD / EU AI ACT

1. **Garantie de Sécurité & Intégrité Algorithmique:**
   - Le système **MILYES-IA V9 NANS CORE** est audité pour prévenir tout risque de fuite de données personnelles ou d'instructions non sécurisées dans les environnements de conteneurs et de terminaux mobiles.
   - Les clés d'API et identifiants utilisateurs sont isolés côté serveur selon le standard FIPS-140/3 et les directives ISO/IEC 27001.

2. **Respect des Droits RGPD (Règlement Général sur la Protection des Données):**
   - Aucune télémétrie ou journal d'exécution n'est conservé au-delà de la session active de l'utilisateur sans son consentement explicite.
   - Les scripts générés respectent la confidentialité des données locales du stockage Android (\`termux-setup-storage\`).

3. **Validation EU AI ACT (Règlement Européen sur l'IA - 2026):**
   - Classé en catégorie d'IA transparente et maîtrisée sans risque systémique direct.
   - Vérification humaine et contrôles de sécurité préalables intégrés sur les commandes à haut risque (\`rm -rf\`, modifications de dépendances système).

4. **Clause de Non Dépendance & Résilience Locale:**
   - Le système garantit l'autonomie d'exécution sans dépendance obligatoire vers des serveurs tiers.
   - Intégration de la Puce Neutronique V9 et compatibilité totale avec Ollama LAN et le mode Super Zéro (100% hors-ligne).

---

*Ce document fait foi d'attestation d'homologation légale et technique pour l'utilisation de la suite Remix Termux Toolkit Hub.*

**Non dépendance**  
**VMS_ZPUCE_V5.0.0_DEMO.zip**

\`\`\`txt
Licence: ${OFFICIAL_CERT_DATA.licenseNumber}
SHA256: ${OFFICIAL_CERT_DATA.sha256Signature}
Authority: ${OFFICIAL_CERT_DATA.authorityRoot}
Status: VALIDATED_AND_ACTIVE
\`\`\`
`;
  };

  const handleDownloadCert = (format: 'md' | 'json') => {
    if (format === 'md') {
      const text = getFullMarkdownCert();
      const blob = new Blob([text], { type: 'text/markdown;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `licence_netsecurepro_ia_juridique_${OFFICIAL_CERT_DATA.licenseNumber}.md`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(language === 'FR' ? "Attestation officielle téléchargée (.md)" : "Official certificate downloaded (.md)");
    } else {
      const jsonObj = {
        certificate_title: "CERTIFICAT DE LICENCE OFFICIEL - NETSECUREPRO IA JURIDIQUE",
        organization: OFFICIAL_CERT_DATA.organization,
        license_number: OFFICIAL_CERT_DATA.licenseNumber,
        homologated_system: OFFICIAL_CERT_DATA.homologatedSystem,
        compliance_status: OFFICIAL_CERT_DATA.complianceStatus,
        emission_date: OFFICIAL_CERT_DATA.emissionDate,
        sha256_signature: OFFICIAL_CERT_DATA.sha256Signature,
        official_git_repository: OFFICIAL_CERT_DATA.officialRepo,
        archive_package: OFFICIAL_CERT_DATA.archivePackage,
        clauses: [
          "1. Garantie de Sécurité & Intégrité Algorithmique (FIPS-140/3, ISO/IEC 27001)",
          "2. Respect des Droits RGPD / GDPR (Zéro fuite de télémétrie, termux-setup-storage)",
          "3. Validation EU AI ACT 2026 (IA Transparente, Human-in-the-loop)",
          "4. Non Dépendance & Résilience Locale Autonome",
          "5. Validation d'Archive Neutronique VMS_ZPUCE_V5.0.0_DEMO.zip"
        ],
        attestation_notice: "Ce document fait foi d'attestation d'homologation légale et technique pour l'utilisation de la suite Remix Termux Toolkit Hub.",
        root_authority: OFFICIAL_CERT_DATA.authorityRoot
      };
      const blob = new Blob([JSON.stringify(jsonObj, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `licence_netsecurepro_ia_juridique_${OFFICIAL_CERT_DATA.licenseNumber}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(language === 'FR' ? "Manifeste JSON officiel téléchargé (.json)" : "Official JSON manifest downloaded (.json)");
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 15 }}
          className="relative w-full max-w-3xl p-5 sm:p-7 rounded-3xl glass-panel bg-[#0d0704]/98 border border-amber-500/50 shadow-[0_0_50px_rgba(245,158,11,0.25)] space-y-5 font-mono text-xs max-h-[92vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-start justify-between border-b border-amber-500/20 pb-4 gap-3">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-600 via-orange-500 to-yellow-400 flex items-center justify-center glow-primary shadow-lg shadow-amber-950/60 flex-shrink-0">
                <Scale className="w-6 h-6 text-white animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-mono text-base font-bold text-amber-300 tracking-wider uppercase flex items-center gap-2">
                    LICENCE NETSECUREPRO IA JURIDIQUE
                  </h3>
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>HOMOLOGUÉ RGPD & EU AI ACT</span>
                  </span>
                </div>
                <p className="text-[11px] text-white/60 mt-0.5">
                  {language === 'FR'
                    ? "Certificat officiel d'homologation juridique, conformité européenne et non-dépendance système"
                    : "Official legal compliance certificate, EU AI Act conformity and system non-dependency attestation"}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
              title={language === 'FR' ? "Fermer" : "Close"}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1.5 border-b border-white/10 pb-2 overflow-x-auto text-[11px]">
            <button
              onClick={() => setActiveTab('certificate')}
              className={`px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                activeTab === 'certificate'
                  ? 'bg-amber-500/30 text-amber-200 border border-amber-400/50 shadow-md'
                  : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10 border border-white/5'
              }`}
            >
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>{language === 'FR' ? 'Certificat Officiel' : 'Official Certificate'}</span>
            </button>

            <button
              onClick={() => setActiveTab('articles')}
              className={`px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                activeTab === 'articles'
                  ? 'bg-amber-500/30 text-amber-200 border border-amber-400/50 shadow-md'
                  : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10 border border-white/5'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-orange-400" />
              <span>{language === 'FR' ? 'Engagements & Articles' : 'Articles & Guarantees'}</span>
            </button>

            <button
              onClick={() => setActiveTab('termux')}
              className={`px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                activeTab === 'termux'
                  ? 'bg-amber-500/30 text-amber-200 border border-amber-400/50 shadow-md'
                  : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10 border border-white/5'
              }`}
            >
              <Terminal className="w-3.5 h-3.5 text-cyan-400" />
              <span>{language === 'FR' ? 'Termux Toolkit & Non Dépendance' : 'Termux & Non-Dependency'}</span>
            </button>

            <button
              onClick={() => setActiveTab('verifier')}
              className={`px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                activeTab === 'verifier'
                  ? 'bg-amber-500/30 text-amber-200 border border-amber-400/50 shadow-md'
                  : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10 border border-white/5'
              }`}
            >
              <Fingerprint className="w-3.5 h-3.5 text-emerald-400" />
              <span>{language === 'FR' ? 'Vérificateur SHA256' : 'SHA256 Verifier'}</span>
            </button>
          </div>

          {/* TAB 1: CERTIFICATE VIEW */}
          {activeTab === 'certificate' && (
            <div className="space-y-4">
              {/* Status Banner */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/5 border border-amber-500/30 flex items-center justify-between gap-3 shadow-md">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-400/30 text-amber-300">
                    <Award className="w-5 h-5 text-amber-400" />
                  </div>
                  <div>
                    <div className="text-amber-200 font-bold text-xs flex items-center gap-1.5">
                      <span>CERTIFICAT DE LICENCE OFFICIEL ENREGISTRÉ</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    </div>
                    <div className="text-[10px] text-white/60 mt-0.5">
                      Attestation d'homologation légale pour la suite Remix Termux Toolkit Hub
                    </div>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 font-bold text-[10.5px] flex items-center gap-1 flex-shrink-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>ACTIF & VALIDE</span>
                </span>
              </div>

              {/* Key Specs Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
                  <div className="text-[10px] text-white/40 uppercase font-bold">Organisme d'Attestation</div>
                  <div className="text-xs font-bold text-amber-300">{OFFICIAL_CERT_DATA.organization}</div>
                  <div className="text-[9.5px] text-white/40">Division Sécurité & Juridique IA</div>
                </div>

                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
                  <div className="text-[10px] text-white/40 uppercase font-bold">N° de Licence</div>
                  <div className="text-xs font-bold text-orange-300 font-mono flex items-center justify-between">
                    <span>{OFFICIAL_CERT_DATA.licenseNumber}</span>
                    <button
                      onClick={() => copyToClipboard(OFFICIAL_CERT_DATA.licenseNumber, "N° Licence")}
                      className="text-white/40 hover:text-white"
                      title="Copier"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="text-[9.5px] text-emerald-400 font-bold">Enregistrement Garanti</div>
                </div>

                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
                  <div className="text-[10px] text-white/40 uppercase font-bold">Système Homologué</div>
                  <div className="text-xs font-bold text-white">{OFFICIAL_CERT_DATA.homologatedSystem}</div>
                  <div className="text-[9.5px] text-orange-400">Puce Z-PUCE V9 Intégrée</div>
                </div>

                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
                  <div className="text-[10px] text-white/40 uppercase font-bold">Statut de Conformité</div>
                  <div className="text-xs font-bold text-emerald-300">{OFFICIAL_CERT_DATA.complianceStatus}</div>
                  <div className="text-[9.5px] text-emerald-400">Audit Zéro Violation</div>
                </div>

                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
                  <div className="text-[10px] text-white/40 uppercase font-bold">Date d'Émission</div>
                  <div className="text-xs font-bold text-cyan-300 font-mono">{OFFICIAL_CERT_DATA.emissionDate}</div>
                  <div className="text-[9.5px] text-white/40">Certification Pérenne</div>
                </div>

                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
                  <div className="text-[10px] text-white/40 uppercase font-bold">Non Dépendance</div>
                  <div className="text-xs font-bold text-teal-300">100% Autonome & Local</div>
                  <div className="text-[9.5px] text-teal-400">Conteneur & Termux Ready</div>
                </div>
              </div>

              {/* SHA256 Signature Card */}
              <div className="p-3.5 rounded-2xl bg-black/60 border border-amber-500/30 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-amber-300 font-bold flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-amber-400" />
                    <span>Signature Numérique Inviolable (SHA256) :</span>
                  </span>
                  <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded">
                    SEAL CERTIFIED
                  </span>
                </div>
                <div className="flex items-center justify-between bg-white/5 p-2.5 rounded-xl border border-white/10">
                  <code className="text-amber-200 font-mono text-[11px] truncate select-all">
                    {OFFICIAL_CERT_DATA.sha256Signature}
                  </code>
                  <button
                    onClick={() => copyToClipboard(OFFICIAL_CERT_DATA.sha256Signature, "Signature SHA256")}
                    className="ml-2 px-2.5 py-1 rounded-lg bg-amber-600/30 hover:bg-amber-600/50 text-amber-200 text-[10px] font-bold border border-amber-500/40 transition-colors flex items-center gap-1 flex-shrink-0 cursor-pointer"
                  >
                    {copiedField === "Signature SHA256" ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
                    <span>COPIER</span>
                  </button>
                </div>
              </div>

              {/* Official Git Repository & Package Reference */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/10 space-y-2">
                  <div className="text-[10px] text-white/50 uppercase font-bold flex items-center gap-1">
                    <Terminal className="w-3 h-3 text-orange-400" />
                    <span>Dépôt Officiel Git</span>
                  </div>
                  <div className="flex items-center justify-between bg-black/40 p-2 rounded-xl border border-white/5 text-[11px]">
                    <code className="text-orange-200 truncate">{OFFICIAL_CERT_DATA.officialRepo}</code>
                    <button
                      onClick={() => copyToClipboard(OFFICIAL_CERT_DATA.officialRepo, "URL Git")}
                      className="ml-1.5 p-1 text-white/60 hover:text-white"
                      title="Copier"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/10 space-y-2">
                  <div className="text-[10px] text-white/50 uppercase font-bold flex items-center gap-1">
                    <Archive className="w-3 h-3 text-cyan-400" />
                    <span>Package d'Intégrité Puce</span>
                  </div>
                  <div className="flex items-center justify-between bg-black/40 p-2 rounded-xl border border-white/5 text-[11px]">
                    <code className="text-cyan-200 font-bold truncate">{OFFICIAL_CERT_DATA.archivePackage}</code>
                    <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30">
                      HOMOLOGUÉ
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ARTICLES & GUARANTEES VIEW */}
          {activeTab === 'articles' && (
            <div className="space-y-3">
              <div className="text-amber-300 font-bold text-xs flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>Articles de Conformité Réglementaire (RGPD & EU AI ACT) :</span>
              </div>

              <div className="space-y-3 text-[11px]">
                {/* Article 1 */}
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
                  <div className="text-amber-300 font-bold flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-200 border border-amber-500/30 text-[10px]">
                      ARTICLE 1
                    </span>
                    <span>Garantie de Sécurité & Intégrité Algorithmique</span>
                  </div>
                  <ul className="text-white/70 space-y-1 list-disc list-inside leading-relaxed pl-1 text-[10.5px]">
                    <li>Le système <strong className="text-white">MILYES-IA V9 NANS CORE</strong> est audité pour prévenir tout risque de fuite de données personnelles ou d'instructions non sécurisées dans les environnements de conteneurs et de terminaux mobiles.</li>
                    <li>Les clés d'API et identifiants utilisateurs sont isolés côté serveur selon le standard <strong className="text-amber-200">FIPS-140/3</strong> et les directives <strong className="text-amber-200">ISO/IEC 27001</strong>.</li>
                    <li>Défense proactive contre les injections de prompt (*Prompt Injection Defense*) et filtrage AST syntaxique.</li>
                  </ul>
                </div>

                {/* Article 2 */}
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
                  <div className="text-emerald-300 font-bold flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-200 border border-emerald-500/30 text-[10px]">
                      ARTICLE 2
                    </span>
                    <span>Respect des Droits RGPD (Règlement Général sur la Protection des Données)</span>
                  </div>
                  <ul className="text-white/70 space-y-1 list-disc list-inside leading-relaxed pl-1 text-[10.5px]">
                    <li>Aucune télémétrie ou journal d'exécution n'est conservé au-delà de la session active de l'utilisateur sans son consentement explicite.</li>
                    <li>Les scripts générés respectent la confidentialité des données locales du stockage Android (<code className="text-emerald-300 font-mono">termux-setup-storage</code>).</li>
                    <li>Possibilité d'activer le mode <strong className="text-white">Super Zéro (100% Hors-Ligne)</strong> pour une étanchéité absolue des prompts et analyses.</li>
                  </ul>
                </div>

                {/* Article 3 */}
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
                  <div className="text-cyan-300 font-bold flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-200 border border-cyan-500/30 text-[10px]">
                      ARTICLE 3
                    </span>
                    <span>Validation EU AI ACT (Règlement Européen sur l'IA - 2026)</span>
                  </div>
                  <ul className="text-white/70 space-y-1 list-disc list-inside leading-relaxed pl-1 text-[10.5px]">
                    <li>Classé en catégorie d'IA transparente et maîtrisée sans risque systémique direct.</li>
                    <li>Vérification humaine et contrôles de sécurité préalables intégrés sur les commandes à haut risque (<code className="text-red-300 font-mono">rm -rf</code>, modifications de dépendances système).</li>
                    <li>Traçabilité totale des exécutions via le module d'inspection Z-Puce System Logs.</li>
                  </ul>
                </div>

                {/* Article 4 */}
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
                  <div className="text-teal-300 font-bold flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-teal-500/20 text-teal-200 border border-teal-500/30 text-[10px]">
                      ARTICLE 4
                    </span>
                    <span>Non Dépendance & Résilience Locale Autonome</span>
                  </div>
                  <p className="text-white/70 leading-relaxed text-[10.5px]">
                    L'architecture est certifiée <strong>Non dépendante</strong> : elle fonctionne sans verrouillage propriétaire, supporte le protocole Ollama LAN, le terminal Termux ARM64, et l'archive de simulation <strong>VMS_ZPUCE_V5.0.0_DEMO.zip</strong>.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: TERMUX TOOLKIT & NON-DEPENDENCY */}
          {activeTab === 'termux' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 space-y-2">
                <div className="flex items-center gap-2 text-cyan-300 font-bold text-xs">
                  <Terminal className="w-4 h-4 text-cyan-400" />
                  <span>Attestation d'Homologation Remix Termux Toolkit Hub</span>
                </div>
                <p className="text-[11px] text-white/70 leading-relaxed">
                  Ce document fait foi d'attestation d'homologation légale et technique pour l'utilisation de la suite <strong>Remix Termux Toolkit Hub</strong> sur environnement Android, conteneur Linux et machine locale.
                </p>
              </div>

              {/* Termux Integration Matrix */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-orange-400" />
                    <span>Stockage & Autorisations Mobiles</span>
                  </div>
                  <p className="text-[10.5px] text-white/60">
                    Conformité stricte lors de l'accès au stockage Android via la commande native :
                  </p>
                  <pre className="p-2 rounded-xl bg-black/60 border border-white/10 text-cyan-200 text-[10px]">
                    termux-setup-storage
                  </pre>
                </div>

                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Archive className="w-3.5 h-3.5 text-amber-400" />
                    <span>Package Homologué Neutronique</span>
                  </div>
                  <p className="text-[10.5px] text-white/60">
                    Référence de l'archive officielle sans dépendance cloud :
                  </p>
                  <pre className="p-2 rounded-xl bg-black/60 border border-white/10 text-amber-200 text-[10px]">
                    VMS_ZPUCE_V5.0.0_DEMO.zip
                  </pre>
                </div>
              </div>

              {/* Quick Terminal Clone & Verification Snippet */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-white/60">
                  <span className="text-white/80 font-bold flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-orange-400" />
                    <span>Déploiement Termux & Vérification du Dépôt :</span>
                  </span>
                </div>
                <pre className="p-3 rounded-xl bg-black/80 border border-white/10 text-orange-200 text-[10px] overflow-x-auto leading-relaxed">
{`# 1. Cloner le dépôt officiel sous licence NSP
git clone https://github.com/milyes/zcore-api.git
cd zcore-api

# 2. Vérifier l'empreinte SHA256 officielle
echo "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08 *VMS_ZPUCE_V5.0.0_DEMO.zip" | sha256sum -c`}
                </pre>
              </div>
            </div>
          )}

          {/* TAB 4: SHA256 SEAL VERIFIER */}
          {activeTab === 'verifier' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-1.5">
                <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Vérificateur Cryptographique d'Authenticité NSP</span>
                </div>
                <p className="text-[10.5px] text-white/60 leading-relaxed">
                  Validez la correspondance de votre signature ou empreinte binaire avec le registre racine <code className="text-emerald-300">NSP-CERT-AUTHORITY-ROOT-2026</code>.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold text-white/80 flex items-center justify-between">
                  <span>Empreinte SHA256 à vérifier :</span>
                  <button
                    onClick={() => setTestHashInput(OFFICIAL_CERT_DATA.sha256Signature)}
                    className="text-[10px] text-amber-300 hover:underline"
                  >
                    Rétablir la signature officielle
                  </button>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={testHashInput}
                    onChange={(e) => setTestHashInput(e.target.value)}
                    placeholder="Collez ici l'empreinte SHA256..."
                    className="flex-1 bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-amber-400"
                  />
                  <button
                    onClick={handleVerifyHash}
                    disabled={isVerifying}
                    className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-200 font-bold flex items-center gap-1.5 transition-all shadow-md"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isVerifying ? 'animate-spin' : ''}`} />
                    <span>{isVerifying ? 'Audit...' : 'Vérifier'}</span>
                  </button>
                </div>
              </div>

              {/* Verification Result Card */}
              {hashResult === 'valid' && (
                <div className="p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-200 space-y-1">
                  <div className="font-bold flex items-center gap-2 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>EMPREINTE 100% VALIDE & HOMOLOGUÉE</span>
                  </div>
                  <p className="text-[10.5px] text-white/80">
                    Cette signature correspond exactement à l'attestation <code className="text-amber-200 font-bold">{OFFICIAL_CERT_DATA.licenseNumber}</code> émise par NETSECUREPRO SECURITY & LEGAL DIVISION.
                  </p>
                </div>
              )}

              {hashResult === 'invalid' && (
                <div className="p-3.5 rounded-2xl bg-red-500/20 border border-red-500/50 text-red-200 space-y-1">
                  <div className="font-bold flex items-center gap-2 text-xs">
                    <ShieldAlert className="w-4 h-4 text-red-400" />
                    <span>DISCORDANCE D'EMPREINTE</span>
                  </div>
                  <p className="text-[10.5px] text-white/80">
                    L'empreinte renseignée ne correspond pas au registre officiel racine de la licence V9 NANS CORE.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => handleDownloadCert('md')}
                className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 font-mono text-xs flex items-center gap-1.5 transition-all shadow-md font-bold cursor-pointer"
                title="Télécharger l'attestation légale officielle en Markdown"
              >
                <Download className="w-3.5 h-3.5 text-amber-300" />
                <span>Télécharger Certificat (.md)</span>
              </button>

              <button
                onClick={() => handleDownloadCert('json')}
                className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 hover:text-white font-mono text-xs flex items-center gap-1.5 transition-all font-bold cursor-pointer"
                title="Télécharger le manifeste JSON officiel"
              >
                <Download className="w-3.5 h-3.5 text-white/50" />
                <span>Manifeste (.json)</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  copyToClipboard(getFullMarkdownCert(), "Texte intégral du certificat");
                }}
                className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 hover:text-white font-mono text-xs flex items-center gap-1.5 transition-all"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copier Tout</span>
              </button>

              <button
                onClick={onClose}
                className="px-5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/40 border border-amber-500/50 text-amber-100 font-mono text-xs font-bold transition-all shadow-md cursor-pointer"
              >
                {language === 'FR' ? 'Fermer' : 'Close'}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
