import { Clapperboard, Film, Scissors, X } from 'lucide-react';
import { CREATIVE_IDENTITY } from '../../data/portfolioData';

interface FilmComingSoonPanelProps {
  onClosePanel: () => void;
}

export default function FilmComingSoonPanel({ onClosePanel }: FilmComingSoonPanelProps) {
  const { videoEditingProfile } = CREATIVE_IDENTITY;

  return (
    <aside
      aria-label="Film and Videography Coming Soon Panel"
      className="w-full max-w-[500px] max-h-[76vh] flex flex-col bg-[#FCF9F4] border border-[#302832]/15 shadow-2xl"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#E5DDD3]">
        <div>
          <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#765C48]">
            Room D · The Film Cabinet
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#302832] mt-1">
            Film & Videography
          </h2>
        </div>
        <button
          type="button"
          onClick={onClosePanel}
          aria-label="Close Film Panel"
          className="p-2 text-[#5E5263] hover:text-[#302832] hover:bg-[#EFE7DE] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-6 overflow-y-auto studio-scroll space-y-5">
        {/* Coming Soon Marquee Card */}
        <div className="bg-[#2B242D] text-[#F8F3EE] p-6 border border-[#E5BF45]/40 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#E5BF45]">
              Screening Room · Status
            </span>
            <Film className="w-4 h-4 text-[#E5BF45]" />
          </div>
          <h3 className="font-serif text-3xl tracking-wide text-[#F8F3EE]">
            Coming Soon
          </h3>
          <p className="text-xs sm:text-sm text-[#D8CDD9] leading-relaxed">
            This screening corner is reserved for upcoming original cinematography and short-form film studies—waiting until a cohesive reel of original video footage is ready to exhibit cleanly.
          </p>
        </div>

        {/* Active Video Editing Craft Affirmation */}
        <div className="bg-[#FFFDF9] border border-[#DED4C8] p-5 space-y-3">
          <div className="flex items-center gap-2 text-[#302832]">
            <Scissors className="w-4 h-4 text-[#A77D98]" />
            <h4 className="font-serif text-xl">{videoEditingProfile.title}</h4>
          </div>
          <p className="text-xs sm:text-sm text-[#4E4552] leading-relaxed">
            {videoEditingProfile.summary}
          </p>
          <ul className="pt-2 border-t border-[#ECE4DA] grid grid-cols-1 sm:grid-cols-2 gap-2">
            {videoEditingProfile.craftPoints.map((pt) => (
              <li
                key={pt}
                className="flex items-center gap-2 text-xs text-[#302832] font-medium"
              >
                <Clapperboard className="w-3.5 h-3.5 text-[#765C48] shrink-0" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}
