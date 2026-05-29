import { ProjectStatus, WorkflowMode } from "../types";
import { Check, ClipboardList, Eye, FileText, Layout, Music, Film, Search, Calendar, ChevronRight } from "lucide-react";

interface ProjectStepperProps {
  currentStatus: ProjectStatus;
  onChangeStatus: (status: ProjectStatus) => void;
  mode: WorkflowMode;
}

const ALL_STEPS = [
  { status: ProjectStatus.IDEE, label: "Idée", icon: ClipboardList, color: "indigo" },
  { status: ProjectStatus.INSPIRATION, label: "Inspiration", icon: Eye, color: "pink" },
  { status: ProjectStatus.SCRIPT, label: "Script", icon: FileText, color: "blue" },
  { status: ProjectStatus.STORYBOARD, label: "Storyboard", icon: Layout, color: "rose" },
  { status: ProjectStatus.MUSIQUE, label: "Musique", icon: Music, color: "violet" },
  { status: ProjectStatus.MONTAGE, label: "Montage", icon: Film, color: "emerald" },
  { status: ProjectStatus.SEO, label: "SEO / Algorithme", icon: Search, color: "amber" },
  { status: ProjectStatus.PLANIFICATION, label: "Planif", icon: Calendar, color: "purple" }
];

export default function ProjectStepper({ currentStatus, onChangeStatus, mode }: ProjectStepperProps) {
  const currentIndex = ALL_STEPS.findIndex((s) => s.status === currentStatus);

  return (
    <div className="bg-white text-neutral-800 rounded-2xl p-5 shadow-xs border border-neutral-200/70">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-4 pb-3 border-b border-neutral-100">
        <div>
          <span className="text-[10px] font-mono tracking-wider text-indigo-600 font-bold uppercase bg-indigo-50 border border-indigo-100/55 px-2 py-0.5 rounded">
            {mode} Pipeline
          </span>
          <h3 className="text-base font-bold tracking-tight text-neutral-900 mt-1.5 font-sans">
            Avancement étape par étape
          </h3>
        </div>
        <div className="text-xs bg-neutral-50 text-neutral-600 font-mono px-3 py-1 rounded-lg border border-neutral-200/60 font-semibold">
          Étape active : <span className="text-indigo-600 font-bold">{currentIndex + 1} / 8</span> <span className="text-neutral-300 mx-1">|</span> {currentStatus}
        </div>
      </div>

      {/* Visual Progress Stepper Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
        {ALL_STEPS.map((step, idx) => {
          const isCompleted = idx < currentIndex;
          const isActive = idx === currentIndex;
          const StepIcon = step.icon;

          // Compute colors based on active/inactive states
          let borderStyle = "border-neutral-200/80";
          let bgStyle = "bg-neutral-50/50 opacity-80 hover:opacity-100 hover:bg-neutral-50";
          let textStyle = "text-neutral-500 font-medium";
          let iconBg = "bg-neutral-100 text-neutral-400";

          if (isActive) {
            borderStyle = "border-indigo-600 ring-2 ring-indigo-600/10";
            bgStyle = "bg-indigo-50/40 shadow-2xs";
            textStyle = "text-indigo-950 font-bold";
            iconBg = "bg-indigo-600 text-white shadow-xs";
          } else if (isCompleted) {
            borderStyle = "border-emerald-200";
            bgStyle = "bg-emerald-50/10";
            textStyle = "text-neutral-700 font-medium";
            iconBg = "bg-emerald-500 text-white";
          }

          return (
            <button
              key={step.status}
              id={`step-${step.status}`}
              onClick={() => onChangeStatus(step.status)}
              className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${bgStyle} ${borderStyle}`}
            >
              <div className={`p-1.5 rounded-lg flex items-center justify-center shrink-0 w-8 h-8 ${iconBg} transition-colors`}>
                {isCompleted ? <Check className="w-4 h-4" /> : <StepIcon className="w-3.5 h-3.5" />}
              </div>
              <div className="min-w-0">
                <p className="text-[9px] font-mono tracking-wider text-neutral-400 uppercase font-bold">
                  {isCompleted ? "Acquis" : isActive ? "En cours" : "Attente"}
                </p>
                <p className={`text-xs truncate transition-colors leading-tight ${textStyle}`}>
                  {step.label}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
