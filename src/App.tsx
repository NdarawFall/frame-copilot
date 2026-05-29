import React, { useState } from "react";
import { DEFAULT_CHANNELS, DEFAULT_PROJECTS } from "./data/defaultData";
import { Channel, VideoProject, WorkflowMode, ProjectStatus, StoryboardCard } from "./types";
import ChannelManager from "./components/ChannelManager";
import ProjectStepper from "./components/ProjectStepper";
import StoryboardTimeline from "./components/StoryboardTimeline";
import MusicTimeline from "./components/MusicTimeline";
import SEOModule from "./components/SEOModule";
import { motion, AnimatePresence } from "motion/react";
import {
  isSupabaseConfigured,
  getSupabaseUrl,
  testSupabaseConnection,
  uploadChannelsToSupabase,
  uploadProjectsToSupabase,
  loadChannelsFromSupabase,
  loadProjectsFromSupabase,
  deleteChannelFromSupabase,
  deleteProjectFromSupabase
} from "./lib/supabase";

// Lucide Icons Import
import { 
  Plus, 
  Trash2, 
  Settings, 
  Sparkles, 
  Tv, 
  Check, 
  Film, 
  FileText, 
  Clock, 
  ChevronRight, 
  TrendingUp, 
  Calendar, 
  Save, 
  ArrowRight, 
  RotateCcw, 
  BookOpen, 
  HelpCircle,
  Loader2,
  ListTodo,
  Info,
  Layers,
  Palette,
  ExternalLink,
  Copy,
  Hash,
  Activity,
  UserCheck,
  CheckCircle,
  Sliders,
  Sparkle,
  Database,
  Cloud,
  CloudOff,
  RefreshCw
} from "lucide-react";

