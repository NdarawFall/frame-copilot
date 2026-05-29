import { createClient } from "@supabase/supabase-js";
import { Channel, VideoProject } from "../types";

const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || "";
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured = (): boolean => {
  return !!(supabaseUrl && supabaseAnonKey);
};

export const getSupabaseUrl = (): string => {
  return supabaseUrl;
};

let supabaseClientInstance: ReturnType<typeof createClient> | null = null;

export const getSupabase = () => {
  if (!isSupabaseConfigured()) {
    return null;
  }
  if (!supabaseClientInstance) {
    supabaseClientInstance = createClient(supabaseUrl, supabaseAnonKey);
  }
  return supabaseClientInstance;
};

/**
 * Service standard pour sauvegarder et charger les données avec Supabase.
 */

export const testSupabaseConnection = async (): Promise<{ success: boolean; message: string }> => {
  const supabase = getSupabase();
  if (!supabase) {
    return { success: false, message: "Les variables d'environnement Supabase ne sont pas configurées." };
  }
  try {
    const client: any = supabase;
    const { error } = await client.from("channels").select("id").limit(1);
    if (error) {
      if (error.code === "PGRST116" || error.code === "42P01") {
        return { 
          success: true, 
          message: "Connexion établie avec succès ! Note : Les tables de la base de données ne sont pas encore créées." 
        };
      }
      return { success: false, message: `Erreur API: ${error.message} (Code: ${error.code})` };
    }
    return { success: true, message: "Connexion établie et tables détectées !" };
  } catch (err: any) {
    return { success: false, message: err.message || "Impossible de se connecter à Supabase." };
  }
};

export const uploadChannelsToSupabase = async (channels: Channel[]): Promise<boolean> => {
  const supabase = getSupabase();
  if (!supabase) return false;

  const client: any = supabase;
  for (const channel of channels) {
    const { error } = await client.from("channels").upsert({
      id: channel.id,
      name: channel.name,
      niche: channel.niche,
      contentType: channel.contentType,
      platform: channel.platform,
      visualPromptGuide: channel.visualPromptGuide,
      soundAmbiance: channel.soundAmbiance,
      competitors: channel.competitors,
      defaultMode: channel.defaultMode
    });
    if (error) {
      console.error(`Erreur de sauvegarde de la chaîne ${channel.id}:`, error);
      throw new Error(error.message);
    }
  }
  return true;
};

export const uploadProjectsToSupabase = async (projects: VideoProject[]): Promise<boolean> => {
  const supabase = getSupabase();
  if (!supabase) return false;

  const client: any = supabase;
  for (const project of projects) {
    const { error } = await client.from("projects").upsert({
      id: project.id,
      channelId: project.channelId,
      title: project.title,
      status: project.status,
      mode: project.mode,
      durationSeconds: project.durationSeconds,
      ideaPitch: project.ideaPitch,
      ideaHook: project.ideaHook,
      ideaValidated: project.ideaValidated,
      inspirationUrls: project.inspirationUrls,
      styleAnalysis: project.styleAnalysis,
      rawScript: project.rawScript,
      optimizedScript: project.optimizedScript ? JSON.stringify(project.optimizedScript) : null,
      voiceoverDirection: project.voiceoverDirection,
      scenes: project.scenes ? JSON.stringify(project.scenes) : null,
      musicBPM: project.musicBPM,
      musicStyle: project.musicStyle,
      musicTracks: project.musicTracks,
      montageCheckedList: JSON.stringify(project.montageCheckedList || []),
      montageNotes: project.montageNotes,
      seoTitleOptions: project.seoTitleOptions ? JSON.stringify(project.seoTitleOptions) : null,
      seoDescription: project.seoDescription,
      seoTags: project.seoTags ? JSON.stringify(project.seoTags) : null,
      seoThumbnailConcept: project.seoThumbnailConcept,
      seoConformityAlerts: project.seoConformityAlerts ? JSON.stringify(project.seoConformityAlerts) : null,
      scheduledDate: project.scheduledDate,
      publishStatus: project.publishStatus
    });
    if (error) {
      console.error(`Erreur de sauvegarde du projet ${project.id}:`, error);
      throw new Error(error.message);
    }
  }
  return true;
};

