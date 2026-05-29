import React, { useState } from "react";
import { Search, Sparkles, Check, AlertTriangle, Lightbulb, RefreshCw, Eye, Tag, AlertOctagon, HelpCircle, Loader2 } from "lucide-react";

interface SEOModuleProps {
  seoTitleOptions?: string[];
  seoDescription?: string;
  seoTags?: string[];
  seoThumbnailConcept?: string;
  seoConformityAlerts?: Array<{
    riskyTerm: string;
    severity: string;
    reason: string;
    alternative: string;
  }>;
  onUpdateSEOFields: (fields: {
    seoTitleOptions?: string[];
    seoDescription?: string;
    seoTags?: string[];
    seoThumbnailConcept?: string;
    seoConformityAlerts?: Array<{
      riskyTerm: string;
      severity: string;
      reason: string;
      alternative: string;
    }>;
  }) => void;
  projectTitle: string;
  rawScript: string;
  niche: string;
  platform: string;
}

export default function SEOModule({
  seoTitleOptions = [],
  seoDescription = "",
  seoTags = [],
  seoThumbnailConcept = "",
  seoConformityAlerts = [],
  onUpdateSEOFields,
  projectTitle,
  rawScript,
  niche,
  platform
}: SEOModuleProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedTextType, setCopiedTextType] = useState<string | null>(null);

  const handleGenerateSEO = async () => {
    setIsGenerating(true);
    setErrorText(null);

    try {
      const response = await fetch("/api/generate-seo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: projectTitle,
          script: rawScript,
          niche: niche,
          platform: platform
        })
      });

      if (!response.ok) {
        throw new Error("L'optimisation SEO de secours a échoué. Veuillez vérifier le serveur.");
      }

      const data = await response.json();
      if (data) {
        onUpdateSEOFields({
          seoTitleOptions: data.optimizedTitles || [],
          seoDescription: data.descriptionSeo || "",
          seoTags: data.tags || [],
          seoThumbnailConcept: data.thumbnailConcept || "",
          seoConformityAlerts: data.conformityAlerts || []
        });
      }
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "Erreur lors de la tentative d'analyse SEO par l'IA.");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string, type: string, idx: number | null = null) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    if (idx !== null) {
      setCopiedIndex(idx);
      setTimeout(() => setCopiedIndex(null), 2000);
    } else {
      setCopiedTextType(type);
      setTimeout(() => setCopiedTextType(null), 2000);
    }
  };

  return (
    <div id="seo-module-workspace" className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-1.5 font-sans">
            <Search className="w-5 h-5 text-amber-500" />
            Module SEO & Conformité Algorithmique
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Générez vos métadonnées, imaginez vos miniatures, et scannez votre texte pour contourner les risques de shadowban algorithmique.
          </p>
        </div>

        <button
          onClick={handleGenerateSEO}
          id="btn-generate-seo"
          disabled={isGenerating}
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-white bg-amber-500 hover:bg-amber-600 active:bg-amber-700 shadow-sm rounded-lg transition-all cursor-pointer ${
            isGenerating ? "opacity-75 cursor-not-allowed" : ""
          }`}
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Génération Métadonnées...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Générer Métadonnées & Audit IA
            </>
          )}
        </button>
      </div>

      {errorText && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs leading-relaxed flex items-center gap-2">
          <AlertOctagon className="w-4 h-4 text-red-500 shrink-0" />
          <span>{errorText}</span>
        </div>
      )}

      {/* Main Content Sections */}
      {seoTitleOptions.length === 0 && !seoDescription ? (
        <div className="text-center py-10 bg-slate-50 border border-dashed border-slate-200 rounded-xl">
          <Lightbulb className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <h4 className="text-sm font-bold text-slate-700">Audit de Référence SEO Vide</h4>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto p-1 leading-relaxed">
            Cliquez sur <strong>Générer Métadonnées & Audit IA</strong>. Notre algorithme analysera votre projet et rédigera les meilleurs titres, tags, fiches de miniatures et analyses de vocabulaire sensible.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Title / Description Content */}
          <div className="lg:col-span-8 space-y-6">
            {/* Titles Panel */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest flex items-center gap-1">
                🏆 Variantes de Titres Optimisées pour le Clic (CTR)
              </h4>
              <div className="space-y-2">
                {seoTitleOptions.map((titleText, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between border border-slate-100 bg-slate-50/50 p-3 rounded-xl hover:border-amber-300 hover:bg-white transition-all group"
                  >
                    <div className="flex items-start gap-2.5 min-w-0 pr-4">
                      <span className="bg-amber-100 text-amber-900 border border-amber-200 text-[10px] items-center justify-center font-bold px-1.5 py-0.5 rounded font-mono shrink-0 mt-0.5">
                        Opt. {idx + 1}
                      </span>
                      <p className="text-sm font-medium text-slate-700 truncate leading-relaxed">
                        {titleText}
                      </p>
                    </div>
                    <button
                      onClick={() => copyToClipboard(titleText, "title", idx)}
                      id={`btn-copy-title-${idx}`}
                      className="text-xs px-2.5 py-1 text-slate-500 hover:text-amber-700 bg-white hover:bg-slate-50 border border-slate-200 hover:border-amber-200 rounded font-medium cursor-pointer shrink-0"
                    >
                      {copiedIndex === idx ? "Copié !" : "Copier"}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Description Area */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest">
                  📝 Description complète de publication (SEO)
                </h4>
                <button
                  onClick={() => copyToClipboard(seoDescription, "desc")}
                  id="btn-copy-desc"
                  className="text-xs text-slate-500 hover:text-amber-700 flex items-center gap-1.5 px-2 py-1 rounded hover:bg-slate-100 cursor-pointer"
                >
                  {copiedTextType === "desc" ? "Recopié avec succès !" : "Copier l'intégralité"}
                </button>
              </div>
              <textarea
                rows={5}
                className="w-full px-3 py-2.5 bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-sm leading-relaxed font-mono focus:outline-none"
                value={seoDescription}
                onChange={(e) => onUpdateSEOFields({ seoDescription: e.target.value })}
              />
            </div>

            {/* Tags area */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-slate-400" />
                Tags & Mots-clés associés
              </h4>
              <div className="flex flex-wrap gap-1.5 bg-slate-55 border border-slate-100 p-3 rounded-xl">
                {seoTags.length > 0 ? (
                  seoTags.map((tagText, idx) => (
                    <span
                      key={idx}
                      className="bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded text-xs transition-colors hover:bg-slate-200"
                    >
                      #{tagText}
                    </span>
                  ))
                ) : (
                  <span className="text-slate-400 text-xs italic">Aucun tag n'a encore été extrait de votre script.</span>
                )}
              </div>
            </div>
          </div>

          {/* Side Module: Conformity Audit & Thumbnail Box */}
          <div className="lg:col-span-4 space-y-6">
            {/* Thumbnail template details */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center gap-1">
                <Eye className="w-4 h-4 text-amber-500" />
                <h5 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Concept Miniature Recommandé</h5>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed italic bg-white p-3 rounded-lg border border-slate-100">
                {seoThumbnailConcept || "Analyse de la miniature indisponible."}
              </p>
            </div>

            {/* Algorithm compliance scanner section */}
            <div className="bg-rose-50/50 border border-rose-100 rounded-2xl p-4 space-y-3">
              <div className="flex items-center gap-1.5">
                <AlertTriangle className="w-4.5 h-4.5 text-rose-500" />
                <h5 className="text-xs font-bold text-rose-950 uppercase tracking-widest">Scanner de Conformité Algorithmique</h5>
              </div>
              <p className="text-[11px] text-rose-800 leading-relaxed">
                Notre scanner a analysé le script à la recherche d'éventuels déclencheurs de censure, blocages d'audience ou de démonétisation de l'annonceur.
              </p>

              {seoConformityAlerts.length === 0 ? (
                <div className="p-3 bg-white border border-rose-100/55 rounded-lg text-xs text-emerald-700 font-medium flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-500" />
                  Zéro mot à risque détecté ! Prêt pour la publication.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                  {seoConformityAlerts.map((alert, idx) => (
                    <div
                      key={idx}
                      className="bg-white border border-rose-100 rounded-lg p-3 text-xs space-y-1.5 relative shadow-2xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono bg-rose-100 text-rose-800 px-1.5 py-0.5 rounded font-bold text-[10px]">
                          "{alert.riskyTerm}"
                        </span>
                        <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                          alert.severity === "High" ? "bg-red-500 text-white" : alert.severity === "Medium" ? "bg-amber-500 text-white" : "bg-slate-200 text-slate-700"
                        }`}>
                          Risque {alert.severity}
                        </span>
                      </div>
                      <p className="text-slate-500 text-[11px] leading-relaxed">
                        Reason : {alert.reason}
                      </p>
                      <div className="bg-slate-50 p-1.5 rounded text-[11px] text-slate-800 font-mono">
                        💡 Alternative conseillée : <strong className="text-indigo-800">"{alert.alternative}"</strong>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