export default function App() {
  // Navigation State
  const [currentTab, setCurrentTab] = useState<"projects" | "bento" | "matrix" | "handbook">("projects");

  // State Engine
  const [channels, setChannels] = useState<Channel[]>(DEFAULT_CHANNELS);
  const [activeChannelId, setActiveChannelId] = useState<string>("ch-1");
  const [projects, setProjects] = useState<VideoProject[]>(DEFAULT_PROJECTS);
  const [activeProjectId, setActiveProjectId] = useState<string>("proj-1");
  const [activeStep, setActiveStep] = useState<ProjectStatus>(ProjectStatus.IDEE);

  // Prompt Builder States (for Aesthetic Matrix Tab)
  const [promptSubject, setPromptSubject] = useState("Un pharaon égyptien contemplant les étoiles à travers un observatoire antique");
  const [promptStyle, setPromptStyle] = useState("Peinture Caravagesque, Chiaroscuro dramatique");
  const [promptFraming, setPromptFraming] = useState("Contre-plongée dramatique, plan taille");
  const [promptColor, setPromptColor] = useState("Tonalités ambrées et bleues nuit contrastées");
  const [promptLighting, setPromptLighting] = useState("Forte pénombre avec lumière rasante et volumétrique");
  const [promptCopyFeedback, setPromptCopyFeedback] = useState(false);
  const [isGeneratingAEPrompt, setIsGeneratingAEPrompt] = useState(false);
  const [aiGeneratedAEPrompt, setAiGeneratedAEPrompt] = useState("");
  const [aePromptError, setAePromptError] = useState<string | null>(null);

  // Simulator States (for Handbook tab)
  const [simHook, setSimHook] = useState<number>(75); 
  const [simTransitions, setSimTransitions] = useState<number>(2.5); 
  const [simAcoustic, setSimAcoustic] = useState<"low" | "standard" | "premium">("standard");
  const [simType, setSimType] = useState<"shorts" | "long">("shorts");

  // Supabase Integration States
  const [supabaseConnected, setSupabaseConnected] = useState<boolean | null>(null);
  const [supabaseSyncing, setSupabaseSyncing] = useState<boolean>(false);
  const [supabaseMessage, setSupabaseMessage] = useState<string | null>(null);
  const [showSupabasePanel, setShowSupabasePanel] = useState<boolean>(false);
  const [supabaseTablesExist, setSupabaseTablesExist] = useState<boolean>(true);

  // AI brainstorm states
  const [brainstorming, setBrainstorming] = useState(false);
  const [brainstormedIdeas, setBrainstormedIdeas] = useState<Array<{
    title: string;
    pitch: string;
    hook: string;
    emotion: string;
  }>>([]);
  const [brainstormError, setBrainstormError] = useState<string | null>(null);

  // Script improvement States
  const [improvingScript, setImprovingScript] = useState(false);
  const [improvedScriptResult, setImprovedScriptResult] = useState<{
    hookEvaluation?: string;
    alternativeHook?: string;
    pacingAnalysis?: string;
    optimizedScript?: string;
    voiceoverTips?: string[];
  } | null>(null);
  const [scriptError, setScriptError] = useState<string | null>(null);

  // Fetch helpers
  const activeChannel = channels.find((c) => c.id === activeChannelId) || channels[0];
  
  // Projects belonging to active channel
  const channelProjects = projects.filter((p) => p.channelId === activeChannelId);
  const activeProject = channelProjects.find((p) => p.id === activeProjectId) || channelProjects[0];

  // If the active project switches channel, auto-align active projectId
  React.useEffect(() => {
    if (channelProjects.length > 0) {
      const match = channelProjects.find((p) => p.id === activeProjectId);
      if (!match) {
        setActiveProjectId(channelProjects[0].id);
        setActiveStep(channelProjects[0].status);
      } else {
        setActiveStep(match.status);
      }
    } else {
      setActiveProjectId("");
    }
  }, [activeChannelId]);

  // Supabase Initial Sync Hook
  React.useEffect(() => {
    const initSupabaseSync = async () => {
      if (!isSupabaseConfigured()) {
        setSupabaseConnected(false);
        return;
      }
      
      setSupabaseSyncing(true);
      try {
        const testRes = await testSupabaseConnection();
        if (testRes.success) {
          setSupabaseConnected(true);
          setSupabaseMessage("Connexion active avec Supabase !");
          
          try {
            const dbChannels = await loadChannelsFromSupabase();
            const dbProjects = await loadProjectsFromSupabase();
            
            if (dbChannels.length > 0) {
              setChannels(dbChannels);
              setSupabaseTablesExist(true);
              const firstCh = dbChannels[0];
              setActiveChannelId(firstCh.id);
              
              if (dbProjects.length > 0) {
                setProjects(dbProjects);
                const firstChProjects = dbProjects.filter(p => p.channelId === firstCh.id);
                if (firstChProjects.length > 0) {
                  setActiveProjectId(firstChProjects[0].id);
                  setActiveStep(firstChProjects[0].status);
                }
              }
              setSupabaseMessage("Données Supabase synchronisées et prêtes !");
            } else {
              setSupabaseTablesExist(true);
              setSupabaseMessage("Base de données connectée mais vide. Lancez 'Propager' pour l'initialiser.");
            }
          } catch (loadErr: any) {
            console.error("Supabase initial load error:", loadErr);
            if (loadErr.message?.includes("relation") || loadErr.message?.includes("does not exist")) {
              setSupabaseTablesExist(false);
              setSupabaseMessage("Base de données connectée. Tables 'channels' ou 'projects' introuvables. Exécutez l'initialisation SQL.");
            } else {
              setSupabaseMessage(`Erreur de chargement des données: ${loadErr.message}`);
            }
          }
        } else {
          setSupabaseConnected(false);
          setSupabaseMessage(testRes.message);
        }
      } catch (err: any) {
        setSupabaseConnected(false);
        setSupabaseMessage(`Erreur de connexion: ${err.message || err}`);
      } finally {
        setSupabaseSyncing(false);
      }
    };

    initSupabaseSync();
  }, []);

  const pushLocalDataToSupabase = async () => {
    setSupabaseSyncing(true);
    setSupabaseMessage(null);
    try {
      await uploadChannelsToSupabase(channels);
      await uploadProjectsToSupabase(projects);
      setSupabaseTablesExist(true);
      setSupabaseConnected(true);
      setSupabaseMessage("Données locales sauvegardées avec succès sur Supabase (Cloud) !");
    } catch (err: any) {
      setSupabaseMessage(`Échec de la sauvegarde: ${err.message || err}`);
    } finally {
      setSupabaseSyncing(false);
    }
  };

  const pullDataFromSupabase = async () => {
    setSupabaseSyncing(true);
    setSupabaseMessage(null);
    try {
      const dbChannels = await loadChannelsFromSupabase();
      const dbProjects = await loadProjectsFromSupabase();
      
      if (dbChannels.length === 0) {
        setSupabaseMessage("La base de données Supabase est vide.");
        return;
      }
      
      setChannels(dbChannels);
      setProjects(dbProjects);
      setSupabaseTablesExist(true);
      setSupabaseConnected(true);
      setSupabaseMessage("Données rapatriées avec succès depuis Supabase !");
      
      const firstCh = dbChannels[0];
      setActiveChannelId(firstCh.id);
      const firstChProj = dbProjects.filter(p => p.channelId === firstCh.id);
      if (firstChProj.length > 0) {
        setActiveProjectId(firstChProj[0].id);
        setActiveStep(firstChProj[0].status);
      }
    } catch (err: any) {
      setSupabaseMessage(`Échec du rapatriement: ${err.message || err}`);
    } finally {
      setSupabaseSyncing(false);
    }
  };

  // Handle Channel Additions/Updates
  const handleAddChannel = (newCh: Omit<Channel, "id">) => {
    const fresh: Channel = {
      ...newCh,
      id: "ch-" + Date.now(),
    };
    setChannels([...channels, fresh]);
    setActiveChannelId(fresh.id);
    if (supabaseConnected && supabaseTablesExist) {
      uploadChannelsToSupabase([fresh]).catch(err => console.error("Auto-sync error:", err));
    }
  };

  const handleUpdateChannel = (updated: Channel) => {
    setChannels(channels.map((c) => (c.id === updated.id ? updated : c)));
    if (supabaseConnected && supabaseTablesExist) {
      uploadChannelsToSupabase([updated]).catch(err => console.error("Auto-sync error:", err));
    }
  };

  const handleDeleteChannel = (id: string) => {
    const filtered = channels.filter((c) => c.id !== id);
    setChannels(filtered);
    if (activeChannelId === id && filtered.length > 0) {
      setActiveChannelId(filtered[0].id);
    }
    if (supabaseConnected && supabaseTablesExist) {
      deleteChannelFromSupabase(id).catch(err => console.error("Auto-sync error:", err));
    }
  };

  // Handle Projects Additions/Updates
  const handleAddProject = () => {
    const nextNum = projects.length + 1;
    const fresh: VideoProject = {
      id: "proj-" + Date.now(),
      channelId: activeChannelId,
      title: `Nouvelle Vidéo ${nextNum}`,
      status: ProjectStatus.IDEE,
      mode: activeChannel?.defaultMode || WorkflowMode.IA_FACELESS,
      durationSeconds: 60,
      
      ideaPitch: "",
      ideaHook: "",
      ideaValidated: false,
      inspirationUrls: "",
      styleAnalysis: "",
      rawScript: "",
      scenes: [],
      musicBPM: 90,
      musicStyle: "",
      musicTracks: "",
      montageCheckedList: [],
      montageNotes: "",
      publishStatus: "Brouillon"
    };

    setProjects([...projects, fresh]);
    setActiveProjectId(fresh.id);
    setActiveStep(ProjectStatus.IDEE);
    // Clear sub States
    setBrainstormedIdeas([]);
    setImprovedScriptResult(null);

    if (supabaseConnected && supabaseTablesExist) {
      uploadProjectsToSupabase([fresh]).catch(err => console.error("Auto-sync error:", err));
    }
  };

  const handleUpdateActiveProjectField = (field: keyof VideoProject, value: any) => {
    if (!activeProject) return;
    const updated = { ...activeProject, [field]: value };
    setProjects(projects.map((p) => {
      if (p.id === activeProject.id) {
        return updated;
      }
      return p;
    }));
    if (supabaseConnected && supabaseTablesExist) {
      uploadProjectsToSupabase([updated]).catch(err => console.error("Auto-sync error:", err));
    }
  };

  const handleDeleteProject = (id: string) => {
    if (confirm("Voulez-vous vraiment supprimer ce projet vidéo ?")) {
      const filtered = projects.filter((p) => p.id !== id);
      setProjects(filtered);
      const remainingChannelProj = filtered.filter((p) => p.channelId === activeChannelId);
      if (remainingChannelProj.length > 0) {
        setActiveProjectId(remainingChannelProj[0].id);
      } else {
        setActiveProjectId("");
      }
      if (supabaseConnected && supabaseTablesExist) {
        deleteProjectFromSupabase(id).catch(err => console.error("Auto-sync error:", err));
      }
    }
  };

  // Trigger Gemini AI Brainstorming
  const triggerBrainstorm = async () => {
    setBrainstorming(true);
    setBrainstormError(null);
    setBrainstormedIdeas([]);

    try {
      const response = await fetch("/api/brainstorm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: activeChannel.name,
          niche: activeChannel.niche,
          contentType: activeChannel.contentType,
          platform: activeChannel.platform
        })
      });

      if (!response.ok) {
        throw new Error("La tentative de brainstorming via Gemini a échoué. Veuillez réessayer.");
      }

      const data = await response.json();
      if (data && data.ideas) {
        setBrainstormedIdeas(data.ideas);
      } else {
        throw new Error("Format d'idées incorrect reçu de l'intelligence artificielle.");
      }
    } catch (err: any) {
      console.error(err);
      setBrainstormError(err.message || "Impossible de contacter l'assistant de brainstorming.");
    } finally {
      setBrainstorming(false);
    }
  };

  // Apply Brainstormed Idea to Project
  const applyBrainstormedIdea = (idea: any) => {
    if (!activeProject) return;
    setProjects(projects.map((p) => {
      if (p.id === activeProject.id) {
        return {
          ...p,
          title: idea.title,
          ideaPitch: idea.pitch,
          ideaHook: idea.hook,
          ideaValidated: true
        };
      }
      return p;
    }));
    setBrainstormedIdeas([]);
  };

  // Trigger Gemini Script Optimizer
  const triggerScriptOptimizer = async () => {
    if (!activeProject || !activeProject.rawScript || activeProject.rawScript.trim().length < 10) {
      setScriptError("Veuillez rédiger au moins 10 caractères dans votre script brut ci-dessus avant de demander une optimisation.");
      return;
    }

    setImprovingScript(true);
    setScriptError(null);
    setImprovedScriptResult(null);

    try {
      const response = await fetch("/api/analyze-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          script: activeProject.rawScript,
          niche: activeChannel.niche,
          mode: activeProject.mode
        })
      });

      if (!response.ok) {
        throw new Error("L'optimisation du script par Gemini a échoué.");
      }

      const data = await response.json();
      if (data) {
        setImprovedScriptResult(data);
      } else {
        throw new Error("Aucun retour structuré reçu de l'IA.");
      }
    } catch (err: any) {
      console.error(err);
      setScriptError(err.message || "Erreur de connexion avec l'IA.");
    } finally {
      setImprovingScript(false);
    }
  };

  // Apply Improved script
  const applyImprovedScript = () => {
    if (!activeProject || !improvedScriptResult?.optimizedScript) return;
    handleUpdateActiveProjectField("rawScript", improvedScriptResult.optimizedScript);
    setImprovedScriptResult(null);
  };

  // Trigger Gemini Dynamic Prompt Builder
  const triggerAEPromptGenerator = async () => {
    if (!promptSubject || promptSubject.trim().length < 5) {
      setAePromptError("Veuillez saisir un sujet de départ d'au moins 5 caractères.");
      return;
    }

    setIsGeneratingAEPrompt(true);
    setAePromptError(null);
    setAiGeneratedAEPrompt("");

    try {
      const response = await fetch("/api/generate-aesthetic-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: promptSubject,
          style: promptStyle,
          framing: promptFraming,
          color: promptColor,
          lighting: promptLighting,
          channelVisualGuide: activeChannel.visualPromptGuide
        })
      });

      if (!response.ok) {
        throw new Error("La génération de prompt d'art par Gemini a échoué.");
      }

      const data = await response.json();
      if (data && data.optimizedPrompt) {
        setAiGeneratedAEPrompt(data.optimizedPrompt);
      } else {
        throw new Error("Aucun prompt artistique n'a été retourné par l'IA.");
      }
    } catch (err: any) {
      console.error(err);
      setAePromptError(err.message || "Erreur de connexion avec l'IA.");
    } finally {
      setIsGeneratingAEPrompt(false);
    }
  };

  // Build standard montage checklist
  const standardMontageTasks = [
    "Générer ou enregistrer la voix-off claire-obscure",
    "Télécharger les images d'après les cadrages du Storyboard",
    "Caler l'élément de suspense (transition ou silence) d'après la timeline acoustique",
    "Sous-titrer dynamiquement avec effets de couleur ou zoom (CapCut / Premiere)",
    "Étalonner l'ambiance colorimétrique globale (Vibe Rembrandt / Argentique)"
  ];

  const handleToggleMontageCheck = (task: string) => {
    if (!activeProject) return;
    const currentList = activeProject.montageCheckedList || [];
    const newList = currentList.includes(task)
      ? currentList.filter(t => t !== task)
      : [...currentList, task];
    handleUpdateActiveProjectField("montageCheckedList", newList);
  };

  // Generate built prompt text
  const getCompiledAestheticPrompt = () => {
    return `Subject: ${promptSubject}. Style: ${promptStyle}. Framing & Camera Angle: ${promptFraming}. Color Palette: ${promptColor}. Atmosphere & Lighting: ${promptLighting}. Clean render, cinematic, photorealistic texture, hyper-detailed, depth of field, masterpiece, 8k resolution.`;
  };

  const copyAestheticPromptToClipboard = () => {
    navigator.clipboard.writeText(getCompiledAestheticPrompt());
    setPromptCopyFeedback(true);
    setTimeout(() => {
      setPromptCopyFeedback(false);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-neutral-800 pb-20 font-sans selection:bg-indigo-600 selection:text-white">
      {/* Premium Apple Glassmorphism Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-neutral-200/80 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <img 
              src="/src/assets/images/fcopilot_logo_light_1780057291129.png" 
              alt="FCopilot Logo" 
              className="w-9 h-9 rounded-xl object-contain bg-white border border-neutral-200/70 shadow-3xs"
              referrerPolicy="no-referrer"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-mono tracking-wider text-indigo-650 bg-indigo-50 border border-indigo-100 font-bold px-1.5 py-0.5 rounded">
                  PRO v1.2
                </span>
              </div>
              <h1 className="text-sm font-black font-sans text-neutral-900 tracking-wider leading-none mt-0.5">
                FCopilot
              </h1>
            </div>
          </div>

          {/* Centered Navigation Pills (Apple Style UI) */}
          <div className="hidden md:flex items-center bg-neutral-100 p-1 rounded-full border border-neutral-200/80 shadow-3xs">
            <button
              onClick={() => setCurrentTab("projects")}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                currentTab === "projects"
                  ? "bg-white text-indigo-600 shadow-3xs border border-neutral-200/50"
                  : "text-neutral-500 hover:text-neutral-900"
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              Projets pipeline
            </button>
            <button
              onClick={() => setCurrentTab("bento")}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                currentTab === "bento"
                  ? "bg-white text-indigo-600 shadow-3xs border border-neutral-200/50"
                  : "text-neutral-500 hover:text-neutral-900"
              }`}
            >
              <Tv className="w-3.5 h-3.5" />
              Bento Hub Chaînes
            </button>
            <button
              onClick={() => setCurrentTab("matrix")}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                currentTab === "matrix"
                  ? "bg-white text-indigo-600 shadow-3xs border border-neutral-200/50"
                  : "text-neutral-500 hover:text-neutral-900"
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              Matrice Esthétique
            </button>
            <button
              onClick={() => setCurrentTab("handbook")}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-200 flex items-center gap-2 cursor-pointer ${
                currentTab === "handbook"
                  ? "bg-white text-indigo-600 shadow-3xs border border-neutral-200/50"
                  : "text-neutral-500 hover:text-neutral-900"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Guide & Secrets
            </button>
          </div>

          {/* Right Area: Workspace Context Bar */}
          <div className="flex items-center gap-3">
            {/* Supabase connection badge */}
            <button
              onClick={() => setShowSupabasePanel(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                supabaseConnected === true
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-105"
                  : supabaseConnected === false && isSupabaseConfigured()
                  ? "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-105"
                  : "bg-neutral-50 text-neutral-500 border-neutral-200 hover:bg-neutral-105"
              }`}
            >
              {supabaseSyncing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
              ) : supabaseConnected === true ? (
                <Cloud className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <CloudOff className="w-3.5 h-3.5 text-neutral-400" />
              )}
              <span className="hidden sm:inline">
                {supabaseConnected === true 
                  ? "Supabase Actif" 
                  : supabaseConnected === false && isSupabaseConfigured()
                  ? "Erreur Supabase" 
                  : "Supabase Cloud"}
              </span>
            </button>

            <div className="text-right hidden sm:block">
              <span className="text-[9px] font-mono font-bold uppercase text-neutral-400 block tracking-wider">
                Espace actif
              </span>
              <span className="text-xs font-bold text-neutral-800 block truncate max-w-[120px]">
                {activeChannel.name}
              </span>
            </div>
            
            <select
              value={activeChannelId}
              onChange={(e) => setActiveChannelId(e.target.value)}
              className="px-2.5 py-1.5 border border-neutral-200 rounded-lg text-xs bg-white font-bold text-neutral-700 focus:outline-none cursor-pointer hover:bg-neutral-50 shadow-3xs transition-colors"
            >
              {channels.map(ch => (
                <option key={ch.id} value={ch.id} className="bg-white text-neutral-800">
                  {ch.name}
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* Mobile Navigation Bar */}
        <div className="md:hidden flex items-center justify-around border-t border-neutral-200 bg-white py-2 px-4 shadow-sm">
          <button
            onClick={() => setCurrentTab("projects")}
            className={`flex flex-col items-center gap-1 text-[10px] font-extrabold ${
              currentTab === "projects" ? "text-indigo-650 font-bold" : "text-neutral-400"
            }`}
          >
            <Film className="w-4 h-4" />
            Workspace
          </button>
          <button
            onClick={() => setCurrentTab("bento")}
            className={`flex flex-col items-center gap-1 text-[10px] font-extrabold ${
              currentTab === "bento" ? "text-indigo-650 font-bold" : "text-neutral-400"
            }`}
          >
            <Tv className="w-4 h-4" />
            Chaînes
          </button>
          <button
            onClick={() => setCurrentTab("matrix")}
            className={`flex flex-col items-center gap-1 text-[10px] font-extrabold ${
              currentTab === "matrix" ? "text-indigo-650 font-bold" : "text-neutral-400"
            }`}
          >
            <Palette className="w-4 h-4" />
            Aesthetics
          </button>
          <button
            onClick={() => setCurrentTab("handbook")}
            className={`flex flex-col items-center gap-1 text-[10px] font-extrabold ${
              currentTab === "handbook" ? "text-indigo-650 font-bold" : "text-neutral-400"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Guide
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 mt-8">

        <AnimatePresence mode="wait">
          {/* TAB 1: WORKSPACE PROJECTS */}
          {currentTab === "projects" && (
            <motion.div
              key="projects"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Context Bar Selector & Creation actions */}
              <div className="bg-white border border-neutral-200/80 rounded-3xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-neutral-400 font-bold uppercase tracking-wider block">
                      Index de Production • {activeChannel.name}
                    </span>
                    <div className="flex items-center gap-2.5 mt-1">
                      {channelProjects.length > 0 ? (
                        <select
                          id="project-selector"
                          className="px-3 py-1.5 border border-neutral-200 rounded-xl text-sm bg-white font-bold text-neutral-800 focus:outline-none min-w-xs cursor-pointer shadow-3xs"
                          value={activeProjectId}
                          onChange={(e) => {
                            setActiveProjectId(e.target.value);
                            const sel = projects.find(p => p.id === e.target.value);
                            if (sel) setActiveStep(sel.status);
                          }}
                        >
                          {channelProjects.map((p) => (
                            <option key={p.id} value={p.id} className="bg-white text-neutral-800 font-semibold">
                              🎬 {p.title} ({p.publishStatus})
                            </option>
                          ))}
                        </select>
                      ) : (
                        <p className="text-xs text-neutral-500 italic">Aucune vidéo enregistrée sur cet espace.</p>
                      )}

                      {activeProject && (
                        <button
                          onClick={() => handleDeleteProject(activeProject.id)}
                          id="btn-delete-active-project"
                          className="p-2 text-neutral-500 hover:text-red-650 rounded-xl bg-white hover:bg-neutral-50 border border-neutral-200 hover:border-red-200 shadow-3xs transition-colors"
                          title="Supprimer ce projet vidéo"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={handleAddProject}
                    id="btn-new-project"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-indigo-650 hover:bg-indigo-550 rounded-xl transition-all shadow-xs cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Créer Nouveau Projet Vidéo
                  </button>
                </div>
              </div>

              {/* No channels projects available landing */}
              {channelProjects.length === 0 ? (
                <div className="bg-white border border-neutral-200/80 rounded-3xl p-16 text-center max-w-xl mx-auto space-y-5 shadow-xs">
                  <div className="w-14 h-14 bg-neutral-50 border border-neutral-200 rounded-full flex items-center justify-center mx-auto text-neutral-500 shadow-3xs">
                    <Film className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-neutral-900">Aucun projet actif sur cette chaîne</h3>
                    <p className="text-xs text-neutral-550 leading-relaxed max-w-sm mx-auto mt-2 font-medium">
                      Il est temps d'ouvrir l'encyclopédie ou de brainstormer un nouveau concept ! Cliquez ci-dessous pour initier votre première vidéo pour <strong>{activeChannel.name}</strong>.
                    </p>
                  </div>
                  <button
                    onClick={handleAddProject}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-550 text-white font-bold rounded-xl text-xs shadow-sm transition-all cursor-pointer"
                  >
                    Initier un Premier Projet
                  </button>
                </div>
              ) : (
                activeProject && (
                  <div className="space-y-6">
                    {/* Stepper Pipeline Progress */}
                    <ProjectStepper
                      currentStatus={activeStep}
                      onChangeStatus={(status) => {
                        setActiveStep(status);
                        handleUpdateActiveProjectField("status", status);
                      }}
                      mode={activeProject.mode}
                    />

                    {/* Step Panels */}
                    <div className="transition-all duration-300">
                      
                      {/* STAGE 1: IDEE */}
                      {activeStep === ProjectStatus.IDEE && (
                        <div id="step-panel-idee" className="bg-white border border-neutral-200/80 rounded-3xl shadow-xs p-6 space-y-6">
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-neutral-100 pb-4">
                            <div>
                              <h3 className="text-base font-bold text-neutral-900 flex items-center gap-2">
                                <ListTodo className="w-4 h-4 text-indigo-600" />
                                Étape 1 : Exploration & Cadrage du Concept
                              </h3>
                              <p className="text-xs text-neutral-500 mt-0.5">
                                Formulez le titre de travail, l'angle de curiosité et le "Hook". Usez de l'intelligence artificielle Gemini en cas de panne créative.
                              </p>
                            </div>

                            <button
                              onClick={triggerBrainstorm}
                              id="btn-ai-brainstorm"
                              disabled={brainstorming}
                              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-neutral-900 rounded-xl shadow-xs transition-all cursor-pointer"
                            >
                              {brainstorming ? (
                                <>
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  Recherche d'angles...
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-3.5 h-3.5" />
                                  Brainstormer via Gemini
                                </>
                              )}
                            </button>
                          </div>

                          {brainstormError && (
                            <div className="p-3.5 bg-red-50 border border-red-150 text-red-700 rounded-xl text-xs leading-relaxed font-semibold">
                              ❌ {brainstormError}
                            </div>
                          )}

                          {/* Brainstorm Result Cards */}
                          {brainstormedIdeas.length > 0 && (
                            <div className="bg-indigo-50/40 border border-indigo-100 rounded-2xl p-5 space-y-4">
                              <div className="flex items-center justify-between">
                                <h4 className="text-xs font-bold text-indigo-950 uppercase tracking-widest flex items-center gap-1.5 font-mono">
                                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                                  Sujets exclusifs préparés par Gemini
                                </h4>
                                <button
                                  onClick={() => setBrainstormedIdeas([])}
                                  className="text-xs font-bold text-indigo-700 hover:underline animate-none"
                                >
                                  Masquer
                                </button>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {brainstormedIdeas.map((idea, idx) => (
                                  <div
                                    key={idx}
                                    className="bg-white border border-indigo-100/50 p-4 rounded-xl shadow-2xs hover:border-indigo-300 transition-all flex flex-col justify-between"
                                  >
                                    <div className="space-y-2.5">
                                      <span className="text-[9px] font-mono text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded">
                                        Angle {idx + 1}
                                      </span>
                                      <h5 className="font-extrabold text-neutral-900 text-sm leading-tight">{idea.title}</h5>
                                      <p className="text-xs text-neutral-600 leading-relaxed">{idea.pitch}</p>
                                      <div className="text-xs bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-neutral-700">
                                        ⚡ <strong>Accroche:</strong> {idea.hook}
                                      </div>
                                      <div className="text-[10px] text-indigo-800 font-bold">🎯 Émotion: {idea.emotion}</div>
                                    </div>

                                    <button
                                      onClick={() => applyBrainstormedIdea(idea)}
                                      id={`btn-apply-idea-${idx}`}
                                      className="w-full mt-4 py-2 px-3 bg-indigo-600 hover:bg-neutral-900 text-white text-xs font-bold rounded-lg transition-all cursor-pointer shadow-xs"
                                    >
                                      Adopter ce concept
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="md:col-span-2 space-y-4">
                              <div>
                                <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2">Titre du projet</label>
                                <input
                                  type="text"
                                  className="w-full px-4 py-2.5 bg-white border border-neutral-250 rounded-xl text-sm font-semibold text-neutral-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                  value={activeProject.title}
                                  onChange={(e) => handleUpdateActiveProjectField("title", e.target.value)}
                                  placeholder="ex: Le trésor caché des Templiers et l'or maudit"
                                />
                              </div>

                              <div>
                                <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2">Concept et synopsis principal (Pitch)</label>
                                <textarea
                                  rows={3}
                                  className="w-full px-4 py-2.5 bg-white border border-neutral-250 rounded-xl text-sm leading-relaxed text-neutral-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                  value={activeProject.ideaPitch}
                                  onChange={(e) => handleUpdateActiveProjectField("ideaPitch", e.target.value)}
                                  placeholder="Décrivez ici de quoi parle cette vidéo historique ou factuelle en 2 phrases clés..."
                                />
                              </div>

                              <div>
                                <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2">L'Accroche initiale indispensable (Hook - les 3 premières secondes)</label>
                                <textarea
                                  rows={2}
                                  className="w-full px-4 py-2.5 bg-white border border-neutral-250 rounded-xl text-sm leading-relaxed text-neutral-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                  value={activeProject.ideaHook}
                                  onChange={(e) => handleUpdateActiveProjectField("ideaHook", e.target.value)}
                                  placeholder="Voici pourquoi ce que vous croyez sur l'or de Babylone est totalement faux..."
                                />
                              </div>
                            </div>

                            {/* Apple style parameters and state side panel */}
                            <div className="bg-neutral-50 border border-neutral-200/80 rounded-2xl p-5 flex flex-col justify-between">
                              <div className="space-y-4">
                                <h4 className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest border-b border-neutral-100 pb-2">
                                  Règles de Curation de l'idée
                                </h4>
                                <div className="space-y-2 text-xs leading-relaxed text-neutral-600 font-bold">
                                  <div className="flex gap-2">
                                    <span className="text-indigo-600">✔️</span>
                                    <span>La thématique est-elle ultra-spécifique ?</span>
                                  </div>
                                  <div className="flex gap-2">
                                    <span className="text-indigo-600">✔️</span>
                                    <span>L'accroche commence-t-elle par "Voici..." ou "C'est l'histoire de..." ?</span>
                                  </div>
                                  <div className="flex gap-2">
                                    <span className="text-indigo-600">✔️</span>
                                    <span>Théâtre de curiosité résolu en moins d'une minute ?</span>
                                  </div>
                                </div>
                              </div>

                              <div className="pt-6 border-t border-neutral-200 mt-4">
                                <label className="flex items-center gap-3 cursor-pointer bg-white p-3 rounded-xl border border-neutral-200 shadow-3xs hover:border-neutral-350 transition-all">
                                  <input
                                    type="checkbox"
                                    className="w-4.5 h-4.5 accent-indigo-600 rounded cursor-pointer"
                                    checked={activeProject.ideaValidated}
                                    onChange={(e) => handleUpdateActiveProjectField("ideaValidated", e.target.checked)}
                                  />
                                  <div>
                                    <span className="text-xs font-bold text-neutral-800 block">Concept validé</span>
                                    <span className="text-[10px] text-neutral-500 block font-semibold">Prêt pour l'étape d'inspiration</span>
                                  </div>
                                </label>
                              </div>
                            </div>
                          </div>

                          <div className="flex justify-end pt-4 border-t border-neutral-100">
                            <button
                              onClick={() => {
                                setActiveStep(ProjectStatus.INSPIRATION);
                                handleUpdateActiveProjectField("status", ProjectStatus.INSPIRATION);
                              }}
                              id="btn-next-step-1"
                              className="inline-flex items-center gap-1 py-1.5 px-4 bg-indigo-600 hover:bg-neutral-900 text-white font-bold rounded-xl text-xs hover:bg-indigo-550 transition-all cursor-pointer"
                            >
                              Étape suivante : Inspiration
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STAGE 2: INSPIRATION */}
                      {activeStep === ProjectStatus.INSPIRATION && (
                        <div id="step-panel-inspiration" className="bg-white border border-neutral-200/80 rounded-3xl shadow-xs p-6 space-y-6">
                          <div>
                            <h3 className="text-base font-bold text-neutral-900 flex items-center gap-1.5">
                              <TrendingUp className="w-4 h-4 text-pink-500" />
                              Étape 2 : Références de compilation & Inspirations esthétiques
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Consignez et de-compensez les URLs de vos concurrents à succès pour copier leurs transitions et leurs structures rythmiques.
                            </p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2">URLs de vidéos sources inspirantes</label>
                              <textarea
                                rows={2.5}
                                className="w-full px-4 py-2.5 border border-neutral-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-1 focus:ring-neutral-400 bg-neutral-50/55 leading-relaxed"
                                value={activeProject.inspirationUrls}
                                onChange={(e) => handleUpdateActiveProjectField("inspirationUrls", e.target.value)}
                                placeholder="https://www.youtube.com/shorts/XyZ123, https://www.tiktok.com/@creator/video/992..."
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2">Analyse structurelle et dynamique (Montage & Sons)</label>
                              <textarea
                                rows={4}
                                className="w-full px-4 py-2.5 border border-neutral-200 rounded-xl text-xs leading-relaxed focus:outline-none focus:ring-1 focus:ring-neutral-400 bg-neutral-50/55"
                                value={activeProject.styleAnalysis}
                                onChange={(e) => handleUpdateActiveProjectField("styleAnalysis", e.target.value)}
                                placeholder="Style: Zoom lent sur des bustes en pierre gréco-romains, voix grave dramatique ralentie, bruit de tonnerre assourdi..."
                              />
                            </div>
                          </div>

                          <div className="flex justify-between pt-4 border-t border-neutral-100">
                            <button
                              onClick={() => {
                                setActiveStep(ProjectStatus.IDEE);
                                handleUpdateActiveProjectField("status", ProjectStatus.IDEE);
                              }}
                              className="py-1.5 px-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-xl text-xs font-bold cursor-pointer"
                            >
                              Précédent
                            </button>
                            
                            <button
                              onClick={() => {
                                setActiveStep(ProjectStatus.SCRIPT);
                                handleUpdateActiveProjectField("status", ProjectStatus.SCRIPT);
                              }}
                              id="btn-next-step-2"
                              className="inline-flex items-center gap-1 py-1.5 px-4 bg-neutral-950 text-white font-bold rounded-xl text-xs hover:bg-neutral-800 cursor-pointer"
                            >
                              Étape suivante : Script
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STAGE 3: SCRIPT */}
                      {activeStep === ProjectStatus.SCRIPT && (
                        <div id="step-panel-script" className="bg-white border border-neutral-200/80 rounded-3xl shadow-xs p-6 space-y-6">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-100 pb-4">
                            <div>
                              <h3 className="text-base font-bold text-neutral-900 flex items-center gap-1.5">
                                <FileText className="w-4 h-4 text-blue-500" />
                                Étape 3 : Scénarisation de la Voix-Off & Rythme
                              </h3>
                              <p className="text-xs text-slate-500 mt-0.5">
                                Rédigez le texte parlé de votre voix narrative. Cliquez sur réécriture par l'IA pour maximiser l'intérêt dramatique par seconde.
                              </p>
                            </div>

                            <button
                              onClick={triggerScriptOptimizer}
                              id="btn-ai-optimize-script"
                              disabled={improvingScript}
                              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-neutral-950 rounded-xl transition-all cursor-pointer"
                            >
                              {improvingScript ? (
                                <>
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  Optimisation en cours...
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-3.5 h-3.5" />
                                  Optimiser via Gemini
                                </>
                              )}
                            </button>
                          </div>

                          {scriptError && (
                            <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs">
                              ⚠️ {scriptError}
                            </div>
                          )}

                          {/* Improved Script Display Box */}
                          {improvedScriptResult && (
                            <div className="bg-blue-50/50 border border-blue-200 rounded-2xl p-5 space-y-4">
                              <div className="flex items-center justify-between border-b border-blue-100 pb-2.5">
                                <h4 className="text-xs font-bold text-blue-950 uppercase tracking-widest flex items-center gap-1.5 font-mono">
                                  <Sparkles className="w-4 h-4 text-blue-650" />
                                  Modifications apportées par Gemini
                                </h4>
                                <button
                                  onClick={() => setImprovedScriptResult(null)}
                                  className="text-xs font-bold text-blue-700 hover:underline cursor-pointer"
                                >
                                  Masquer
                                </button>
                              </div>

                              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <div className="lg:col-span-2 space-y-3">
                                  <span className="text-[10px] font-bold text-blue-800 uppercase block mb-1">PROPOSITION DE SCRIPT RÉÉCRIT</span>
                                  <div className="bg-white p-4 rounded-xl border border-blue-100 text-xs font-mono whitespace-pre-wrap leading-relaxed text-slate-700 max-h-72 overflow-y-auto">
                                    {improvedScriptResult.optimizedScript}
                                  </div>

                                  <button
                                    onClick={applyImprovedScript}
                                    id="btn-apply-improved-script"
                                    className="w-full mt-2 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
                                  >
                                    Adopter cette réécriture (Remplace le script actuel)
                                  </button>
                                </div>

                                <div className="space-y-4 bg-white/70 p-4 rounded-xl border border-blue-100/50 text-xs">
                                  <div>
                                    <span className="font-bold text-blue-950 uppercase tracking-wider block mb-1">ÉVALUATION DE L'ACCROCHE</span>
                                    <p className="text-neutral-600 leading-relaxed bg-slate-50/80 p-2.5 rounded-lg border border-slate-100">
                                      {improvedScriptResult.hookEvaluation}
                                    </p>
                                  </div>

                                  <div>
                                    <span className="font-bold text-blue-950 uppercase tracking-wider block mb-1">ACCROCHE ALTERNATIVE SPÉCIALE</span>
                                    <p className="text-indigo-950 font-bold leading-relaxed bg-indigo-50/50 p-2.5 rounded-lg border border-indigo-100/60">
                                      "{improvedScriptResult.alternativeHook}"
                                    </p>
                                  </div>

                                  {improvedScriptResult.voiceoverTips && (
                                    <div>
                                      <span className="font-bold text-slate-800 uppercase tracking-wider block mb-1">CONSEILS DE VOIX-OFF</span>
                                      <ul className="list-disc pl-4 space-y-1 text-slate-650">
                                        {improvedScriptResult.voiceoverTips.map((tip, idx) => (
                                          <li key={idx}>{tip}</li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="md:col-span-2 space-y-2">
                              <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
                                Narration brute parlé
                              </label>
                              <textarea
                                rows={8}
                                className="w-full px-4 py-2.5 border border-neutral-200 rounded-xl text-xs font-mono leading-relaxed bg-neutral-50/55 focus:outline-none focus:ring-1 focus:ring-neutral-400"
                                value={activeProject.rawScript}
                                onChange={(e) => handleUpdateActiveProjectField("rawScript", e.target.value)}
                                placeholder="Il y a plus de 2000 ans, un pacte secret a changé le destin du globe..."
                              />
                            </div>

                            <div className="bg-neutral-50/60 rounded-xl p-5 border border-neutral-200/40 space-y-4 text-xs">
                              <h4 className="font-bold text-neutral-800 uppercase tracking-widest border-b border-neutral-200/40 pb-2">
                                Directives vocales de narration
                              </h4>
                              
                              <div>
                                <label className="block font-semibold text-neutral-600 mb-1">Consignes d'enregistrement (ex: Elevenlab/Voix-off)</label>
                                <textarea
                                  rows={3.5}
                                  className="w-full px-2.5 py-1.5 border border-neutral-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-neutral-300"
                                  value={activeProject.voiceoverDirection || ""}
                                  onChange={(e) => handleUpdateActiveProjectField("voiceoverDirection", e.target.value)}
                                  placeholder="Ton: lent, chuchoté et grave..."
                                />
                              </div>

                              <div className="p-3 bg-indigo-50/40 border border-indigo-100 rounded-lg text-[11px] leading-relaxed text-indigo-950 font-medium">
                                ℹ️ <strong>Règle d'Or:</strong> Économisez vos mots. Plus vous en dites moins, plus chaque syllabe résonne fort dans la tête du spectateur.
                              </div>
                            </div>
                          </div>

                          <div className="flex justify-between pt-4 border-t border-slate-100">
                            <button
                              onClick={() => {
                                setActiveStep(ProjectStatus.INSPIRATION);
                                handleUpdateActiveProjectField("status", ProjectStatus.INSPIRATION);
                              }}
                              className="py-1.5 px-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-xl text-xs font-bold cursor-pointer"
                            >
                              Précédent
                            </button>
                            
                            <button
                              onClick={() => {
                                setActiveStep(ProjectStatus.STORYBOARD);
                                handleUpdateActiveProjectField("status", ProjectStatus.STORYBOARD);
                              }}
                              id="btn-next-step-3"
                              className="inline-flex items-center gap-1 py-1.5 px-4 bg-neutral-950 text-white font-bold rounded-xl text-xs hover:bg-neutral-800 cursor-pointer"
                            >
                              Étape suivante : Storyboard
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STAGE 4: STORYBOARD */}
                      {activeStep === ProjectStatus.STORYBOARD && (
                        <div id="step-panel-storyboard" className="bg-white border border-neutral-200/80 rounded-3xl shadow-xs p-6 space-y-6">
                          <StoryboardTimeline
                            scenes={activeProject.scenes || []}
                            onUpdateScenes={(updated) => handleUpdateActiveProjectField("scenes", updated)}
                            rawScript={activeProject.rawScript}
                          />

                          <div className="flex justify-between pt-4 border-t border-neutral-100">
                            <button
                              onClick={() => {
                                setActiveStep(ProjectStatus.SCRIPT);
                                handleUpdateActiveProjectField("status", ProjectStatus.SCRIPT);
                              }}
                              className="py-1.5 px-3 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-xl text-xs font-bold cursor-pointer"
                            >
                              Précédent
                            </button>
                            
                            <button
                              onClick={() => {
                                setActiveStep(ProjectStatus.MUSIQUE);
                                handleUpdateActiveProjectField("status", ProjectStatus.MUSIQUE);
                              }}
                              id="btn-next-step-4"
                              className="inline-flex items-center gap-1 py-1.5 px-4 bg-neutral-950 text-white font-bold rounded-xl text-xs hover:bg-neutral-800 cursor-pointer"
                            >
                              Étape suivante : Musique
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STAGE 5: MUSIQUE */}
                      {activeStep === ProjectStatus.MUSIQUE && (
                        <div id="step-panel-musique" className="space-y-6">
                          <MusicTimeline
                            musicBPM={activeProject.musicBPM || 90}
                            musicStyle={activeProject.musicStyle || ""}
                            musicTracks={activeProject.musicTracks || ""}
                            onUpdateMusicFields={(fields) => {
                              Object.entries(fields).forEach(([key, val]) => {
                                handleUpdateActiveProjectField(key as any, val);
                              });
                            }}
                            sceneCount={activeProject.scenes?.length || 0}
                          />

                          <div className="bg-white border border-neutral-200/60 rounded-3xl p-5 flex justify-between shadow-xs">
                            <button
                              onClick={() => {
                                setActiveStep(ProjectStatus.STORYBOARD);
                                handleUpdateActiveProjectField("status", ProjectStatus.STORYBOARD);
                              }}
                              className="py-1.5 px-3 bg-neutral-105 hover:bg-neutral-200 text-neutral-700 rounded-xl text-xs font-bold cursor-pointer"
                            >
                              Précédent
                            </button>
                            
                            <button
                              onClick={() => {
                                setActiveStep(ProjectStatus.MONTAGE);
                                handleUpdateActiveProjectField("status", ProjectStatus.MONTAGE);
                              }}
                              id="btn-next-step-5"
                              className="inline-flex items-center gap-1 py-1.5 px-4 bg-neutral-950 text-white font-bold rounded-xl text-xs hover:bg-neutral-800 cursor-pointer"
                            >
                              Étape suivante : Montage
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STAGE 6: MONTAGE */}
                      {activeStep === ProjectStatus.MONTAGE && (
                        <div id="step-panel-montage" className="bg-white border border-neutral-200/80 rounded-3xl shadow-xs p-6 space-y-6">
                          <div>
                            <h3 className="text-base font-bold text-neutral-900 flex items-center gap-1.5">
                              <Film className="w-4 h-4 text-emerald-500" />
                              Étape 6 : Plan de Montage & Instructions de Production
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Utilisez vos outils externes (CapCut, Premiere, AfterEffects) pour matérialiser vos designs d'après nos guides.
                            </p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                            <div className="md:col-span-7 space-y-4">
                              <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">Checklist qualité à valider</span>
                              
                              <div className="space-y-2">
                                {standardMontageTasks.map((task, idx) => {
                                  const isChecked = (activeProject.montageCheckedList || []).includes(task);
                                  return (
                                    <button
                                      key={idx}
                                      id={`montage-task-${idx}`}
                                      onClick={() => handleToggleMontageCheck(task)}
                                      className={`w-full flex items-center justify-between text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                                        isChecked
                                          ? "bg-emerald-50/50 border-emerald-200 text-neutral-750"
                                          : "bg-neutral-50/30 border-neutral-200/80 text-neutral-700 hover:border-neutral-350"
                                      }`}
                                    >
                                      <span className={`text-xs ${isChecked ? "line-through text-neutral-400 font-semibold" : "font-semibold text-neutral-800"}`}>{task}</span>
                                      <div className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all shrink-0 ${
                                        isChecked ? "bg-emerald-600 border-emerald-600 text-white" : "bg-white border-neutral-200/80"
                                      }`}>
                                        {isChecked && <Check className="w-3 h-3" />}
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="md:col-span-5 space-y-4 bg-neutral-50/60 p-5 rounded-2xl border border-neutral-200/40">
                              <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">Réglages d'étalonnage & d'effets visuels</span>
                              <textarea
                                rows={6}
                                className="w-full px-3 py-2.5 border border-neutral-200 rounded-xl text-xs bg-white focus:outline-none focus:ring-1 focus:ring-neutral-450"
                                value={activeProject.montageNotes || ""}
                                onChange={(e) => handleUpdateActiveProjectField("montageNotes", e.target.value)}
                                placeholder="ex: Effet flou de mouvement de 25% réglé sous CapCut pour donner de la profondeur d'action..."
                              />
                            </div>
                          </div>

                          <div className="flex justify-between pt-4 border-t border-slate-100">
                            <button
                              onClick={() => {
                                setActiveStep(ProjectStatus.MUSIQUE);
                                handleUpdateActiveProjectField("status", ProjectStatus.MUSIQUE);
                              }}
                              className="py-1.5 px-3 bg-neutral-105 hover:bg-neutral-200 text-neutral-700 rounded-xl text-xs font-bold cursor-pointer"
                            >
                              Précédent
                            </button>
                            
                            <button
                              onClick={() => {
                                setActiveStep(ProjectStatus.SEO);
                                handleUpdateActiveProjectField("status", ProjectStatus.SEO);
                              }}
                              id="btn-next-step-6"
                              className="inline-flex items-center gap-1 py-1.5 px-4 bg-neutral-950 text-white font-bold rounded-xl text-xs hover:bg-neutral-800 cursor-pointer"
                            >
                              Étape suivante : SEO
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STAGE 7: SEO */}
                      {activeStep === ProjectStatus.SEO && (
                        <div id="step-panel-seo" className="space-y-6">
                          <SEOModule
                            seoTitleOptions={activeProject.seoTitleOptions}
                            seoDescription={activeProject.seoDescription}
                            seoTags={activeProject.seoTags}
                            seoThumbnailConcept={activeProject.seoThumbnailConcept}
                            seoConformityAlerts={activeProject.seoConformityAlerts}
                            onUpdateSEOFields={(fields) => {
                              Object.entries(fields).forEach(([key, val]) => {
                                handleUpdateActiveProjectField(key as any, val);
                              });
                            }}
                            projectTitle={activeProject.title}
                            rawScript={activeProject.rawScript}
                            niche={activeChannel.niche}
                            platform={activeChannel.platform}
                          />

                          <div className="bg-white border border-neutral-200/60 rounded-3xl p-5 flex justify-between shadow-xs">
                            <button
                              onClick={() => {
                                setActiveStep(ProjectStatus.MONTAGE);
                                handleUpdateActiveProjectField("status", ProjectStatus.MONTAGE);
                              }}
                              className="py-1.5 px-3 bg-neutral-105 hover:bg-neutral-200 text-neutral-700 rounded-xl text-xs font-bold cursor-pointer"
                            >
                              Précédent
                            </button>
                            
                            <button
                              onClick={() => {
                                setActiveStep(ProjectStatus.PLANIFICATION);
                                handleUpdateActiveProjectField("status", ProjectStatus.PLANIFICATION);
                              }}
                              id="btn-next-step-7"
                              className="inline-flex items-center gap-1 py-1.5 px-4 bg-neutral-950 text-white font-bold rounded-xl text-xs hover:bg-neutral-800 cursor-pointer"
                            >
                              Étape suivante : Planification
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STAGE 8: PLANIFICATION */}
                      {activeStep === ProjectStatus.PLANIFICATION && (
                        <div id="step-panel-planification" className="bg-white border border-neutral-200/80 rounded-3xl shadow-xs p-6 space-y-6">
                          <div>
                            <h3 className="text-base font-bold text-neutral-900 flex items-center gap-1.5">
                              <Calendar className="w-4 h-4 text-purple-600" />
                              Étape 8 : Planification de Publication & Logistique
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Indiquez le ciblage de date finale et le statut d'acheminement de la vidéo par rapport aux algorithmes.
                            </p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                              <div>
                                <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2">Date d'envoi programmée</label>
                                <input
                                  type="date"
                                  className="px-4 py-2 border border-neutral-200 rounded-xl text-xs bg-neutral-50/55 focus:outline-none focus:ring-1 focus:ring-neutral-400 w-full font-semibold"
                                  value={activeProject.scheduledDate || ""}
                                  onChange={(e) => handleUpdateActiveProjectField("scheduledDate", e.target.value)}
                                />
                              </div>

                              <div>
                                <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2">Statut de la version</label>
                                <select
                                  className="px-4 py-2 border border-neutral-200 rounded-xl text-xs bg-white focus:outline-none focus:ring-1 focus:ring-neutral-400 w-full font-bold cursor-pointer font-semibold text-neutral-800"
                                  value={activeProject.publishStatus}
                                  onChange={(e) => handleUpdateActiveProjectField("publishStatus", e.target.value)}
                                >
                                  <option value="Brouillon">Brouillon (En cours d'écriture)</option>
                                  <option value="Programmé">Programmé (Publication différée programmée)</option>
                                  <option value="Publié">Publié / En Ligne (Succès enregistré)</option>
                                </select>
                              </div>
                            </div>

                            {/* Luxury confirmation card */}
                            <div className="bg-indigo-50/40 text-neutral-850 rounded-2xl p-5 border border-indigo-100 flex flex-col justify-between shadow-2xs">
                              <div className="space-y-2">
                                <span className="text-[9px] font-mono tracking-widest text-indigo-600 uppercase block font-bold">LANCEMENT</span>
                                <h4 className="text-sm font-black text-indigo-950 tracking-tight">Votre projet faceless est aligné avec la science de rétention.</h4>
                                <p className="text-xs text-neutral-600 leading-relaxed font-sans font-medium">
                                  Chaque étape a été structurée méthodiquement. En suivant cette rigueur, vous donnez aux algorithmes de recommandation (YouTube/TikTok) toutes les métriques de base pour pousser votre contenu.
                                </p>
                              </div>

                              <div className="pt-4 border-t border-indigo-100 flex items-center gap-2 mt-4">
                                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                                <span className="text-[11px] font-bold text-neutral-700">Fichier de découpe de publication validé.</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex justify-between pt-4 border-t border-neutral-100">
                            <button
                              onClick={() => {
                                setActiveStep(ProjectStatus.SEO);
                                handleUpdateActiveProjectField("status", ProjectStatus.SEO);
                              }}
                              className="py-1.5 px-3 bg-neutral-105 hover:bg-neutral-200 text-neutral-700 rounded-xl text-xs font-bold cursor-pointer"
                            >
                              Précédent
                            </button>
                            
                            <span className="text-xs text-neutral-400 italic flex items-center">
                              Rapport généré prêt à l'exportation.
                            </span>
                          </div>
                        </div>
                      )}

                    </div>
                  </div>
                )
              )}
            </motion.div>
          )}

          {/* TAB 2: BENTO HUB CHAÎNES */}
          {currentTab === "bento" && (
            <motion.div
              key="bento"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Premium Bento Grid Panel */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Card 1: Total spaces */}
                <div className="bg-white border border-neutral-200/80 p-5 rounded-3xl shadow-3xs flex flex-col justify-between">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono tracking-wider font-bold uppercase text-neutral-400">Canaux Pilotés</span>
                    <Tv className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div className="mt-4">
                    <h4 className="text-3xl font-black text-neutral-900 tracking-tight">{channels.length}</h4>
                    <p className="text-[11px] text-neutral-500 mt-1 font-semibold">Espaces de marques distincts</p>
                  </div>
                </div>

                {/* Card 2: Videos active counts */}
                <div className="bg-white border border-neutral-200/80 p-5 rounded-3xl shadow-3xs flex flex-col justify-between">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono tracking-wider font-bold uppercase text-neutral-400">Total Projets</span>
                    <Film className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="mt-4">
                    <h4 className="text-3xl font-black text-neutral-900 tracking-tight">{projects.length}</h4>
                    <p className="text-[11px] text-neutral-500 mt-1 font-semibold">Vidéos initiées au total</p>
                  </div>
                </div>

                {/* Card 3: Formats Dominant */}
                <div className="bg-white border border-neutral-200/80 p-5 rounded-3xl shadow-3xs flex flex-col justify-between">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono tracking-wider font-bold uppercase text-neutral-400">Format Actuel</span>
                    <Activity className="w-4 h-4 text-pink-500" />
                  </div>
                  <div className="mt-4">
                    <h4 className="text-lg font-black text-neutral-900 truncate tracking-tight">{activeChannel.platform}</h4>
                    <p className="text-[11px] text-neutral-500 mt-2 font-semibold">Format prioritaire ciblé</p>
                  </div>
                </div>

                {/* Card 4: Curated prompt metrics */}
                <div className="bg-white border border-neutral-200/80 p-5 rounded-3xl shadow-3xs flex flex-col justify-between">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono tracking-wider font-bold uppercase text-neutral-400">Thématique act.</span>
                    <Sparkles className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className="mt-4">
                    <h4 className="text-lg font-black text-neutral-900 truncate tracking-tight">{activeChannel.niche}</h4>
                    <p className="text-[11px] text-neutral-500 mt-2 font-semibold">Secteur éditorial identifié</p>
                  </div>
                </div>

              </div>

              {/* Channel Manager Content integration */}
              <ChannelManager
                channels={channels}
                activeChannelId={activeChannelId}
                onSelectChannel={(id) => setActiveChannelId(id)}
                onAddChannel={handleAddChannel}
                onUpdateChannel={handleUpdateChannel}
                onDeleteChannel={handleDeleteChannel}
              />
            </motion.div>
          )}

          {/* TAB 3: ESTHETIQUE MATRIX PROMPT BUILDER */}
          {currentTab === "matrix" && (
            <motion.div
              key="matrix"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              
              <div className="bg-white border border-neutral-200/80 rounded-3xl p-6 shadow-xs space-y-6">
                <div>
                  <h3 className="text-base font-bold text-neutral-900 flex items-center gap-2">
                    <Palette className="w-4 h-4 text-purple-650" />
                    Créateur de Prompts Midjourney & Leonardo pour {activeChannel.name}
                  </h3>
                  <p className="text-xs text-neutral-500 mt-1">
                    Générez instantanément des descriptions graphiques anglaises d'une précision artistique extrême pour concevoir vos images de story-boards et de fonds vidéos faceless.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  
                  {/* Prompt variables controllers */}
                  <div className="md:col-span-5 space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2">
                        Sujet Principal de l'Image
                      </label>
                      <input
                        type="text"
                        className="w-full px-3.5 py-2 bg-white border border-neutral-200 rounded-xl text-xs text-neutral-800 font-semibold focus:outline-none focus:ring-1 focus:ring-purple-400"
                        value={promptSubject}
                        onChange={(e) => setPromptSubject(e.target.value)}
                        placeholder="Ex: Une statue d'empereur romain brisée..."
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2">
                        Style Artistique Référencé
                      </label>
                      <select
                        className="w-full px-3.5 py-2 bg-white border border-neutral-200 rounded-xl text-xs text-neutral-800 focus:outline-none focus:ring-1 focus:ring-purple-400 font-semibold cursor-pointer"
                        value={promptStyle}
                        onChange={(e) => setPromptStyle(e.target.value)}
                      >
                        <option value="Peinture Caravagesque, Chiaroscuro dramatique" className="bg-white text-neutral-800">Peinture Caravagesque (Chiaroscuro Obscur)</option>
                        <option value="Cinématique Réaliste ultra-détaillé style film 35mm" className="bg-white text-neutral-800">Cinéma Réaliste ultra-détaillé (Analogique 35mm)</option>
                        <option value="Dessin Retro noir et blanc gravure ancienne" className="bg-white text-neutral-800">Dessin Noir et Blanc Rétro (Gravure)</option>
                        <option value="Style Cyberpunk rétro-futuriste néon glow" className="bg-white text-neutral-800">Cyberpunk néon (Glow contrasté)</option>
                        <option value="Rendu Unreal Engine 5 photoréaliste volumétrique" className="bg-white text-neutral-800">Rendu Photoréaliste 3D (Unreal Engine 5)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2">
                        Cadrage & Angle Caméra
                      </label>
                      <select
                        className="w-full px-3 py-2 bg-white border border-neutral-200 rounded-xl text-xs text-neutral-800 focus:outline-none focus:ring-1 focus:ring-purple-400 font-semibold cursor-pointer"
                        value={promptFraming}
                        onChange={(e) => setPromptFraming(e.target.value)}
                      >
                        <option value="Plan moyen classique, niveau des yeux" className="bg-white text-neutral-800">Plan Moyen classique (Niveau yeux)</option>
                        <option value="Contre-plongée dramatique imposante" className="bg-white text-neutral-800">Contre-plongée (Dramatique & Imposant)</option>
                        <option value="Plan serré macro ultra-détaillé" className="bg-white text-neutral-800">Macro serré (Détails infinis)</option>
                        <option value="Plan large de drone à vol d'oiseau" className="bg-white text-neutral-800">Plan large aérien (Drone majestueux)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2">
                        Palette De Couleurs
                      </label>
                      <select
                        className="w-full px-3 py-2 bg-white border border-neutral-200 rounded-xl text-xs text-neutral-800 focus:outline-none focus:ring-1 focus:ring-purple-400 font-semibold cursor-pointer"
                        value={promptColor}
                        onChange={(e) => setPromptColor(e.target.value)}
                      >
                        <option value="Tonalités ambrées claires et bleu nuit de mystère" className="bg-white text-neutral-800">Ambré chaud & Bleu nuit (Mystérieux)</option>
                        <option value="Filtre de couleur ambrée et sépia nostalgique" className="bg-white text-neutral-800">Sépia & Teinte nostalgique ancienne</option>
                        <option value="Néon saturé magenta, cyan et pourpre électrique" className="bg-white text-neutral-800">Néon saturé (Cyberpunk électrique)</option>
                        <option value="Monochrome noir et blanc métallique" className="bg-white text-neutral-800">Noir & Blanc argentique (Gothique sombre)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2">
                        Atmosphère & Éclairage
                      </label>
                      <select
                        className="w-full px-3 py-2 bg-white border border-neutral-200 rounded-xl text-xs text-neutral-800 focus:outline-none focus:ring-1 focus:ring-purple-400 font-semibold cursor-pointer"
                        value={promptLighting}
                        onChange={(e) => setPromptLighting(e.target.value)}
                      >
                        <option value="Brume volumétrique épaisse, lumière mystique divine" className="bg-white text-neutral-800">Lumière Mystique (Brume épaisse)</option>
                        <option value="Ombres Chiaroscuro extrêmes, faisceau solitaire" className="bg-white text-neutral-800">Chiaroscuro Caravagesque (Faisceau solitaire)</option>
                        <option value="Lumière du jour tamisée rasante de fin d'après-midi" className="bg-white text-neutral-800">Lumière dorée rasante (Fin d'après-midi)</option>
                        <option value="Brouillard volumétrique épais avec rétroéclairage fort" className="bg-white text-neutral-800">Brouillard dense (Rétroéclairage glauque)</option>
                      </select>
                    </div>

                  </div>

                  {/* Render copy block output card */}
                  <div className="md:col-span-7 flex flex-col justify-between bg-neutral-50 p-5 rounded-2xl border border-neutral-200/80">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono tracking-widest text-[#5C5C70] block font-bold">PROMPT ANGLAIS DE STYLE GÉNÉRÉ</span>
                        
                        <button
                          onClick={triggerAEPromptGenerator}
                          disabled={isGeneratingAEPrompt}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-650 hover:text-indigo-950 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-all border border-indigo-100 disabled:opacity-50 cursor-pointer"
                        >
                          {isGeneratingAEPrompt ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              Stylisation Gemini...
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3.5 h-3.5" />
                              Magnifier via Gemini AI
                            </>
                          )}
                        </button>
                      </div>

                      {aePromptError && (
                        <div className="p-3 bg-red-55/10 border border-red-200 text-red-700 rounded-lg text-xs font-semibold leading-relaxed">
                          ⚠️ {aePromptError}
                        </div>
                      )}

                      {aiGeneratedAEPrompt ? (
                        <div className="space-y-3">
                          <span className="text-[9px] font-bold text-indigo-650 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded tracking-wide font-mono">
                            ⚡ DESSINÉ PAR GEMINI AVEC LA DIRECTION DE LA CHAÎNE :
                          </span>
                          <div className="bg-slate-900 text-[#C6D0F5] p-4 rounded-xl border border-neutral-800 font-mono text-xs leading-relaxed min-h-36 select-all whitespace-pre-wrap font-semibold shadow-inner">
                            {aiGeneratedAEPrompt}
                          </div>
                          
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(aiGeneratedAEPrompt);
                              setPromptCopyFeedback(true);
                              setTimeout(() => setPromptCopyFeedback(false), 2000);
                            }}
                            className={`w-full py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                              promptCopyFeedback ? "bg-emerald-650 text-white" : "bg-neutral-800 hover:bg-neutral-900 text-white"
                            }`}
                          >
                            {promptCopyFeedback ? (
                              <>
                                <Check className="w-4 h-4" /> Copié !
                              </>
                            ) : (
                              <>
                                <Copy className="w-4 h-4" /> Copier le prompt IA optimisé
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => setAiGeneratedAEPrompt("")}
                            className="text-neutral-500 hover:text-neutral-700 text-[10px] font-bold text-left block"
                          >
                            ← Revenir au prompt structuré standard
                          </button>
                        </div>
                      ) : (
                        <div className="bg-white p-4 rounded-xl border border-neutral-200 font-mono text-xs leading-relaxed text-neutral-800 min-h-36 select-all whitespace-pre-wrap font-semibold">
                          {getCompiledAestheticPrompt()}
                        </div>
                      )}

                      <p className="text-[11px] text-neutral-550 leading-relaxed font-sans font-medium">
                        💡 <strong>Astuce de photographe:</strong> Copiez ce prompt dans Midjourney v6 ou Leonardo.ai XL avec le mode "Photo Real" activé pour obtenir d'incroyables visuels historiques ou documentaires très sombres et mystérieux.
                      </p>
                    </div>

                    {!aiGeneratedAEPrompt && (
                      <button
                        onClick={copyAestheticPromptToClipboard}
                        className={`mt-6 w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                          promptCopyFeedback
                            ? "bg-emerald-650 text-white"
                            : "bg-purple-650 hover:bg-purple-550 text-white shadow-sm"
                        }`}
                      >
                        {promptCopyFeedback ? (
                          <>
                            <Check className="w-4 h-4" />
                            Prompt copié avec succès !
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            Copier le prompt de style
                          </>
                        )}
                      </button>
                    )}
                  </div>

                </div>
              </div>

              {/* Aesthetic and Acoustic references matrices display per channel */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Visual direction references summary block */}
                <div className="bg-white border border-neutral-200/80 rounded-3xl p-6 shadow-xs space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-600 flex items-center gap-1.5 font-mono">
                    <Sparkles className="w-4 h-4 text-purple-650" /> Style de référence - {activeChannel.name}
                  </h4>
                  <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 text-xs text-neutral-700 leading-relaxed whitespace-pre-line font-semibold min-h-24">
                    {activeChannel.visualPromptGuide || "Aucune consigne stylistique enregistrée."}
                  </div>
                  <p className="text-[11px] text-neutral-500 italic">
                    Modifiable depuis l'onglet "Bento Hub Chaînes" en éditant la configuration de la chaîne.
                  </p>
                </div>

                {/* Acoustic guidelines matrix block */}
                <div className="bg-white border border-neutral-200/80 rounded-3xl p-6 shadow-xs space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-600 flex items-center gap-1.5 font-mono">
                    🎵 Cible acoustique - {activeChannel.name}
                  </h4>
                  <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 text-xs text-neutral-750 leading-relaxed italic min-h-24 font-semibold">
                    {activeChannel.soundAmbiance || "Aucune consigne acoustique enregistrée."}
                  </div>
                  <p className="text-[11px] font-bold text-indigo-650 bg-indigo-50/55 px-2.5 py-1 rounded border border-indigo-100 inline-block">
                    BPM moyen recommandé : {activeProject?.musicBPM || 90} BPM.
                  </p>
                </div>

              </div>
            </motion.div>
          )}

          {/* TAB 4: SECRETS CREATOR HANDBOOK */}
          {currentTab === "handbook" && (
            <motion.div
              key="handbook"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              
              {/* Core Guide Block */}
              <div className="bg-white border border-neutral-200/80 rounded-3xl p-6 shadow-xs space-y-6">
                <div>
                  <h3 className="text-base font-bold text-neutral-900 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-indigo-600" />
                    Secrets Éditoriaux des Créateurs Faceless
                  </h3>
                  <p className="text-xs text-neutral-500 mt-1">
                    La réussite d'une œuvre faceless ne doit rien au hasard. Appliquez scrupuleusement ces règles pour piloter des taux de rétention astronomiques.
                  </p>
                </div>

                {/* Comparison Matrix Table */}
                <div className="overflow-x-auto rounded-xl border border-neutral-200 shadow-3xs">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-500 font-mono font-bold">
                        <th className="p-3">Critères</th>
                        <th className="p-3">Mode 1 — Cinéma Pur</th>
                        <th className="p-3">Mode 2 — Repost Organisé</th>
                        <th className="p-3 text-indigo-655 bg-indigo-50/70">Mode 3 — IA Faceless (Cible)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200 font-semibold text-neutral-700">
                      <tr>
                        <td className="p-3 font-bold bg-neutral-50/50 text-neutral-500">Source rushes</td>
                        <td className="p-3">Tournage de terrain, caméras réelles</td>
                        <td className="p-3">Extraits d'interviews, podcasts coupés</td>
                        <td className="p-3 text-indigo-650 bg-indigo-50/30 font-semibold">Génération d'images (Midjourney/Leonardo) + zooms</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold bg-neutral-50/50 text-neutral-500">Voix-off</td>
                        <td className="p-3">Micro professionnel humain</td>
                        <td className="p-3">Voix d'origine conservée d'un célèbre podcast</td>
                        <td className="p-3 text-indigo-650 bg-indigo-50/30 font-semibold">ElevenLabs optimisé (Grave, ton feutré)</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold bg-neutral-50/50 text-neutral-500">Cadence transitions</td>
                        <td className="p-3">4.0 à 6.5 secondes</td>
                        <td className="p-3">1.5 à 2.0 secondes (Très rapide)</td>
                        <td className="p-3 text-indigo-650 bg-indigo-50/30 font-semibold">2.0 à 2.5 secondes par cadrage</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold bg-neutral-50/50 text-neutral-500">Temps de montage</td>
                        <td className="p-3">De 8 à 24 heures</td>
                        <td className="p-3">Moins d'une heure</td>
                        <td className="p-3 text-indigo-650 bg-indigo-50/30 font-semibold">De 1 à 3 heures (Ratio optimal)</td>
                      </tr>
                      <tr>
                        <td className="p-3 font-bold bg-neutral-50/50 text-neutral-500">Rapport de force</td>
                        <td className="p-3">Artistique extrême, lent à l'échelle</td>
                        <td className="p-3">Rapide mais sujet à copyright fréquent</td>
                        <td className="p-3 text-indigo-700 bg-indigo-50/45 font-bold">100% libre de droit, monétisable et automatisable</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Algorithmic curation guidelines cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                  
                  {/* Rule 1: The rule of 3s */}
                  <div className="bg-neutral-50 border border-neutral-200 p-4 rounded-2xl space-y-2 shadow-3xs">
                    <div className="w-7 h-7 rounded-lg bg-neutral-200 text-neutral-700 flex items-center justify-center font-mono font-bold text-xs">
                      1
                    </div>
                    <h4 className="font-extrabold text-neutral-900 text-xs">La Règle d'or du Hook (3 secondes)</h4>
                    <p className="text-[11px] text-neutral-600 leading-relaxed font-semibold">
                      Ne dites jamais de quoi parle la vidéo de façon explicite. Attisez le vide ! Entamez par : <em>"Ce que l'on vous a caché sur..."</em> ou <em>"Voici l'objet le plus damné de..."</em>.
                    </p>
                  </div>

                  {/* Rule 2: Legend framing */}
                  <div className="bg-neutral-50 border border-neutral-200 p-4 rounded-2xl space-y-2 shadow-3xs">
                    <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-750 flex items-center justify-center font-mono font-bold text-xs">
                      2
                    </div>
                    <h4 className="font-extrabold text-neutral-900 text-xs">Axe de sécurité sous-titres</h4>
                    <p className="text-[11px] text-neutral-600 leading-relaxed font-semibold">
                      Centre de l'écran ou légèrement au-dessus du tiers inférieur. Ne dépassez jamais 2 ou 3 mots par affichage de texte à l'écran. Utilisez la police d'accentuation jaune foudroyante.
                    </p>
                  </div>

                  {/* Rule 3: Contrast and Silence */}
                  <div className="bg-neutral-50 border border-neutral-200 p-4 rounded-2xl space-y-2 shadow-3xs">
                    <div className="w-7 h-7 rounded-lg bg-pink-100 text-pink-700 flex items-center justify-center font-mono font-bold text-xs">
                      3
                    </div>
                    <h4 className="font-extrabold text-neutral-900 text-xs">Les silences narratifs</h4>
                    <p className="text-[11px] text-neutral-600 leading-relaxed font-semibold">
                      Créez un micro-silence d'un dixième de seconde juste avant la révélation choc de la vidéo. Cela force l'oreille humaine à se concentrer pour capter la suite directe !
                    </p>
                  </div>

                </div>

                {/* Software stack references */}
                <div className="pt-4 border-t border-neutral-200">
                  <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-widest font-mono mb-3">La Suite Logicielle Recommandée des Spécialistes</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="bg-neutral-50 border p-3 rounded-xl border-neutral-250 text-center space-y-1">
                      <span className="font-bold text-neutral-900 text-xs block">ElevenLabs</span>
                      <span className="text-[10px] text-neutral-500 block font-semibold">Synthèse de voix hyper-réaliste</span>
                    </div>
                    <div className="bg-neutral-50 border p-3 rounded-xl border-neutral-250 text-center space-y-1">
                      <span className="font-bold text-neutral-900 text-xs block">Midjourney v6</span>
                      <span className="text-[10px] text-neutral-500 block font-semibold">Génération d'images d'art</span>
                    </div>
                    <div className="bg-neutral-50 border p-3 rounded-xl border-neutral-250 text-center space-y-1">
                      <span className="font-bold text-neutral-900 text-xs block">CapCut / Premiere</span>
                      <span className="text-[10px] text-neutral-500 block font-semibold">Montage & Sous-titrage rapide</span>
                    </div>
                    <div className="bg-neutral-50 border p-3 rounded-xl border-neutral-250 text-center space-y-1">
                      <span className="font-bold text-neutral-950 text-xs block">FCopilot</span>
                      <span className="text-[10px] text-neutral-500 block font-semibold">Management des sprints</span>
                    </div>
                  </div>
                </div>

                {/* Algorithmic Retention & Virality Simulator Widget */}
                <div className="pt-6 border-t border-neutral-200 space-y-6">
                  <div>
                    <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-widest font-mono flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
                      Simulateur Interactif de Rétention & Viralité (Algorithme)
                    </h4>
                    <p className="text-[11px] text-neutral-500 mt-1 font-semibold leading-relaxed">
                      Modélisez à la volée les courbes d'audience de vos Shorts / Vidéos et anticipez les feux de l'algorithme YouTube & Tiktok en réajustant vos piliers de production.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-neutral-50 border border-neutral-200 p-5 rounded-2xl">
                    
                    {/* Controls Column */}
                    <div className="lg:col-span-5 space-y-4">
                      {/* Format Selector */}
                      <div>
                        <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2 font-mono">
                          Format de Vidéo Cible
                        </label>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setSimType("shorts")}
                            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                              simType === "shorts"
                                ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                                : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-100"
                            }`}
                          >
                            Short (60s)
                          </button>
                          <button
                            onClick={() => setSimType("long")}
                            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                              simType === "long"
                                ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                                : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-100"
                            }`}
                          >
                            Vidéo Longue (8m)
                          </button>
                        </div>
                      </div>

                      {/* Hook strength slider */}
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider font-mono">
                            Force de l'Accroche (Hook)
                          </label>
                          <span className="text-xs font-mono font-bold text-neutral-900 bg-neutral-200 px-1.5 py-0.5 rounded">
                            {simHook}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min="10"
                          max="100"
                          value={simHook}
                          onChange={(e) => setSimHook(Number(e.target.value))}
                          className="w-full accent-indigo-600 cursor-pointer h-1.5 bg-neutral-200 rounded-lg appearance-none"
                        />
                        <span className="text-[9px] text-neutral-400 font-bold block mt-1.5">
                          {simHook > 80 ? "🔥 Accroche hypnotique: arrêt de scroll quasi-total." : simHook > 50 ? "👍 Standard: accroche ordinaire mais efficace." : "⚠️ Faible: 55%+ de scroll immédiat de l'audience."}
                        </span>
                      </div>

                      {/* Transitions speed */}
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider font-mono">
                            Cadence de Coupe (Transitions)
                          </label>
                          <span className="text-xs font-mono font-bold text-neutral-900 bg-neutral-200 px-1.5 py-0.5 rounded">
                            Toutes les {simTransitions}s
                          </span>
                        </div>
                        <input
                          type="range"
                          min="1.0"
                          max="6.0"
                          step="0.5"
                          value={simTransitions}
                          onChange={(e) => setSimTransitions(Number(e.target.value))}
                          className="w-full accent-indigo-600 cursor-pointer h-1.5 bg-neutral-200 rounded-lg appearance-none"
                        />
                        <span className="text-[9px] text-neutral-400 font-bold block mt-1.5">
                          {simTransitions <= 2.5 ? "⚡ Rythme frénétique: idéal pour capter l'attention." : simTransitions <= 4.0 ? "⏰ Calme: bon pour le documentaire posé." : "🐌 Lent: baisse d'attention critique et ennui du flux."}
                        </span>
                      </div>

                      {/* Acoustic standard */}
                      <div>
                        <label className="block text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-2 font-mono">
                          Immersion Sonore & Sound Design
                        </label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {(["low", "standard", "premium"] as const).map((level) => (
                            <button
                              key={level}
                              onClick={() => setSimAcoustic(level)}
                              className={`py-1.5 rounded-md text-[10px] font-bold transition-all border cursor-pointer ${
                                simAcoustic === level
                                  ? "bg-neutral-900 text-white border-neutral-900"
                                  : "bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-100"
                              }`}
                            >
                              {level === "low" ? "Brut" : level === "standard" ? "Musique" : "Pro Design"}
                            </button>
                          ))}
                        </div>
                        <span className="text-[9px] text-neutral-400 font-bold block mt-1.5">
                          {simAcoustic === "premium" ? "🔊 Risers, swooshes et battements mystiques d'impact." : simAcoustic === "standard" ? "🎵 Simple musique de fond lofi mystérieuse." : "🔇 Uniquement la voix-off, ambiance vide."}
                        </span>
                      </div>
                    </div>

                    {/* Chart & Outputs Column */}
                    <div className="lg:col-span-7 flex flex-col justify-between bg-white p-4 rounded-xl border border-neutral-200/80 space-y-4">
                      
                      {/* Interactive Calculations */}
                      {(() => {
                        const p0 = 100;
                        const p1 = Math.min(100, Math.max(20, Math.round(100 - (100 - simHook) * 1.1)));
                        const p2 = Math.min(p1, Math.max(10, Math.round(p1 - (p1 * 0.16 * (simTransitions / 2.0)))));
                        const p3 = Math.min(p2, Math.max(7, Math.round(p2 - (p2 * (simAcoustic === "low" ? 0.22 : simAcoustic === "standard" ? 0.14 : 0.07)))));
                        const p4 = Math.min(p3, Math.max(5, Math.round(p3 - (p3 * 0.12 * (simTransitions / 2.5)))));
                        const p5 = Math.min(p4, Math.max(4, Math.round(p4 - (p4 * (simAcoustic === "low" ? 0.18 : simAcoustic === "standard" ? 0.10 : 0.04)))));

                        const avgRetention = Math.round((p0 + p1 + p2 + p3 + p4 + p5) / 6);
                        
                        const viralityScore = Math.min(100, Math.round(
                          (simHook * 0.45) + 
                          ((10 - simTransitions) * 4) + 
                          (simAcoustic === "premium" ? 22 : simAcoustic === "standard" ? 10 : 0)
                        ));

                        let grade = "D";
                        let gradeColor = "text-red-600 bg-red-50 border-red-200";
                        let views = "< 1 500 vues (Audience froide)";
                        
                        if (viralityScore >= 85) {
                          grade = "S+";
                          gradeColor = "text-indigo-650 bg-indigo-55/10 border-indigo-200 font-extrabold animate-pulse";
                          views = "250K - 1.2M vues (Forte viralité algorithmique)";
                        } else if (viralityScore >= 72) {
                          grade = "A";
                          gradeColor = "text-emerald-700 bg-emerald-50 border-emerald-200 font-bold";
                          views = "60K - 250K vues (Excellente Rétention)";
                        } else if (viralityScore >= 58) {
                          grade = "B";
                          gradeColor = "text-green-700 bg-green-50 border-green-200";
                          views = "15K - 60K vues (Flux stable constant)";
                        } else if (viralityScore >= 45) {
                          grade = "C";
                          gradeColor = "text-amber-700 bg-amber-50 border-amber-200";
                          views = "2K - 15K vues (Intérêt marginal)";
                        }

                        // SVG dimensions
                        const width = 320;
                        const height = 110;
                        const points = [
                          { x: 0, y: p0 },
                          { x: 64, y: p1 },
                          { x: 128, y: p2 },
                          { x: 192, y: p3 },
                          { x: 256, y: p4 },
                          { x: 320, y: p5 }
                        ];

                        const pathD = `M ${points[0].x} ${height - points[0].y} ` +
                          points.slice(1).map(p => `L ${p.x} ${height - p.y}`).join(" ");

                        return (
                          <>
                            <div className="space-y-3">
                              
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-mono tracking-wider font-bold text-neutral-400">COURBE DE RÉTENTION PRÉDICTIONNELLE ({simType === "shorts" ? "Short" : "Long"})</span>
                                <div className="text-[10px] font-mono bg-indigo-50 text-indigo-750 font-bold px-2 py-0.5 rounded">
                                  Taux Moyen : {avgRetention}%
                                </div>
                              </div>

                              {/* Pure SVG Custom Smooth Graph */}
                              <div className="relative bg-zinc-950 p-3 rounded-xl border border-zinc-800 overflow-hidden shadow-inner h-28 flex flex-col justify-between">
                                <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
                                  {/* Grid Lines */}
                                  <line x1="0" y1={height / 2} x2={width} y2={height / 2} stroke="#21212B" strokeDasharray="3,3" />
                                  <line x1="0" y1={height - 25} x2={width} y2={height - 25} stroke="#21212B" strokeDasharray="3,3" />
                                  <line x1="0" y1={20} x2={width} y2={20} stroke="#21212B" strokeDasharray="3,3" />
                                  
                                  {/* Area under curve */}
                                  <path
                                    d={`${pathD} L ${width} ${height} L 0 ${height} Z`}
                                    fill="url(#retentionGrad)"
                                    opacity="0.2"
                                  />

                                  {/* Smooth Line */}
                                  <path
                                    d={pathD}
                                    fill="none"
                                    stroke="url(#gradientStroke)"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                  />

                                  {/* Data Points and Text Labels */}
                                  {points.map((p, idx) => (
                                    <g key={idx}>
                                      <circle
                                        cx={p.x}
                                        cy={height - p.y}
                                        r="3.5"
                                        className="fill-indigo-400 stroke-zinc-950 stroke-2"
                                      />
                                      <text
                                        x={p.x + (idx === 5 ? -14 : idx === 0 ? 5 : 0)}
                                        y={height - p.y - 8}
                                        textAnchor="middle"
                                        className="fill-indigo-200 font-mono text-[8px] font-bold"
                                      >
                                        {p.y}%
                                      </text>
                                    </g>
                                  ))}

                                  <defs>
                                    <linearGradient id="gradientStroke" x1="0" y1="0" x2="1" y2="0">
                                      <stop offset="0%" stopColor="#818CF8" />
                                      <stop offset="50%" stopColor="#6366F1" />
                                      <stop offset="100%" stopColor="#4F46E5" />
                                    </linearGradient>
                                    <linearGradient id="retentionGrad" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="0%" stopColor="#4F46E5" />
                                      <stop offset="100%" stopColor="#000000" />
                                    </linearGradient>
                                  </defs>
                                </svg>
                                
                                <div className="flex justify-between text-[8px] text-zinc-500 font-mono font-bold pt-1 border-t border-zinc-900">
                                  <span>0s (Début)</span>
                                  <span>15s</span>
                                  <span>30s</span>
                                  <span>45s</span>
                                  <span>60s (Fin)</span>
                                </div>
                              </div>

                              {/* Algorithmic Metrics */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                <div className="border border-neutral-200/80 p-2.5 rounded-xl bg-neutral-50/50 flex items-center justify-between">
                                  <div>
                                    <span className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider block font-mono">Score de Rétention</span>
                                    <span className="text-xs font-black text-neutral-800">{viralityScore} / 100</span>
                                  </div>
                                  <span className={`text-sm font-black px-2.5 py-1 rounded-lg border uppercase tracking-wider font-mono ${gradeColor}`}>
                                    {grade}
                                  </span>
                                </div>

                                <div className="border border-neutral-200/80 p-2.5 rounded-xl bg-neutral-50/50">
                                  <span className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider block font-mono">Sensibilité Algorithmique</span>
                                  <span className="text-xs font-bold text-neutral-900 block truncate">{views}</span>
                                </div>
                              </div>

                            </div>

                            {/* Tailored Advices */}
                            <div className="p-3 bg-indigo-50/20 border border-indigo-100 rounded-xl">
                              <h5 className="text-[10px] font-bold text-neutral-600 uppercase tracking-widest font-mono flex items-center gap-1.5 mb-1.5">
                                <CheckCircle className="w-3.5 h-3.5 text-indigo-650" /> Ajustements Préconisés :
                              </h5>
                              <ul className="text-[11px] text-neutral-700 font-semibold space-y-1 font-sans leading-relaxed">
                                {grade === "D" && (
                                  <>
                                    <li>❌ <strong>Accroche faible :</strong> Le script doit ouvrir une faille cognitive dès la première demi-seconde (ex: commencez par une énigme ou un paradoxe).</li>
                                    <li>⚠️ <strong>Rhythme assommant :</strong> Augmentez la fréquence des coupes d'illustrations à moins de 2.5 secondes.</li>
                                  </>
                                )}
                                {grade === "C" && (
                                  <>
                                    <li>⚠️ <strong>Transitions trop espacées ({simTransitions}s) :</strong> Votre auditoire est impatient. Supprimez scrupuleusement tous les temps de pause de l'orateur.</li>
                                    <li>🎶 <strong>Insérez du sound-design :</strong> Ajoutez des décharges d'ambiance (Risers extrêmes et impacts) pour raviver l'attention auditive.</li>
                                  </>
                                )}
                                {grade === "B" && (
                                  <>
                                    <li>💡 <strong>Structure satisfaisante :</strong> Pour franchir l'étape S+, peaufinez le design sonore (micro-swoosh spatialisé sur chaque transition).</li>
                                    <li>⚡ <strong>Contraste des titres :</strong> Validez vos titres SEO dans l'outil d'audit pour doper d'abord le Taux de Clic (CTR).</li>
                                  </>
                                )}
                                {grade === "A" && (
                                  <>
                                    <li>✅ <strong>Excellent travail !</strong> Votre structure de rétention est mûre pour la syndication virale.</li>
                                    <li>👉 <strong>Pour toucher le million :</strong> Ajoutez une boucle finale infinie dans le script (connecter le mot de la fin avec de début).</li>
                                  </>
                                )}
                                {grade === "S+" && (
                                  <>
                                    <li>🔥 <strong>Machine Virale Idéale !</strong> La courbe frôle la saturation algorithmique recommandée.</li>
                                    <li>💥 <strong>Action :</strong> Procédez à la planification immédiate du projet depuis l'onglet Bento central.</li>
                                  </>
                                )}
                              </ul>
                            </div>
                          </>
                        );
                      })()}

                    </div>

                  </div>
                </div>

              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Supabase Center Modal Overlay */}
      <AnimatePresence>
        {showSupabasePanel && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm z-55 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-3xl border border-neutral-200 shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 md:p-8 space-y-6"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100 animate-pulse">
                    <Database className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-neutral-900 tracking-tight">Sync & Config Supabase Cloud</h3>
                    <p className="text-xs text-neutral-500 font-semibold mt-0.5">Associez votre base de données en direct</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowSupabasePanel(false)}
                  className="p-2 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-xl transition-colors cursor-pointer"
                >
                  <span className="text-xl font-bold font-mono">×</span>
                </button>
              </div>

              {/* Status Section */}
              <div className="bg-neutral-50 border border-neutral-200/80 p-5 rounded-2xl space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-[10px] font-mono font-bold uppercase text-neutral-400 tracking-wider">Statut de la Connexion</span>
                  <div className="flex items-center gap-2">
                    {supabaseConnected === true ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-ping" />
                        Connecté à votre Supabase
                      </span>
                    ) : isSupabaseConfigured() ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        Déconnecté ou Tables Manquantes
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-neutral-200 text-neutral-700">
                        Non Configuré (Mode Local)
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-xs font-semibold text-neutral-700 space-y-1">
                  <p className="font-mono text-[11px] text-neutral-500 truncate">
                    <strong>URL de l'audience :</strong> {getSupabaseUrl() || "https://xnkiqmtnwbuqzqvevliu.supabase.co"}
                  </p>
                  {supabaseMessage && (
                    <div className={`p-3 rounded-lg border text-xs font-bold mt-2 ${
                      supabaseConnected === true 
                        ? "bg-emerald-50 text-emerald-800 border-emerald-100" 
                        : "bg-amber-50 text-amber-800 border-amber-100"
                    }`}>
                      {supabaseMessage}
                    </div>
                  )}
                </div>
              </div>

              {/* Config Secrets Instruction */}
              {!isSupabaseConfigured() && (
                <div className="bg-indigo-50/50 border border-indigo-100 p-5 rounded-2xl space-y-3">
                  <h4 className="text-xs font-bold text-indigo-950 uppercase tracking-wider font-mono flex items-center gap-2">
                    <Settings className="w-4 h-4 text-indigo-600" />
                    Comment configurer votre compte Supabase ?
                  </h4>
                  <p className="text-xs text-neutral-600 leading-relaxed font-semibold">
                    Pour lier l'application à votre projet (comme <strong>{getSupabaseUrl() || "https://xnkiqmtnwbuqzqvevliu.supabase.co"}</strong>) :
                  </p>
                  <ol className="text-xs text-neutral-700 space-y-2 list-decimal list-inside font-semibold leading-relaxed pl-1">
                    <li>Ouvrez le menu <strong>Settings</strong> ou <strong>Secrets</strong> de l'environnement de développement.</li>
                    <li>Ajoutez une clé <code>VITE_SUPABASE_URL</code> avec la valeur <code>https://xnkiqmtnwbuqzqvevliu.supabase.co</code>.</li>
                    <li>Ajoutez une clé <code>VITE_SUPABASE_ANON_KEY</code> avec votre clé publique d'API (anon).</li>
                    <li>Redémarrez et rechargez l'application pour activer la synchronisation nuageuse instantanée !</li>
                  </ol>
                </div>
              )}

              {/* Action Operations */}
              <div className="space-y-3">
                <h4 className="text-[10px] font-mono font-bold uppercase text-neutral-400 tracking-wider">Opérations de Synchronisation</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    disabled={!isSupabaseConfigured() || supabaseSyncing}
                    onClick={pushLocalDataToSupabase}
                    className="flex flex-col items-center justify-center p-4 bg-white border border-neutral-200 hover:border-indigo-200 hover:bg-indigo-50/30 rounded-2xl text-center group cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Save className="w-5 h-5 text-indigo-600 mb-1.5 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-black text-neutral-800">Propager vers le Cloud</span>
                    <span className="text-[10px] text-neutral-500 font-semibold mt-1">Ecrase Supabase avec vos données locales actuelles</span>
                  </button>

                  <button
                    disabled={!isSupabaseConfigured() || supabaseSyncing}
                    onClick={pullDataFromSupabase}
                    className="flex flex-col items-center justify-center p-4 bg-white border border-neutral-200 hover:border-indigo-200 hover:bg-indigo-50/30 rounded-2xl text-center group cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <RefreshCw className={`w-5 h-5 text-indigo-600 mb-1.5 group-hover:scale-110 transition-transform ${supabaseSyncing ? "animate-spin" : ""}`} />
                    <span className="text-xs font-black text-neutral-800">Rapatrier depuis le Cloud</span>
                    <span className="text-[10px] text-neutral-500 font-semibold mt-1">Remplace l'application avec les données de Supabase</span>
                  </button>
                </div>
              </div>

              {/* SQL Database Schema Creator Script (Copy/Paste Section) */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="text-[10px] font-mono font-bold uppercase text-neutral-400 tracking-wider">Installation de vos tables Supabase (SQL)</h4>
                  <button
                    onClick={() => {
                      const sqlCode = `CREATE TABLE IF NOT EXISTS channels (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  niche TEXT,
  "contentType" TEXT,
  platform TEXT,
  "visualPromptGuide" TEXT,
  "soundAmbiance" TEXT,
  competitors TEXT,
  "defaultMode" TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  "channelId" TEXT REFERENCES channels(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  status TEXT,
  mode TEXT,
  "durationSeconds" INTEGER,
  "ideaPitch" TEXT,
  "ideaHook" TEXT,
  "ideaValidated" BOOLEAN,
  "inspirationUrls" TEXT,
  "styleAnalysis" TEXT,
  "rawScript" TEXT,
  "optimizedScript" JSONB,
  "voiceoverDirection" TEXT,
  scenes JSONB,
  "musicBPM" INTEGER,
  "musicStyle" TEXT,
  "musicTracks" TEXT,
  "montageCheckedList" JSONB,
  "montageNotes" TEXT,
  "seoTitleOptions" JSONB,
  "seoDescription" TEXT,
  "seoTags" JSONB,
  "seoThumbnailConcept" TEXT,
  "seoConformityAlerts" JSONB,
  "scheduledDate" TEXT,
  "publishStatus" TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public select on channels" ON channels FOR SELECT USING (true);
CREATE POLICY "Allow public insert on channels" ON channels FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on channels" ON channels FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on channels" ON channels FOR DELETE USING (true);

CREATE POLICY "Allow public select on projects" ON projects FOR SELECT USING (true);
CREATE POLICY "Allow public insert on projects" ON projects FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on projects" ON projects FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on projects" ON projects FOR DELETE USING (true);`;
                      navigator.clipboard.writeText(sqlCode);
                      alert("Script SQL copié avec succès !");
                    }}
                    className="text-[10px] font-bold text-indigo-650 hover:text-indigo-800 flex items-center gap-1 cursor-pointer bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100"
                  >
                    <Copy className="w-3 h-3" />
                    Copier le SQL
                  </button>
                </div>

                <p className="text-[11px] text-neutral-500 font-semibold leading-relaxed">
                  Copiez le script ci-dessous et exécutez-le dans l'onglet **SQL Editor** de votre console Supabase pour créer instantanément les tables `channels` et `projects` requises :
                </p>

                <div className="relative">
                  <pre className="bg-zinc-950 text-zinc-350 font-mono text-[9px] p-4 rounded-xl overflow-x-auto max-h-[170px] border border-zinc-800 text-left">
{`-- 1. Table des chaînes (Workspace Bento)
CREATE TABLE IF NOT EXISTS channels (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  niche TEXT,
  "contentType" TEXT,
  platform TEXT,
  "visualPromptGuide" TEXT,
  "soundAmbiance" TEXT,
  competitors TEXT,
  "defaultMode" TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Table des projets vidéo
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  "channelId" TEXT REFERENCES channels(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  status TEXT,
  mode TEXT,
  "durationSeconds" INTEGER,
  "ideaPitch" TEXT,
  "ideaHook" TEXT,
  "ideaValidated" BOOLEAN,
  "inspirationUrls" TEXT,
  "styleAnalysis" TEXT,
  "rawScript" TEXT,
  "optimizedScript" JSONB,
  "voiceoverDirection" TEXT,
  scenes JSONB,
  "musicBPM" INTEGER,
  "musicStyle" TEXT,
  "musicTracks" TEXT,
  "montageCheckedList" JSONB,
  "montageNotes" TEXT,
  "seoTitleOptions" JSONB,
  "seoDescription" TEXT,
  "seoTags" JSONB,
  "seoThumbnailConcept" TEXT,
  "seoConformityAlerts" JSONB,
  "scheduledDate" TEXT,
  "publishStatus" TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS & Droits publics (Prêt pour prototypage direct)
ALTER TABLE channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public select on channels" ON channels FOR SELECT USING (true);
CREATE POLICY "Allow public insert on channels" ON channels FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on channels" ON channels FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on channels" ON channels FOR DELETE USING (true);

CREATE POLICY "Allow public select on projects" ON projects FOR SELECT USING (true);
CREATE POLICY "Allow public insert on projects" ON projects FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on projects" ON projects FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on projects" ON projects FOR DELETE USING (true);`}
                  </pre>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
