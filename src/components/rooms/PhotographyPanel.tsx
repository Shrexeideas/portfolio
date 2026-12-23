import { useEffect, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Expand,
  Maximize2,
  Minimize2,
  X,
} from 'lucide-react';
import {
  PHOTOGRAPHY_ITEMS,
  PHOTO_CATEGORIES,
  type PhotoCategory,
  type PhotoEntry,
} from '../../data/portfolioData';
import {
  cycleLightboxIndex,
  filterPhotographyItems,
} from '../../studio/portfolioLogic';

interface PhotographyPanelProps {
  selectedCategory: PhotoCategory;
  onSelectCategory: (cat: PhotoCategory) => void;
  lightboxPhotoId: string | null;
  onOpenLightbox: (photoId: string) => void;
  onCloseLightbox: () => void;
  onClosePanel: () => void;
}

const PRESENTATION_LABELS: Record<PhotoEntry['presentation'], string> = {
  framed: 'Framed Print',
  polaroid: 'Polaroid',
  hanging: 'Hanging Print',
  'contact-sheet': 'Contact Sheet',
};

export default function PhotographyPanel({
  selectedCategory,
  onSelectCategory,
  lightboxPhotoId,
  onOpenLightbox,
  onCloseLightbox,
  onClosePanel,
}: PhotographyPanelProps) {
  const [exhibitionExpanded, setExhibitionExpanded] = useState(false);

  const filteredItems = filterPhotographyItems(selectedCategory, PHOTOGRAPHY_ITEMS);
  const activeIndex = lightboxPhotoId
    ? filteredItems.findIndex((item) => item.id === lightboxPhotoId)
    : -1;
  const activePhoto = activeIndex >= 0 ? filteredItems[activeIndex] : null;

  useEffect(() => {
    if (!activePhoto) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseLightbox();
      } else if (e.key === 'ArrowRight') {
        const nextIdx = cycleLightboxIndex(activeIndex, 1, filteredItems.length);
        if (nextIdx >= 0) onOpenLightbox(filteredItems[nextIdx].id);
      } else if (e.key === 'ArrowLeft') {
        const prevIdx = cycleLightboxIndex(activeIndex, -1, filteredItems.length);
        if (prevIdx >= 0) onOpenLightbox(filteredItems[prevIdx].id);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activePhoto, activeIndex, filteredItems, onCloseLightbox, onOpenLightbox]);

  return (
    <>
      <aside
        aria-label="Photography Room Gallery"
        className={`w-full flex flex-col bg-[#FCF9F4] border border-[#302832]/15 shadow-2xl transition-all duration-300 ${
          exhibitionExpanded
            ? 'max-w-[92vw] max-h-[80vh]'
            : 'max-w-[540px] max-h-[76vh]'
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#E5DDD3]">
          <div>
            <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#765C48]">
              Room A · The Visual Archive
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#302832] mt-1">
              Photography Exhibition
            </h2>
            <p className="text-xs text-[#6B616E] mt-1">
              Framed compositions, Polaroids, hanging prints, and contact sheets.
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setExhibitionExpanded((e) => !e)}
              title={exhibitionExpanded ? 'Compact Drawer' : 'Expand Editorial Exhibition'}
              aria-label={exhibitionExpanded ? 'Compact Drawer' : 'Expand Editorial Exhibition'}
              className="p-2 text-[#5E5263] hover:text-[#302832] hover:bg-[#EFE7DE] transition-colors cursor-pointer"
            >
              {exhibitionExpanded ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Expand className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onClosePanel}
              aria-label="Close Photography Panel"
              className="p-2 text-[#5E5263] hover:text-[#302832] hover:bg-[#EFE7DE] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="px-6 py-3 border-b border-[#E5DDD3] flex flex-wrap gap-2 bg-[#F8F3EE]">
          {PHOTO_CATEGORIES.map((category) => {
            const active = category === selectedCategory;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onSelectCategory(category)}
                className={`px-3 py-1 text-xs font-medium tracking-wide transition-colors cursor-pointer border ${
                  active
                    ? 'bg-[#302832] text-[#F8F3EE] border-[#302832]'
                    : 'bg-[#FCF9F4] text-[#5E5263] border-[#D8CFC4] hover:border-[#A77D98]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Art-Directed Responsive Masonry / Exhibition Grid */}
        <div className="p-6 overflow-y-auto studio-scroll space-y-5">
          <div
            className={`grid gap-4 ${
              exhibitionExpanded
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                : 'grid-cols-1 sm:grid-cols-2'
            }`}
          >
            {filteredItems.map((item) => {
              const isPolaroid = item.presentation === 'polaroid';
              const isContact = item.presentation === 'contact-sheet';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenLightbox(item.id)}
                  className={`group text-left transition-transform duration-300 hover:-translate-y-0.5 cursor-pointer bg-[#FFFDF9] border border-[#DDD3C7] p-3 ${
                    isPolaroid ? 'pb-5 shadow-md' : ''
                  }`}
                >
                  <div
                    className={`relative w-full overflow-hidden border border-[#E6DDD2] ${
                      item.aspect === 'portrait'
                        ? 'aspect-[4/5]'
                        : item.aspect === 'square'
                          ? 'aspect-square'
                          : 'aspect-[4/3]'
                    }`}
                  >
                    {item.imageSrc ? (
                      <img
                        src={item.imageSrc}
                        alt={item.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex flex-col items-center justify-center p-4 text-center"
                        style={{
                          background: isContact
                            ? 'repeating-linear-gradient(0deg, #2B242D, #2B242D 28px, #3B323E 28px, #3B323E 30px)'
                            : `linear-gradient(145deg, ${item.paletteSwatch}28 0%, #EFE6DC 100%)`,
                        }}
                      >
                        <Camera
                          className={`w-6 h-6 mb-2 ${
                            isContact ? 'text-[#E7A2CA]' : 'text-[#765C48]'
                          }`}
                        />
                        <span
                          className={`font-mono text-[10px] tracking-[0.18em] uppercase ${
                            isContact ? 'text-[#F8F3EE]' : 'text-[#5E5263]'
                          }`}
                        >
                          {PRESENTATION_LABELS[item.presentation]}
                        </span>
                        <span
                          className={`text-[11px] mt-1 leading-snug ${
                            isContact ? 'text-[#CFC3D2]' : 'text-[#765C48]'
                          }`}
                        >
                          Upload photo slot
                        </span>
                      </div>
                    )}
                    {/* Hover Caption & Fullscreen Indicator */}
                    <div className="absolute inset-x-0 bottom-0 p-2.5 bg-[#2B242D]/88 text-[#F8F3EE] text-[11px] opacity-0 group-hover:opacity-100 transition-opacity">
                      {item.caption}
                    </div>
                    <span className="absolute top-2 right-2 p-1.5 bg-[#FCF9F4]/95 text-[#302832] opacity-0 group-hover:opacity-100 transition-opacity">
                      <Maximize2 className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div className="mt-3">
                    <p className="font-mono text-[10px] tracking-wider uppercase text-[#765C48]">
                      {item.collection} · {PRESENTATION_LABELS[item.presentation]}
                    </p>
                    <h3 className="font-serif text-base text-[#302832] mt-0.5 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-[#817786] mt-1">{item.cameraNote}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="p-3.5 bg-[#F4ECE4] border border-[#E0D4C8] text-xs text-[#5E5263] leading-relaxed">
            Place real photographs inside{' '}
            <code className="font-mono text-[11px] text-[#302832]">/public/photos/</code> and set{' '}
            <code className="font-mono text-[11px] text-[#302832]">imageSrc</code> (plus optional EXIF notes) in{' '}
            <code className="font-mono text-[11px] text-[#302832]">src/data/portfolioData.ts</code>.
          </div>
        </div>
      </aside>

      {/* Fullscreen Lightbox Modal */}
      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-50 bg-[#231D25]/92 flex items-center justify-center p-4 sm:p-8"
        >
          <div className="relative w-full max-w-4xl bg-[#FCF9F4] border border-[#302832]/20 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E5DDD3] bg-[#F8F3EE]">
              <div>
                <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-[#765C48]">
                  {activePhoto.collection} · {PRESENTATION_LABELS[activePhoto.presentation]} ·{' '}
                  {activeIndex + 1} / {filteredItems.length}
                </p>
                <h3 className="font-serif text-xl text-[#302832]">{activePhoto.title}</h3>
              </div>
              <button
                type="button"
                onClick={onCloseLightbox}
                aria-label="Close Lightbox"
                className="p-2 text-[#5E5263] hover:text-[#302832] hover:bg-[#EAE0D5] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative bg-[#F2EAE0] flex items-center justify-center min-h-[340px] max-h-[65vh] p-6">
              {activePhoto.imageSrc ? (
                <img
                  src={activePhoto.imageSrc}
                  alt={activePhoto.title}
                  className="max-h-[58vh] w-auto object-contain shadow-lg"
                />
              ) : (
                <div
                  className="w-full max-w-lg aspect-[4/3] border-2 border-dashed border-[#A77D98]/60 flex flex-col items-center justify-center p-8 text-center"
                  style={{
                    background: `linear-gradient(145deg, ${activePhoto.paletteSwatch}24 0%, #FAF5EE 100%)`,
                  }}
                >
                  <Camera className="w-10 h-10 text-[#765C48] mb-3" />
                  <p className="font-serif text-2xl text-[#302832]">{activePhoto.title}</p>
                  <p className="text-sm text-[#5E5263] mt-2 max-w-md">{activePhoto.caption}</p>
                  <p className="font-mono text-xs text-[#765C48] mt-4">
                    {activePhoto.cameraNote}
                  </p>
                </div>
              )}

              <button
                type="button"
                aria-label="Previous Photograph"
                onClick={() => {
                  const prevIdx = cycleLightboxIndex(activeIndex, -1, filteredItems.length);
                  if (prevIdx >= 0) onOpenLightbox(filteredItems[prevIdx].id);
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 bg-[#FCF9F4] border border-[#D8CFC4] text-[#302832] hover:bg-[#302832] hover:text-[#FCF9F4] transition-colors cursor-pointer shadow"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Next Photograph"
                onClick={() => {
                  const nextIdx = cycleLightboxIndex(activeIndex, 1, filteredItems.length);
                  if (nextIdx >= 0) onOpenLightbox(filteredItems[nextIdx].id);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 bg-[#FCF9F4] border border-[#D8CFC4] text-[#302832] hover:bg-[#302832] hover:text-[#FCF9F4] transition-colors cursor-pointer shadow"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#5E5263] bg-[#FCF9F4] border-t border-[#E5DDD3]">
              <p>{activePhoto.caption}</p>
              <span className="font-mono text-[11px] text-[#765C48] shrink-0">
                {activePhoto.cameraNote} · Use ← / → or ESC
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
