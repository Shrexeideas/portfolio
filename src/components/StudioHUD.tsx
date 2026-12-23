import {
  ArrowLeft,
  BookOpen,
  Compass,
  Eye,
  EyeOff,
  Home,
  Mail,
  RotateCcw,
} from 'lucide-react';
import { BOOKSHELF_VOLUMES, type RoomId } from '../data/portfolioData';
import { ROOM_METADATA } from '../studio/portfolioLogic';

interface StudioHUDProps {
  activeRoom: RoomId;
  panelOpen: boolean;
  controlsVisible: boolean;
  onToggleControls: () => void;
  onSelectRoom: (roomId: RoomId) => void;
  onTogglePanel: () => void;
  onResetCamera: () => void;
  onOpenContact: () => void;
  onExitToHomepage: () => void;
}

export default function StudioHUD({
  activeRoom,
  panelOpen,
  controlsVisible,
  onToggleControls,
  onSelectRoom,
  onTogglePanel,
  onResetCamera,
  onOpenContact,
  onExitToHomepage,
}: StudioHUDProps) {
  const meta = ROOM_METADATA[activeRoom];

  return (
    <>
      {/* Minimal Top Bar */}
      <header className="fixed top-0 inset-x-0 z-20 pointer-events-none px-4 sm:px-6 pt-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          {/* Brand + Active Room */}
          <div className="pointer-events-auto flex items-center gap-3 bg-[#FCF9F4] border border-[#302832]/15 px-4 py-2.5 shadow-md">
            <button
              type="button"
              onClick={onExitToHomepage}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#765C48] hover:text-[#302832] transition-colors cursor-pointer pr-3 border-r border-[#E2D8CC]"
            >
              <Home className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Homepage</span>
            </button>

            <div className="min-w-0">
              <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#765C48] truncate">
                {meta.bookTitle}
              </p>
              <h1 className="font-serif text-base sm:text-lg text-[#302832] leading-none mt-0.5 truncate">
                {meta.label}
              </h1>
            </div>
          </div>

          {/* Right Quick Actions */}
          <div className="pointer-events-auto flex items-center gap-2">
            {activeRoom !== 'overview' && (
              <button
                type="button"
                onClick={() => onSelectRoom('overview')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-[#FCF9F4] border border-[#302832]/15 text-xs font-medium text-[#302832] hover:bg-[#302832] hover:text-[#F8F3EE] transition-colors shadow-md cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Return to Studio</span>
                <span className="md:hidden">Studio</span>
              </button>
            )}

            {activeRoom !== 'overview' && (
              <button
                type="button"
                onClick={onTogglePanel}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-[#302832] text-[#F8F3EE] border border-[#302832] text-xs font-medium hover:bg-[#463B49] transition-colors shadow-md cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {panelOpen ? 'Hide Room Details' : 'Open Room Details'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenContact}
              title="Studio Contact Invitation"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-[#FCF9F4] border border-[#302832]/15 text-xs font-medium text-[#302832] hover:bg-[#302832] hover:text-[#F8F3EE] transition-colors shadow-md cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5 text-[#A77D98]" />
              <span className="hidden sm:inline">Contact</span>
            </button>

            <button
              type="button"
              onClick={onResetCamera}
              title="Reset Camera Angle"
              aria-label="Reset Camera Angle"
              className="p-2.5 bg-[#FCF9F4] border border-[#302832]/15 text-[#5E5263] hover:text-[#302832] hover:bg-[#EFE7DE] transition-colors shadow-md cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onToggleControls}
              title={controlsVisible ? 'Hide Shelf Dock' : 'Show Shelf Dock'}
              aria-label={controlsVisible ? 'Hide Shelf Dock' : 'Show Shelf Dock'}
              className="p-2.5 bg-[#FCF9F4] border border-[#302832]/15 text-[#5E5263] hover:text-[#302832] hover:bg-[#EFE7DE] transition-colors shadow-md cursor-pointer"
            >
              {controlsVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Bottom Bookshelf Navigation Dock */}
      {controlsVisible && (
        <nav
          aria-label="Studio Bookshelf Room Navigation"
          className="fixed bottom-4 inset-x-0 z-20 pointer-events-none px-4"
        >
          <div className="max-w-4xl mx-auto pointer-events-auto bg-[#FCF9F4] border border-[#302832]/15 shadow-xl px-3 py-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              <button
                type="button"
                onClick={() => onSelectRoom('overview')}
                className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer border ${
                  activeRoom === 'overview'
                    ? 'bg-[#302832] text-[#F8F3EE] border-[#302832]'
                    : 'bg-[#F8F3EE] text-[#4E4552] border-[#E0D6CA] hover:border-[#302832]/40'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Main Studio</span>
              </button>

              {BOOKSHELF_VOLUMES.map((vol) => {
                const isSelected = activeRoom === vol.roomId;
                return (
                  <button
                    key={vol.id}
                    type="button"
                    onClick={() => onSelectRoom(vol.roomId)}
                    className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer border ${
                      isSelected
                        ? 'bg-[#302832] text-[#F8F3EE] border-[#302832]'
                        : 'bg-[#FCF9F4] text-[#302832] border-[#E0D6CA] hover:border-[#302832]/45'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 shrink-0"
                      style={{ backgroundColor: vol.spineColor }}
                      aria-hidden="true"
                    />
                    <span>{vol.title}</span>
                    {vol.comingSoon && (
                      <span className="font-mono text-[9px] tracking-wider uppercase text-[#765C48] opacity-85">
                        · Soon
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="hidden sm:block font-mono text-[10px] tracking-wider uppercase text-[#765C48] text-center mt-2">
              Drag to orbit · Scroll to zoom · Click books, hanging ID cards, frames, tech board, or desk envelope
            </p>
          </div>
        </nav>
      )}
    </>
  );
}
