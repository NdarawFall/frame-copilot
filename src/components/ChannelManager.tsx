import React, { useState } from "react";
import { Channel, WorkflowMode } from "../types";
import { Plus, Trash2, Tv, RefreshCw, Check, Sparkles, AlertCircle, HelpCircle } from "lucide-react";

interface ChannelManagerProps {
  channels: Channel[];
  activeChannelId: string;
  onSelectChannel: (id: string) => void;
  onAddChannel: (channel: Omit<Channel, "id">) => void;
  onUpdateChannel: (channel: Channel) => void;
  onDeleteChannel: (id: string) => void;
}

export default function ChannelManager({
  channels,
  activeChannelId,
  onSelectChannel,
  onAddChannel,
  onUpdateChannel,
  onDeleteChannel,
}: ChannelManagerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // Form State
  const [name, setName] = useState("");
  const [niche, setNiche] = useState("");
  const [contentType, setContentType] = useState("");
  const [platform, setPlatform] = useState<Channel["platform"]>("YouTube Long");
  const [visualPromptGuide, setVisualPromptGuide] = useState("");
  const [soundAmbiance, setSoundAmbiance] = useState("");
  const [competitors, setCompetitors] = useState("");
  const [defaultMode, setDefaultMode] = useState<WorkflowMode>(WorkflowMode.IA_FACELESS);

  const activeChannel = channels.find((c) => c.id === activeChannelId);

  React.useEffect(() => {
    if (activeChannel) {
      setName(activeChannel.name);
      setNiche(activeChannel.niche);
      setContentType(activeChannel.contentType);
      setPlatform(activeChannel.platform);
      setVisualPromptGuide(activeChannel.visualPromptGuide);
      setSoundAmbiance(activeChannel.soundAmbiance);
      setCompetitors(activeChannel.competitors);
      setDefaultMode(activeChannel.defaultMode);
    }
  }, [activeChannelId, activeChannel]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (isAdding) {
      onAddChannel({
        name,
        niche: niche || "Générale",
        contentType: contentType || "Éducatif",
        platform,
        visualPromptGuide: visualPromptGuide || "Style réaliste standard",
        soundAmbiance: soundAmbiance || "Neutre",
        competitors: competitors || "",
        defaultMode,
      });
      setIsAdding(false);
    } else {
      if (activeChannel) {
        onUpdateChannel({
          id: activeChannel.id,
          name,
          niche,
          contentType,
          platform,
          visualPromptGuide,
          soundAmbiance,
          competitors,
          defaultMode,
        });
        setIsEditing(false);
      }
    }
  };

  const startAddNew = () => {
    setIsAdding(true);
    setIsEditing(false);
    setName("");
    setNiche("");
    setContentType("");
    setPlatform("YouTube Long");
    setVisualPromptGuide("");
    setSoundAmbiance("");
    setCompetitors("");
    setDefaultMode(WorkflowMode.IA_FACELESS);
  };

  return (
    <div id="channel-manager" className="bg-white border border-neutral-200/85 rounded-2xl shadow-sm p-5 transition-all">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-neutral-100">
        <div>
          <h2 className="text-xl font-bold font-sans tracking-tight text-neutral-900 flex items-center gap-2">
            <Tv className="w-5 h-5 text-indigo-600" />
            Espaces Chaînes
          </h2>
          <p className="text-sm text-neutral-500 mt-1 font-sans">
            Gérez vos différentes chaînes de production indépendamment
          </p>
        </div>

        <button
          onClick={startAddNew}
          id="btn-add-channel"
          className="inline-flex items-center gap-2 justify-center px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-550 active:bg-indigo-750 rounded-lg shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer text-xs font-bold"
        >
          <Plus className="w-4 h-4" />
          Nouvelle Chaîne
        </button>
      </div>

      {!isAdding && !isEditing && activeChannel && (
        <div className="space-y-5">
          {/* Channel Select Tabs */}
          <div className="flex flex-wrap gap-2 p-1 bg-neutral-50 rounded-lg border border-neutral-200">
            {channels.map((ch) => (
              <button
                key={ch.id}
                id={`tab-channel-${ch.id}`}
                onClick={() => onSelectChannel(ch.id)}
                className={`px-4 py-2 text-sm rounded-md font-medium transition-all cursor-pointer ${
                  ch.id === activeChannelId
                    ? "bg-white text-indigo-600 shadow-xs border border-neutral-200"
                    : "text-neutral-500 hover:text-neutral-900"
                }`}
              >
                {ch.name}
              </button>
            ))}
          </div>

          {/* Current Channel Visual Presentation Card */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="md:col-span-2 space-y-4">
              <div>
                <span className="text-xs font-mono font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded uppercase tracking-wider">
                  {activeChannel.platform}
                </span>
                <span className="mx-2 text-neutral-300">|</span>
                <span className="text-xs font-mono font-bold text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded uppercase tracking-wider">
                  {activeChannel.niche}
                </span>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-neutral-900 tracking-tight">
                  {activeChannel.name}
                </h3>
                <p className="text-neutral-500 text-sm mt-1">
                  💡 Type de contenu : <span className="font-bold text-neutral-850">{activeChannel.contentType}</span>
                </p>
              </div>

              {/* Visual Prompt Guideline Card */}
              <div className="bg-neutral-50/40 rounded-xl p-4 border border-neutral-200 relative group overflow-hidden">
                <div className="absolute top-3 right-3 text-neutral-300 group-hover:text-indigo-650/10 transition-colors">
                  <Sparkles className="w-8 h-8" />
                </div>
                <h4 className="text-xs font-bold text-indigo-650 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Directives de style visuel (V1)
                </h4>
                <p className="text-sm text-neutral-700 xl:leading-relaxed whitespace-pre-line bg-white p-3 rounded-lg border border-neutral-200/80 mt-1 font-medium">
                  {activeChannel.visualPromptGuide || "Aucune consigne rédigée."}
                </p>
              </div>

              {/* Audio Reference Card */}
              <div className="bg-indigo-50/20 rounded-xl p-4 border border-indigo-100/50 relative group">
                <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                  🎵 Ambiances sonores référencées
                </h4>
                <p className="text-sm text-neutral-700 italic border-l-2 border-indigo-500 pl-3 leading-relaxed">
                  {activeChannel.soundAmbiance || "Aucune consigne sonore."}
                </p>
              </div>
            </div>

            {/* Side info columns */}
            <div className="bg-neutral-50/50 rounded-xl p-4 border border-neutral-200 flex flex-col justify-between space-y-4 text-xs">
              <div className="space-y-3">
                <div>
                  <h4 className="font-bold text-neutral-500 uppercase tracking-wider mb-1 font-mono text-[10px]">
                    Inspirations & Rivals
                  </h4>
                  <p className="text-neutral-700 whitespace-pre-line font-bold leading-relaxed bg-white p-2.5 rounded border border-neutral-200/80">
                    {activeChannel.competitors || "Non spécifiés"}
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-neutral-500 uppercase tracking-wider mb-1 font-mono text-[10px]">
                    Workflow par défaut
                  </h4>
                  <div className="inline-block bg-indigo-50 text-indigo-700 border border-indigo-100 font-bold px-2.5 py-1 rounded">
                    {activeChannel.defaultMode}
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-neutral-200">
                <button
                  onClick={() => setIsEditing(true)}
                  id="btn-edit-channel"
                  className="flex-1 py-1.5 px-3 text-center rounded-md font-semibold text-neutral-700 bg-white hover:bg-neutral-50 border border-neutral-200 transition-all cursor-pointer"
                >
                  Modifier
                </button>
                {channels.length > 1 && (
                  <button
                    onClick={() => {
                      if (confirm("Voulez-vous vraiment supprimer cet espace chaîne ?")) {
                        onDeleteChannel(activeChannel.id);
                      }
                    }}
                    id="btn-delete-channel"
                    className="py-1.5 px-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-md border border-red-200 transition-all cursor-pointer"
                    title="Supprimer la chaîne"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Insert Form for Edit / Create */}
      {(isAdding || isEditing) && (
        <form onSubmit={handleSubmit} id="channel-form" className="space-y-4 pt-2">
          <h3 className="text-base font-bold text-neutral-900">
            {isAdding ? "Générer un nouvel espace chaîne" : `Modifier la chaîne : ${name}`}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ch-name-input" className="block text-xs font-semibold text-neutral-600 mb-1">Nom de la chaîne *</label>
              <input
                id="ch-name-input"
                type="text"
                required
                className="w-full px-3 py-2 bg-white border border-neutral-200 rounded-md text-sm text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ex: Les Cités Perdues"
              />
            </div>

            <div>
              <label htmlFor="ch-niche-input" className="block text-xs font-semibold text-neutral-600 mb-1">Niche d'activité</label>
              <input
                id="ch-niche-input"
                type="text"
                className="w-full px-3 py-2 bg-white border border-neutral-200 rounded-md text-sm text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold"
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                placeholder="ex: Archéologie insolite, Mystères antiques"
              />
            </div>

            <div>
              <label htmlFor="ch-content-input" className="block text-xs font-semibold text-neutral-600 mb-1">Genre / Style de récits</label>
              <input
                id="ch-content-input"
                type="text"
                className="w-full px-3 py-2 bg-white border border-neutral-200 rounded-md text-sm text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold"
                value={contentType}
                onChange={(e) => setContentType(e.target.value)}
                placeholder="ex: Récits d'investigation sombres"
              />
            </div>

            <div>
              <label htmlFor="ch-platform-input" className="block text-xs font-semibold text-neutral-600 mb-1">Réseau optimal ciblé</label>
              <select
                id="ch-platform-input"
                className="w-full px-3 py-2 bg-white border border-neutral-200 rounded-md text-sm text-neutral-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold cursor-pointer"
                value={platform}
                onChange={(e) => setPlatform(e.target.value as any)}
              >
                <option value="YouTube Long">YouTube Long (16:9)</option>
                <option value="YouTube Shorts">YouTube Shorts (9:16)</option>
                <option value="TikTok">TikTok (9:16)</option>
                <option value="Instagram Reels">Instagram Reels (9:16)</option>
              </select>
            </div>

            <div>
              <label htmlFor="ch-mode-input" className="block text-xs font-semibold text-neutral-600 mb-1">Workflow d'organisation préféré</label>
              <select
                id="ch-mode-input"
                className="w-full px-3 py-2 bg-white border border-neutral-200 rounded-md text-sm text-neutral-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold cursor-pointer"
                value={defaultMode}
                onChange={(e) => setDefaultMode(e.target.value as WorkflowMode)}
              >
                <option value={WorkflowMode.IA_FACELESS}>Mode 3 — IA Faceless (Cinématique d'images / Prompts)</option>
                <option value={WorkflowMode.REPOST}>Mode 2 — Repost travaillé (Style Editz / Assemblage de clips)</option>
                <option value={WorkflowMode.CINEMA}>Mode 1 — Cinéma Pur (Création exclusive sans IA)</option>
              </select>
            </div>

            <div>
              <label htmlFor="ch-competitors-input" className="block text-xs font-semibold text-neutral-600 mb-1">Canaux d'inspiration (ou concurrents)</label>
              <input
                id="ch-competitors-input"
                type="text"
                className="w-full px-3 py-2 bg-white border border-neutral-200 rounded-md text-sm text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold"
                value={competitors}
                onChange={(e) => setCompetitors(e.target.value)}
                placeholder="ex: @ThomasFlight, @MagnatesMedia"
              />
            </div>
          </div>

          <div>
            <label htmlFor="ch-guide-input" className="block text-xs font-semibold text-neutral-600 mb-1 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Style Visuel de Référence (Matrice des prompts)
            </label>
            <textarea
              id="ch-guide-input"
              rows={3}
              className="w-full px-3 py-2 bg-white border border-neutral-200 rounded-md text-sm text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
              value={visualPromptGuide}
              onChange={(e) => setVisualPromptGuide(e.target.value)}
              placeholder="Décrivez précisément les détails artistiques (ex: 'Ambiance cyberpunk pluvieuse filtrée au vert fluo, angles bas de caméra, grain d'image de caméscope VHS ancien, réalisme rustique...')"
            />
          </div>

          <div>
            <label htmlFor="ch-sound-input" className="block text-xs font-semibold text-neutral-600 mb-1">Ambiance et accords de sons phares</label>
            <textarea
              id="ch-sound-input"
              rows={2}
              className="w-full px-3 py-2 bg-white border border-neutral-250 rounded-md text-sm text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-medium"
              value={soundAmbiance}
              onChange={(e) => setSoundAmbiance(e.target.value)}
              placeholder="ex: Musique jazz lente, pluie sur les stores, bruits feutrés de ruelle animée..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              id="btn-cancel-ch"
              onClick={() => {
                setIsAdding(false);
                setIsEditing(false);
              }}
              className="px-4 py-2 text-sm font-semibold text-neutral-600 bg-neutral-100 hover:bg-neutral-200 border border-neutral-250 rounded-md cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              id="btn-save-ch"
              className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-550 active:bg-indigo-750 rounded-md cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" /> Enregistrer la configuration
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
