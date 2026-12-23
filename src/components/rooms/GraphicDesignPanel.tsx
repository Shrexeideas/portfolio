import { useState } from 'react';
import { Award, Expand, Layers, Minimize2, X } from 'lucide-react';
import {
  GRAPHIC_DESIGN_CARDS,
  type DesignCardEntry,
} from '../../data/portfolioData';

interface GraphicDesignPanelProps {
  selectedCardId: string | null;
  onSelectCard: (cardId: string) => void;
  onClosePanel: () => void;
}

export default function GraphicDesignPanel({
  selectedCardId,
  onSelectCard,
  onClosePanel,
}: GraphicDesignPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const activeCard: DesignCardEntry =
    GRAPHIC_DESIGN_CARDS.find((c) => c.id === selectedCardId) ?? GRAPHIC_DESIGN_CARDS[0];

  return (
    <aside
      aria-label="Graphic Design Atelier Panel"
      className={`w-full flex flex-col bg-[#FCF9F4] border border-[#302832]/15 shadow-2xl transition-all duration-300 ${
        expanded ? 'max-w-[90vw] max-h-[80vh]' : 'max-w-[540px] max-h-[76vh]'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#E5DDD3]">
        <div>
          <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#765C48]">
            Room B · The Design Atelier
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#302832] mt-1">
            Hanging ID Cards &amp; Design Direction
          </h2>
          <p className="text-xs text-[#6B616E] mt-1">
            Select any suspended studio card in 3D or below to explore design roles and branding craft.
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            title={expanded ? 'Compact View' : 'Expand Editorial Timeline'}
            aria-label={expanded ? 'Compact View' : 'Expand Editorial Timeline'}
            className="p-2 text-[#5E5263] hover:text-[#302832] hover:bg-[#EFE7DE] transition-colors cursor-pointer"
          >
            {expanded ? <Minimize2 className="w-4 h-4" /> : <Expand className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onClosePanel}
            aria-label="Close Graphic Design Panel"
            className="p-2 text-[#5E5263] hover:text-[#302832] hover:bg-[#EFE7DE] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Hanging Card Selector Strip */}
      <div className="px-6 py-3.5 border-b border-[#E5DDD3] bg-[#F8F3EE] overflow-x-auto">
        <div className="flex gap-2 min-w-max">
          {GRAPHIC_DESIGN_CARDS.map((card) => {
            const isSelected = card.id === activeCard.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectCard(card.id)}
                className={`px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer border text-left flex items-center gap-2 ${
                  isSelected
                    ? 'bg-[#302832] text-[#F8F3EE] border-[#302832]'
                    : 'bg-[#FCF9F4] text-[#4E4552] border-[#D8CFC4] hover:border-[#B9A4D0]'
                }`}
              >
                <span
                  className="w-2 h-2 shrink-0"
                  style={{ backgroundColor: card.badgeColor }}
                  aria-hidden="true"
                />
                <span>{card.roleTitle.split('—')[0].trim()}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Floating Card Detail */}
      <div className="p-6 overflow-y-auto studio-scroll space-y-5">
        <div className="border border-[#DED4C8] bg-[#FFFDF9] overflow-hidden shadow-sm">
          <div
            className="px-5 py-3 flex items-center justify-between text-[#302832]"
            style={{ backgroundColor: activeCard.badgeColor + '55' }}
          >
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase font-semibold">
              {activeCard.category}
            </span>
            <Award className="w-4 h-4 text-[#302832]" />
          </div>

          <div className="p-5 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-[#765C48]">
                  {activeCard.organizationOrContext}
                </p>
                <h3 className="font-serif text-2xl text-[#302832] mt-1 leading-snug">
                  {activeCard.roleTitle}
                </h3>
              </div>
              {activeCard.dates && (
                <span className="font-mono text-[11px] text-[#765C48]">
                  {activeCard.dates}
                </span>
              )}
            </div>

            <p className="text-sm text-[#4E4552] leading-relaxed">{activeCard.summary}</p>

            <div className="pt-2 border-t border-[#ECE4DA]">
              <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#765C48] mb-2">
                Core Focus
              </p>
              <p className="text-xs font-medium text-[#302832]">
                {activeCard.focusAreas.join(' · ')}
              </p>
            </div>

            <div className="pt-2 border-t border-[#ECE4DA]">
              <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#765C48] mb-2.5">
                Design Boards &amp; Artifacts
              </p>
              {activeCard.assetImages.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {activeCard.assetImages.map((imgSrc, i) => (
                    <img
                      key={i}
                      src={imgSrc}
                      alt={`${activeCard.roleTitle} sample ${i + 1}`}
                      loading="lazy"
                      className="w-full aspect-[4/3] object-cover border border-[#E5DDD3]"
                    />
                  ))}
                </div>
              ) : (
                <div className="p-4 border border-dashed border-[#B9A4D0] bg-[#F8F3EE] flex items-start gap-3">
                  <Layers className="w-4 h-4 text-[#765C48] mt-0.5 shrink-0" />
                  <p className="text-xs text-[#5E5263] leading-relaxed">
                    {activeCard.placeholderNote}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