export const loadChannelsFromSupabase = async (): Promise<Channel[]> => {
  const supabase = getSupabase();
  if (!supabase) return [];

  const client: any = supabase;
  const { data, error } = await client
    .from("channels")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data || []) as Channel[];
};

export const loadProjectsFromSupabase = async (): Promise<VideoProject[]> => {
  const supabase = getSupabase();
  if (!supabase) return [];

  const client: any = supabase;
  const { data, error } = await client
    .from("projects")
    .select("*");

  if (error) {
    throw new Error(error.message);
  }

  return (data || []).map((p: any) => {
    let scenes = [];
    try {
      scenes = typeof p.scenes === "string" ? JSON.parse(p.scenes) : (p.scenes || []);
    } catch {
      scenes = [];
    }

    let optimizedScript = undefined;
    if (p.optimizedScript) {
      try {
        optimizedScript = typeof p.optimizedScript === "string" ? JSON.parse(p.optimizedScript) : p.optimizedScript;
      } catch {}
    }

    let montageCheckedList = [];
    try {
      montageCheckedList = typeof p.montageCheckedList === "string" ? JSON.parse(p.montageCheckedList) : (p.montageCheckedList || []);
    } catch {
      montageCheckedList = [];
    }

    let seoTitleOptions = undefined;
    if (p.seoTitleOptions) {
      try {
        seoTitleOptions = typeof p.seoTitleOptions === "string" ? JSON.parse(p.seoTitleOptions) : p.seoTitleOptions;
      } catch {}
    }

    let seoTags = undefined;
    if (p.seoTags) {
      try {
        seoTags = typeof p.seoTags === "string" ? JSON.parse(p.seoTags) : p.seoTags;
      } catch {}
    }

    let seoConformityAlerts = undefined;
    if (p.seoConformityAlerts) {
      try {
        seoConformityAlerts = typeof p.seoConformityAlerts === "string" ? JSON.parse(p.seoConformityAlerts) : p.seoConformityAlerts;
      } catch {}
    }

    return {
      id: p.id,
      channelId: p.channelId,
      title: p.title,
      status: p.status,
      mode: p.mode,
      durationSeconds: p.durationSeconds,
      ideaPitch: p.ideaPitch,
      ideaHook: p.ideaHook,
      ideaValidated: !!p.ideaValidated,
      inspirationUrls: p.inspirationUrls || "",
      styleAnalysis: p.styleAnalysis || "",
      rawScript: p.rawScript || "",
      optimizedScript,
      voiceoverDirection: p.voiceoverDirection,
      scenes,
      musicBPM: p.musicBPM || 90,
      musicStyle: p.musicStyle || "",
      musicTracks: p.musicTracks || "",
      montageCheckedList,
      montageNotes: p.montageNotes || "",
      seoTitleOptions,
      seoDescription: p.seoDescription,
      seoTags,
      seoThumbnailConcept: p.seoThumbnailConcept,
      seoConformityAlerts,
      scheduledDate: p.scheduledDate,
      publishStatus: p.publishStatus || "Brouillon"
    } as VideoProject;
  });
};

export const deleteChannelFromSupabase = async (id: string): Promise<boolean> => {
  const supabase = getSupabase();
  if (!supabase) return false;
  
  const client: any = supabase;
  const { error } = await client.from("channels").delete().eq("id", id);
  if (error) {
    throw new Error(error.message);
  }
  return true;
};

export const deleteProjectFromSupabase = async (id: string): Promise<boolean> => {
  const supabase = getSupabase();
  if (!supabase) return false;

  const client: any = supabase;
  const { error } = await client.from("projects").delete().eq("id", id);
  if (error) {
    throw new Error(error.message);
  }
  return true;
};
