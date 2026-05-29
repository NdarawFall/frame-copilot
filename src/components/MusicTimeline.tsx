import React from "react";
import { Music, Activity, Volume2, Pocket, Plus, Sliders, Play, Disc } from "lucide-react";

interface MusicTimelineProps {
  musicBPM: number;
  musicStyle: string;
  musicTracks: string;
  onUpdateMusicFields: (fields: { musicBPM?: number; musicStyle?: string; musicTracks?: string }) => void;
  sceneCount: number;
}

export default function MusicTimeline({
  musicBPM,
  musicStyle,
  musicTracks,
  onUpdateMusicFields,
  sceneCount
}: MusicTimelineProps) {
  // Beautiful interactive elements: sliders for BPM + simulated audio wavelengths representing tension
  return (
    <div id="music-timeline-container" className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-1.5 font-sans">
            <Music className="w-5 h-5 text-violet-600" />
            Superposition Musicale & Acoustic Planner
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Calibrez l'ambiance sonore, déterminez le BPM et planifiez les marqueurs de tension de vos montages.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-violet-50 border border-violet-100/50 rounded-lg px-3 py-1.5 flex items-center gap-2 text-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-violet-600 animate-pulse" />
            <span className="text-violet-950 font-bold">{sceneCount} Bloc(s) Visuels alignés</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Core details Column */}
        <div className="md:col-span-1 space-y-4 bg-slate-50/50 rounded-xl p-4 border border-slate-100/60">
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest flex items-center gap-1">
            <Sliders className="w-3.5 h-3.5 text-violet-600" />
            Métriques Principales
          </h4>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1 flex justify-between">
              <span>BPM de la Musique (Tempo)</span>
              <span className="font-mono text-indigo-700 font-bold">{musicBPM || 90} BPM</span>
            </label>
            <input
              type="range"
              min="60"
              max="160"
              className="w-full accent-violet-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg appearance-none"
              value={musicBPM || 90}
              onChange={(e) => onUpdateMusicFields({ musicBPM: parseInt(e.target.value) })}
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
              <span>60 (Lent/Triste)</span>
              <span>100 (Normal)</span>
              <span>160 (Rapide/Phonk)</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Genre & Style Musical de Référence</label>
            <input
              type="text"
              className="w-full px-3 py-1.5 border border-slate-200 rounded text-sm bg-white focus:outline-none focus:ring-1 focus:ring-violet-500"
              value={musicStyle}
              onChange={(e) => onUpdateMusicFields({ musicStyle: e.target.value })}
              placeholder="ex: Instrumental Phonk Sombre, Lofi stoïcien"
            />
          </div>

          <div className="text-[11px] leading-relaxed text-slate-500 bg-white p-3 rounded-lg border border-slate-100/50 flex items-start gap-1.5">
            <Disc className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
            <span>
              <strong>Astuce Faceless</strong> : Un BPM élevé (~110-120+) stimule l'attention sur Shorts/TikTok, tandis qu'un drone grave et lent (70 BPM) convient mieux aux vidéos de mystères à intrigue longue.
            </span>
          </div>
        </div>

        {/* Sequencer audio tracks planner column */}
        <div className="md:col-span-2 space-y-4">
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest flex items-center gap-1.5">
            <Volume2 className="w-4 h-4 text-violet-600" />
            Timeline audio et superpositions de pistes
          </h4>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Planification chronologique des pistes ou effets (FX/Silence) :
            </label>
            <textarea
              rows={4}
              className="w-full px-3 py-2 border border-slate-200 rounded text-sm font-mono focus:outline-none focus:ring-1 focus:ring-violet-500"
              value={musicTracks}
              onChange={(e) => onUpdateMusicFields({ musicTracks: e.target.value })}
              placeholder="1. 'Intro Ambiance' - (0:00-0:10) Drone d'entrée mystère&#10;2. 'Transition Whosh' - (0:10-0:12) Effet de coup de vent&#10;3. 'Piano mélancolique' - (0:12-0:30) Accords de violon d'arrière-plan"
            />
          </div>

          {/* Interactive visual waveform representation */}
          <div className="bg-slate-950 text-slate-200 rounded-xl p-4 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="flex items-center gap-1 text-slate-400">
                <Activity className="w-3.5 h-3.5 text-violet-400 animate-pulse" />
                DYNÉMISTE DU GRAPH SONORE (TEMPS FORTS)
              </span>
              <span className="text-[10px] text-violet-400">Volume Global : 100%</span>
            </div>

            {/* Simulation of a real waveform using stylish custom divs */}
            <div className="h-16 flex items-center gap-[3px] px-1 bg-slate-900 rounded-lg overflow-hidden relative">
              <div className="absolute inset-0 bg-linear-to-r from-violet-500/5 via-violet-500/10 to-transparent pointer-events-none" />
              {[35, 45, 12, 50, 60, 20, 10, 85, 90, 15, 25, 60, 75, 5, 8, 40, 70, 95, 30, 45, 80, 20, 65, 50, 88, 12, 35, 42, 60, 10, 20, 55, 70, 88, 30, 40, 62, 5, 12, 35, 75, 90, 45, 25, 60, 80, 15, 45, 70, 30, 50, 40, 85, 95, 20, 35, 60, 75, 15, 25].map((val, i) => (
                <div
                  key={i}
                  className="bg-violet-500/80 hover:bg-violet-400 transition-colors w-full rounded"
                  style={{ height: `${val}%` }}
                />
              ))}
            </div>

            <div className="flex justify-between text-[9px] font-mono text-slate-500 px-1 pt-1">
              <span>0:00 (Hook)</span>
              <span>0:15 (Tension stable)</span>
              <span>0:30 (Révélation/Point culminant)</span>
              <span>0:45 (Baisse lente)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
