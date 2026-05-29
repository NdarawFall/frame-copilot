import React, { useState } from "react";
import { StoryboardCard } from "../types";
import { Plus, Trash2, Copy, Sparkles, Volume2, Film, Image as ImageIcon, Camera, Smile, HelpCircle, Check, Loader2, ArrowRight } from "lucide-react";

interface StoryboardTimelineProps {
  scenes: StoryboardCard[];
  onUpdateScenes: (updated: StoryboardCard[]) => void;
  rawScript: string;
}

export default function StoryboardTimeline({
  scenes,
  onUpdateScenes,
  rawScript
}: StoryboardTimelineProps) {
  const [activeSceneId, setActiveSceneId] = useState<string>(scenes[0]?.id || "");
  const [isCopiedId, setIsCopiedId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const activeScene = scenes.find((s) => s.id === activeSceneId) || scenes[0];

  // Helper to copy prompt text
  const handleCopyPrompt = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setIsCopiedId(id);
    setTimeout(() => setIsCopiedId(null), 2000);
  };

  // Add a new scene manually
  const handleAddScene = () => {
    const nextNum = scenes.length > 0 ? Math.max(...scenes.map(s => s.sceneNumber)) + 1 : 1;
    const startSec = scenes.length > 0 ? parseInt(scenes[scenes.length - 1].timeEnd.split(":")[1] || "0") : 0;
    const newStart = `0:${startSec < 10 ? '0' + startSec : startSec}`;
    const newEnd = `0:${(startSec + 8) < 10 ? '0' + (startSec + 8) : (startSec + 8)}`;

    const newScene: StoryboardCard = {
      id: "sc-" + Date.now(),
      sceneNumber: nextNum,
      timeStart: newStart,
      timeEnd: newEnd,
      title: `Scène ${nextNum} - Nouveau Segment`,
      visualDescription: "Description des éléments visibles dans le plan...",
      framing: "Plan Moyen",
      angle: "Niveau des yeux",
      emotion: "Curiosité",
      promptIA: "cinematic style, dramatic lighting, details, 35mm film",
      soundCue: "Ambiance sonore neutre"
    };

    const updated = [...scenes, newScene];
    onUpdateScenes(updated);
    setActiveSceneId(newScene.id);
  };

  // Update a field in the currently active scene
  const handleUpdateActiveSceneField = (field: keyof StoryboardCard, value: any) => {
    if (!activeScene) return;
    const updated = scenes.map((s) => {
      if (s.id === activeScene.id) {
        return { ...s, [field]: value };
      }
      return s;
    });
    onUpdateScenes(updated);
  };

  // Delete a scene
  const handleDeleteScene = (id: string) => {
    const updated = scenes.filter((s) => s.id !== id);
    onUpdateScenes(updated);
    if (activeSceneId === id && updated.length > 0) {
      setActiveSceneId(updated[0].id);
    }
  };

  // Trigger Gemini Storyboard Generator via server API
  const handleGenerateAIScenes = async () => {
    if (!rawScript || rawScript.trim().length < 10) {
      setAiError("Veuillez d'abord rédiger ou coller un script dans l'étape précédente (Etape Script) pour pouvoir découper cette histoire en scénes visuelles.");
      return;
    }

    setIsGenerating(true);
    setAiError(null);

    try {
      const response = await fetch("/api/generate-storyboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ script: rawScript })
      });

      if (!response.ok) {
        throw new Error("La génération du Storyboard par l'IA a échoué. Veuillez réessayer.");
      }

      const data = await response.json();
      if (data && data.scenes && data.scenes.length > 0) {
        const parsedScenes = data.scenes.map((s: any, idx: number) => ({
          id: `sc-ai-${idx}-${Date.now()}`,
          sceneNumber: s.sceneNumber || (idx + 1),
          timeStart: s.timeStart || "0:00",
          timeEnd: s.timeEnd || "0:10",
          title: s.title || `Segment ${idx + 1}`,
          visualDescription: s.visualDescription || "",
          framing: s.framing || "Plan Moyen",
          angle: s.angle || "Niveau des yeux",
          emotion: s.emotion || "Curiosité",
          promptIA: s.promptIA || "",
          soundCue: s.soundCue || "Ambiance sonore neutre"
        }));

        onUpdateScenes(parsedScenes);
        setActiveSceneId(parsedScenes[0].id);
      } else {
        throw new Error("Aucune scène n'a pu être structurée par le modèle.");
      }
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || "Une erreur est survenue lors du découpage narratif.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Generate simulated scene image helper
  const getSimulatedImageURL = (scene: StoryboardCard) => {
    // Elegant stable illustration presets
    let keyword = "mystery";
    if (scene.emotion.toLowerCase().includes("choc") || scene.emotion.toLowerCase().includes("shock")) keyword = "shocking";
    if (scene.emotion.toLowerCase().includes("revelation")) keyword = "revelation";
    if (scene.emotion.toLowerCase().includes("tension")) keyword = "tension";
    if (scene.title.toLowerCase().includes("alexandre") || scene.promptIA.toLowerCase().includes("greek")) keyword = "greece";
    if (scene.promptIA.toLowerCase().includes("statue") || scene.promptIA.toLowerCase().includes("philosophy")) keyword = "rome";
    
    return `https://images.unsplash.com/photo-${keyword === 'greece' ? '1564399579883-451a5d44ff08' : keyword === 'rome' ? '1608686207856-001b95cf60ca' : '1509198397868-475647b2a1e5'}?auto=format&fit=crop&w=600&q=80`;
  };

  return (
    <div id="storyboard-timeline-v1" className="space-y-6">
      {/* Intro section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50 border border-slate-200/50 p-4 rounded-xl">
        <div>
          <h3 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
            <Film className="w-5 h-5 text-rose-500" />
            Génération & Découpage de Scènes
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Organisez votre storyboard en timeline temporelle. Utilisez l'IA pour tout générer automatiquement d'après votre script !
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleGenerateAIScenes}
            id="btn-ai-storyboard"
            disabled={isGenerating}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-slate-900 active:bg-black rounded-lg transition-all cursor-pointer shadow-xs ${
              isGenerating ? "opacity-70 cursor-not-allowed" : ""
            }`}
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Découpage IA en cours...
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                Découper le Script via IA
              </>
            )}
          </button>

          <button
            onClick={handleAddScene}
            id="btn-add-scene"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Ajouter Scène
          </button>
        </div>
      </div>

      {aiError && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-lg text-xs leading-relaxed text-rose-700 flex items-start gap-2">
          <HelpCircle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
          <span>{aiError}</span>
        </div>
      )}

      {scenes.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
          <ImageIcon className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <h4 className="text-sm font-semibold text-slate-600">Aucune scène planifiée pour le moment</h4>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto p-1 leading-relaxed">
            Commencez par cliquer sur le bouton <strong>Découper le Script via IA</strong> ci-dessus pour diviser votre texte en images et cadrages.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Horizontal Track Slider Representation */}
          <div>
            <span className="text-xs font-bold text-slate-600 uppercase tracking-widest block mb-1">
              Timeline de Défilement ({scenes.length} plans)
            </span>
            <div className="flex gap-3 overflow-x-auto pb-3 pt-1 scrollbar-thin scrollbar-thumb-slate-300">
              {scenes.map((sc, idx) => {
                const isActive = (activeScene && activeScene.id === sc.id);
                return (
                  <button
                    key={sc.id}
                    id={`timeline-card-${sc.id}`}
                    onClick={() => setActiveSceneId(sc.id)}
                    className={`flex-none w-48 p-3 rounded-xl border text-left transition-all relative cursor-pointer ${
                      isActive
                        ? "bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-indigo-500/25 scale-[1.02]"
                        : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono mb-1.5">
                      <span className={`px-1.5 py-0.5 rounded font-medium ${
                        isActive ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"
                      }`}>
                        Plan {idx + 1}
                      </span>
                      <span className="text-slate-400">{sc.timeStart} à {sc.timeEnd}</span>
                    </div>
                    <h5 className="text-xs font-bold truncate mb-1">{sc.title || "Sans titre"}</h5>
                    <p className={`text-[10px] line-clamp-2 ${isActive ? "text-slate-300" : "text-slate-500"}`}>
                      {sc.visualDescription}
                    </p>
                    <div className="mt-2 text-[9px] font-mono flex gap-1 flex-wrap">
                      <span className={`px-1 rounded ${isActive ? "bg-slate-800 text-slate-300" : "bg-slate-50 text-slate-500"}`}>
                        📹 {sc.framing}
                      </span>
                      <span className={`px-1 rounded ${isActive ? "bg-slate-800 text-slate-300" : "bg-slate-50 text-slate-500"}`}>
                        🎭 {sc.emotion}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Card Expanded Workspace */}
          {activeScene && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Scene Info and Text */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="bg-slate-800 text-white text-xs font-bold font-mono px-2 py-1 rounded">
                      Plan {scenes.findIndex(s => s.id === activeScene.id) + 1}
                    </span>
                    <h4 className="font-bold text-slate-800 leading-tight">
                      Informations sur l'image
                    </h4>
                  </div>

                  <button
                    onClick={() => handleDeleteScene(activeScene.id)}
                    id="btn-delete-active-scene"
                    className="p-1 text-slate-400 hover:text-red-500 rounded transition-colors"
                    title="Supprimer ce plan"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">Titre de la Scène</label>
                    <input
                      type="text"
                      className="w-full px-3 py-1.5 border border-slate-200 rounded text-sm focus:outline-none"
                      value={activeScene.title}
                      onChange={(e) => handleUpdateActiveSceneField("title", e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">Index Temporel Début</label>
                      <input
                        type="text"
                        className="w-full px-2 py-1.5 border border-slate-200 rounded text-xs font-mono focus:outline-none"
                        value={activeScene.timeStart}
                        onChange={(e) => handleUpdateActiveSceneField("timeStart", e.target.value)}
                        placeholder="ex: 0:00"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">Index Fin</label>
                      <input
                        type="text"
                        className="w-full px-2 py-1.5 border border-slate-200 rounded text-xs font-mono focus:outline-none"
                        value={activeScene.timeEnd}
                        onChange={(e) => handleUpdateActiveSceneField("timeEnd", e.target.value)}
                        placeholder="ex: 0:08"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">Description Visuelle Précise (Storyboard)</label>
                  <textarea
                    rows={2}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded text-sm focus:outline-none"
                    value={activeScene.visualDescription}
                    onChange={(e) => handleUpdateActiveSceneField("visualDescription", e.target.value)}
                  />
                </div>

                {/* Framing & Camera Selectors Custom Design */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1 flex items-center gap-1">
                      <Camera className="w-3 h-3 text-slate-400" />
                      Cadrage
                    </label>
                    <select
                      className="w-full px-2 py-1 border border-slate-200 rounded text-xs bg-white focus:outline-none"
                      value={activeScene.framing}
                      onChange={(e) => handleUpdateActiveSceneField("framing", e.target.value)}
                    >
                      <option value="Plan très serré (Macro)">Macro / Plan très serré</option>
                      <option value="Plan serré">Plan serré / Close-up</option>
                      <option value="Plan moyen">Plan moyen / Medium shot</option>
                      <option value="Plan large">Plan large / Wide shot</option>
                      <option value="Zoom progressif">Zoom progressif</option>
                      <option value="Panoramique">Grip / Panoramique</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1 flex items-center gap-1">
                      <Camera className="w-3 h-3 text-slate-400" />
                      Angle Caméra
                    </label>
                    <select
                      className="w-full px-2 py-1 border border-slate-200 rounded text-xs bg-white focus:outline-none"
                      value={activeScene.angle}
                      onChange={(e) => handleUpdateActiveSceneField("angle", e.target.value)}
                    >
                      <option value="Niveau des yeux">Niveau des yeux / Normal</option>
                      <option value="Plongée">Plongée / High angle</option>
                      <option value="Contre-plongée">Contre-plongée / Low angle</option>
                      <option value="Vue aérienne">Vue aérienne / Drone</option>
                      <option value="Caméra d'épaule">Caméra d'épaule</option>
                      <option value="Caméra subjective">Caméra subjective</option>
                    </select>
                  </div>

                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1 flex items-center gap-1">
                      <Smile className="w-3 h-3 text-slate-400" />
                      Émotion Cible
                    </label>
                    <select
                      className="w-full px-2 py-1 border border-slate-200 rounded text-xs bg-white"
                      value={activeScene.emotion}
                      onChange={(e) => handleUpdateActiveSceneField("emotion", e.target.value)}
                    >
                      <option value="Curiosité">Curiosité / Intrigue</option>
                      <option value="Tension">Tension / Angoisse</option>
                      <option value="Choc">Choc / Surprise</option>
                      <option value="Révélation">Révélation / Vérité</option>
                      <option value="Mélancolie">Mélancolie / Regret</option>
                      <option value="Épique">Épique / Motivation</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1 flex items-center gap-1">
                    <Volume2 className="w-3 h-3 text-indigo-500" />
                    Ambiance Sonore ou Bruitages du plan
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-1.5 border border-slate-200 rounded text-xs italic focus:outline-none"
                    value={activeScene.soundCue}
                    onChange={(e) => handleUpdateActiveSceneField("soundCue", e.target.value)}
                  />
                </div>
              </div>

              {/* Visual Prompt Generator Integration Box */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex flex-col justify-between">
                <div>
                  <h5 className="text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                    Prompt IA pour l'image
                  </h5>
                  <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
                    Copiez ce prompt dans votre outil externe (Midjourney / Firefly / Leonardo) pour générer exactement la bonne image.
                  </p>

                  <div className="bg-slate-900 text-slate-200 rounded-lg p-3 text-xs font-mono break-all leading-relaxed relative max-h-40 overflow-y-auto">
                    {activeScene.promptIA || "Aucun prompt rédigé..."}
                  </div>
                </div>

                <div className="pt-4 space-y-3">
                  <button
                    onClick={() => handleCopyPrompt(activeScene.promptIA, activeScene.id)}
                    id="btn-copy-prompt"
                    className="w-full py-2 px-3 text-xs font-bold text-center text-white bg-slate-800 hover:bg-slate-950 rounded bg-slate-900 border border-slate-800 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {isCopiedId === activeScene.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        Prompt copié !
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copier le prompt IA
                      </>
                    )}
                  </button>

                  <div className="border border-slate-200/50 rounded-lg p-2.5 bg-white flex items-center gap-3">
                    <img
                      src={getSimulatedImageURL(activeScene)}
                      alt="Ref"
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded object-cover shadow-xs shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold text-indigo-700 block uppercase">Suggestion Visuelle</span>
                      <span className="text-[9px] text-slate-400 line-clamp-2 leading-relaxed">Illustration simulée d'après l'ambiance émotionnelle.</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
