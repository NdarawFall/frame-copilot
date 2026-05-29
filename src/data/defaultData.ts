import { Channel, VideoProject, WorkflowMode, ProjectStatus } from "../types";

export const DEFAULT_CHANNELS: Channel[] = [
  {
    id: "ch-1",
    name: "Mystères du Monde",
    niche: "Enquêtes historiques et légendes oubliées",
    contentType: "Documentaires sombres et narrations immersives",
    platform: "YouTube Long",
    visualPromptGuide: "Style clair-obscur dramatique, tons charbonneux et sépia, éclairage d'enquête, textures de parchemins usés et de bougies vacillantes. Qualité cinéma 35mm, grain de film texturé.",
    soundAmbiance: "Drones basse fréquence, bruits de pas sur parquet grinçant, clocher lointain et murmures d'outre-tombe. Piano minimaliste mélancolique.",
    competitors: "@DocuMystere, @HistoireSurnaturelle, @InnerCosmos",
    defaultMode: WorkflowMode.IA_FACELESS
  },
  {
    id: "ch-2",
    name: "Stoic Mind",
    niche: "Développement personnel et philosophie Stoïcienne",
    contentType: "Vidéos de citations rythmées et pensées inspirantes",
    platform: "YouTube Shorts",
    visualPromptGuide: "Statues de marbre romaines fissurées sur fond d'orage sombre, éclairs de lumière bleue ou dorée sur les crevasses. Ambiance minérale, contrastes extrêmes.",
    soundAmbiance: "Battements de cœur sourds en boucle, nappes de synthétiseur graves, montées cinématiques orchestrales subites et bruits de tonnerre.",
    competitors: "@Stoic_Edits, @TheAncientWisdom, @MarcusAureliusThoughts",
    defaultMode: WorkflowMode.REPOST
  },
  {
    id: "ch-3",
    name: "Nico's Cinema",
    niche: "Essais cinématographiques et analyses d'œuvres d'art",
    contentType: "Récits visuels d'analyse de scènes cultes",
    platform: "YouTube Long",
    visualPromptGuide: "Nostalgie argentique, grain 16mm prononcé, teintes chaudes délavées style Kodak Portra, flares de lentille délicats. Cadrage symétrique millimétré.",
    soundAmbiance: "Bruit de projecteur de film qui tourne, piano feutré avec reverb étouffée, grondement doux d'ambiance de salle vide.",
    competitors: "@ThomasFlight, @EveryFrameAPainting",
    defaultMode: WorkflowMode.CINEMA
  }
];

