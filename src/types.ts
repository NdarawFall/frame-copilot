export enum WorkflowMode {
  CINEMA = "Cinema pur",
  REPOST = "Repost travaille",
  IA_FACELESS = "IA Faceless"
}

export enum ProjectStatus {
  IDEE = "Idée",
  INSPIRATION = "Inspiration",
  SCRIPT = "Script",
  STORYBOARD = "Storyboard",
  MUSIQUE = "Musique",
  MONTAGE = "Montage",
  SEO = "SEO",
  PLANIFICATION = "Planification"
}

export interface Channel {
  id: string;
  name: string;
  niche: string;
  contentType: string; // e.g. "Histoire mystère", "Finance/Biz", "Docu historique"
  platform: "YouTube Long" | "YouTube Shorts" | "TikTok" | "Instagram Reels";
  visualPromptGuide: string; // saved style descriptions
  soundAmbiance: string; // acoustic notes
  competitors: string; // inspirational channels
  defaultMode: WorkflowMode;
}

export interface StoryboardCard {
  id: string;
  sceneNumber: number;
  timeStart: string; // e.g., "0:00"
  timeEnd: string; // e.g., "0:08"
  title: string;
  visualDescription: string;
  framing: string; // e.g. "Plan serré", "Plan large", "Zoom"
  angle: string; // e.g. "Contre-plongée", "Plongée"
  emotion: string; // e.g. "Tension", "Mystère"
  promptIA: string; // Midjourney template prompt
  soundCue: string; // Audio track detail
  imageRef?: string; // Optional image URL/placeholder
}

export interface VideoProject {
  id: string;
  channelId: string;
  title: string;
  status: ProjectStatus;
  mode: WorkflowMode;
  durationSeconds: number;
  
  // Progress Data per step
  // 1. Idee
  ideaPitch: string;
  ideaHook: string;
  ideaValidated: boolean;
  
  // 2. Reference / Inspiration
  inspirationUrls: string;
  styleAnalysis: string;
  
  // 3. Script
  rawScript: string;
  optimizedScript?: string;
  voiceoverDirection?: string;
  
  // 4. Storyboard
  scenes: StoryboardCard[];
  
  // 5. Musique
  musicBPM: number;
  musicStyle: string; // e.g. "Cinématique Sombre"
  musicTracks: string; // e.g. "1. Heavy Ambient Drone (0:00-0:15)"
  
  // 6. Montage
  montageCheckedList: string[]; // checklist completed items
  montageNotes: string;
  
  // 7. SEO
  seoTitleOptions?: string[];
  seoDescription?: string;
  seoTags?: string[];
  seoThumbnailConcept?: string;
  seoConformityAlerts?: Array<{
    riskyTerm: string;
    severity: string; // "Low" | "Medium" | "High"
    reason: string;
    alternative: string;
  }>;
  
  // 8. Planification
  scheduledDate?: string;
  publishStatus: "Brouillon" | "Programmé" | "Publié";
}