export const DEFAULT_PROJECTS: VideoProject[] = [
  {
    id: "proj-1",
    channelId: "ch-1",
    title: "L'Erreur Factale d'Alexandre le Grand",
    status: ProjectStatus.STORYBOARD,
    mode: WorkflowMode.IA_FACELESS,
    durationSeconds: 45,
    
    // Step 1: Idee
    ideaPitch: "L'histoire méconnue du complot de la coupe empoisonnée lors du dernier banquet d'Alexandre le Grand à Babylone, racontée avec une intrigue digne d'un polar moderne.",
    ideaHook: "Qui a réellement tué l'homme qui avait conquis le monde connu ? La réponse ne se cache pas dans les livres d'histoire standards, mais au fond d'une coupe d'or...",
    ideaValidated: true,
    
    // Step 2: Reference
    inspirationUrls: "https://youtube.com/watch?v=AlexandreMystere, https://youtube.com/shorts/complotBabylone",
    styleAnalysis: "Cadrages extrêmement serrés sur les visages tendus, coupes rapides, musique augmentant la paranoïa à chaque seconde. Alternance d'ombres et de reflets dorés de Babylone.",
    
    // Step 3: Script
    rawScript: `Babylone, juin 323 avant notre ère. Alexandre le Grand s'effondre lors d'un banquet royal après avoir bu une simple coupe de vin.
En quelques jours, le conquérant de l'univers s'éteint à seulement 32 ans.
La thèse officielle ? La malaria ou l'abus d'alcool.
Mais dans l'ombre du palais, un homme sourit. Un secret vieux de 2300 ans indique qu'Alexandre a été victime d'un empoisonnement méthodique orchestré par ses propres généraux.
Chaque détail de cette nuit tragique avait été millimétré par Antipater. Un poison lent, indétectable, qui allait sceller le destin de l'Empire.`,
    
    optimizedScript: `[Pause dramatique] Babylone, juin 323 avant notre ère... [Bruit de murmures paniqués]
Alexandre le Grand s'effondre soudainement lors d'un banquet royal, lâchant sa coupe de vin dorée. [Effet sonore : impact métallique lourd]
En quelques jours seulement, le conquérant du monde s'éteint à l'âge de 32 ans.
La thèse officielle ? Une simple malaria...
Mais dans l'ombre du palais babylonien, un général sourit. [Pause - suspense]
Un manuscrit oublié suggère qu'Alexandre a subi le plus grand complot de l'Antiquité. Un empoisonnement méthodique par de l'ellébore blanc, versé dans son vin de fête.
Le piège était refermé. L'Empire allait être partagé... [Transition sonore brutale]`,
    voiceoverDirection: "Ton grave, presque murmuré. Accentuer les fins de phrases pour créer de la tension dramatique. Marquer distinctement les silences après 's'éteint à 32 ans' et 'un général sourit'.",
    
    // Step 4: Storyboard
    scenes: [
      {
        id: "sc-1",
        sceneNumber: 1,
        timeStart: "0:00",
        timeEnd: "0:06",
        title: "L'effondrement à Babylone",
        visualDescription: "Une coupe en or sculptée tombe au ralenti sur une table en bois précieux, du vin rouge foncé s'y déverse comme du sang.",
        framing: "Plan serré (Macro)",
        angle: "Plongée",
        emotion: "Choc",
        promptIA: "Ultra macro close-up of a carved golden chalice falling in slow motion onto an ancient polished dark wood table, deep red wine spilling out like blood, cinematic warm lighting, dark shadows, dark atmosphere, 35mm film grain, photorealistic, depth of field --ar 16:9",
        soundCue: "Bruit lourd de coupe métallique tombant au sol. Montée soudaine de violons dissonants."
      },
      {
        id: "sc-2",
        sceneNumber: 2,
        timeStart: "0:06",
        timeEnd: "0:14",
        title: "Le conquérant déchu",
        visualDescription: "Buste d'Alexandre déformé dans l'ombre, une unique larme coule sur son visage de profil éclairé par une torche.",
        framing: "Plan moyen",
        angle: "Niveau des yeux",
        emotion: "Tristesse / Solitude",
        promptIA: "Profile of Alexander the Great's stone bust, half covered in deep shadows, a high contrast warm torch light reflecting on one side of his face, cinematic lighting, dramatic look, ancient historical atmosphere, mystery --ar 16:9",
        soundCue: "Nappe de basse lourde et continue (drone). Grésillement de torche enflammée."
      },
      {
        id: "sc-3",
        sceneNumber: 3,
        timeStart: "0:14",
        timeEnd: "0:22",
        title: "Le comploteur de l'ombre",
        visualDescription: "Silhouette d'un homme drapé dans une toge sombre qui observe Babylone depuis un balcon de briques bleues cuites la nuit.",
        framing: "Plan large",
        angle: "Contre-plongée",
        emotion: "Suspense",
        promptIA: "Dark silhouette of an ancient Greek general overlooking Babylon palace at night, dark blue sky, Babylonian architectural terracotta bricks, torches shining far below, dark moody film style, historical thriller --ar 16:9",
        soundCue: "Cris de chouettes au loin, vent mystérieux qui souffle."
      },
      {
        id: "sc-4",
        sceneNumber: 4,
        timeStart: "0:22",
        timeEnd: "0:30",
        title: "Le poison dissimulé",
        visualDescription: "Une main ridée laisse tomber une fine poudre blanche cristalline dans un pichet de vin en terre cuite.",
        framing: "Plan serré",
        angle: "Plongée",
        emotion: "Révélation",
        promptIA: "A hand dropping fine white powder from a vial into an ornate clay wine amphora, dust particles suspended in light rays, dark moody background, high details, 35mm photography --ar 16:9",
        soundCue: "Bruit de liquide qui coule, cloche de temple mystique."
      }
    ],
    
    // Step 5: Musique
    musicBPM: 72,
    musicStyle: "Orchestral Hybride Sombre & Paranoïaque",
    musicTracks: "1. 'Heavy Antique Drone' (0:00-0:15)\n2. 'Rising Tension Violins' (0:15-0:30)\n3. 'Sudden Silence on Poison Drop' (0:22-0:25)\n4. 'Tragic Brass Resolution' (0:30-0:45)",
    
    // Step 6: Montage
    montageCheckedList: [
      "Voix-off générée et nettoyée",
      "Sélection des effets sonores d'impact"
    ],
    montageNotes: "Assurer un fondu enchaîné sonore sur la transition de la scène 2 à 3. Utiliser un étalonnage de couleur très chaud pour Babylone, et froid pour le comploteur de l'ombre.",
    
    // Step 7: SEO
    seoTitleOptions: [
      "La Vérité Interdite sur la Mort d'Alexandre le Grand",
      "Qui a ASSASSINÉ Alexandre le Grand ? (Secret de 2300 ans)",
      "Le Plus Grand Complot Étouffé de l'Histoire Ancienne"
    ],
    seoDescription: "Découvrez l'enquête mystère sur l'un des plus grands rois de l'Antiquité, Alexandre le Grand. A-t-il été empoisonné par ses propres généraux ?\n\n#Histoire #Mystere #AlexandreLeGrand #Documentaire #Faceless",
    seoTags: ["Alexandre le Grand", "assassinat", "Babylone", "histoire mystere", "complot antique", "short documentaire"],
    seoThumbnailConcept: "Visage en statue d'Alexandre le Grand fendu en deux par un éclair doré, avec une coupe de venin tombant en arrière-plan et un point d'interrogation géant rougeoyant.",
    seoConformityAlerts: [
      {
        riskyTerm: "ASSASSINÉ",
        severity: "Medium",
        reason: "Le terme 'assassiné' en majuscule peut parfois activer les filtres de démonétisation de l'algorithme sur les contenus historiques violents.",
        alternative: "EMPOISONNÉ ou LA FIN SECRÈTE DE..."
      }
    ],
    
    // Step 8: Planification
    scheduledDate: "2026-06-05",
    publishStatus: "Programmé"
  },
  {
    id: "proj-2",
    channelId: "ch-2",
    title: "Le Secret stoïcien pour ne jamais s'énerver",
    status: ProjectStatus.IDEE,
    mode: WorkflowMode.REPOST,
    durationSeconds: 30,
    
    ideaPitch: "Un montage stylisé avec des statues grecques et de la musique énergique (style phonk/orchestral) pour expliquer le concept stoïcien de l'écart entre le stimulus et la réaction.",
    ideaHook: "Quand on cherche à t'énerver, on cherche simplement à te contrôler. Marc Aurèle avait une règle de 2 secondes pour contrer cela...",
    ideaValidated: false,
    
    inspirationUrls: "https://tiktok.com/@stoicwave/video/732891902",
    styleAnalysis: "Rythme de montage ultra soutenu (style 'edit'), de gros impacts de basse calés sur des citations explosives, police d'écriture à fort contraste.",
    
    rawScript: `La prochaine fois que quelqu'un t'insulte ou t'énerve, rappelle-toi de ceci.
L'insulte n'est pas une vérité, c'est un appât.
Si tu réagis immédiatement avec colère, tu mords à l'hameçon et tu lui offres le contrôle total de tes émotions.
Marc Aurèle disait : 'La meilleure vengeance est de ne pas ressembler à celui qui a causé l'offense.'
Prends deux secondes. Respire. Choisis de ne rien ressentir. Tu viens de gagner la bataille mentale.`,
    
    scenes: [],
    musicBPM: 115,
    musicStyle: "Stoic Phonk Orchestral (Soutenu)",
    musicTracks: "Heavy Phonk Loop (0:00-0:30) with orchestral strings crescendos",
    montageCheckedList: [],
    montageNotes: "Ajouter des effets de bougé de caméra (camera shake) lors des citations de philosophes.",
    seoTitleOptions: [],
    publishStatus: "Brouillon"
  }
];
