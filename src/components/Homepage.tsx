import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  Cpu,
  Film,
  Layers,
  Scissors,
  Sparkles,
} from 'lucide-react';
import {
  CREATIVE_IDENTITY,
  HOMEPAGE_DISCIPLINES,
  PHOTOGRAPHY_ITEMS,
  STICKY_SHOWCASE_CARDS,
  type HomepageDisciplineId,
  type RoomId,
  type StickyShowcaseCard,
} from '../data/portfolioData';
import { HeroObjectsCanvas } from '../three/HeroObjectsCanvas';
import { prefersReducedMotion } from '../three/webglUtils';
import { ContactInvitationCard } from './ContactInvitationCard';
import { MagneticButton } from './MagneticButton';

interface HomepageProps {
  onExploreStudio: (initialRoom?: RoomId) => void;
  isZoomingIntoClouds?: boolean;
}

const DISCIPLINE_ICONS: Record<HomepageDisciplineId, typeof Camera> = {
  photography: Camera,
  'video-editing': Scissors,
  'graphic-design': Layers,
  'tech-experiments': Cpu,
  'film-videography': Film,
};

function StickyProjectCardItem({
  card,
  index,
  total,
  progress,
  reduced,
  onEnterRoom,
}: {
  card: StickyShowcaseCard;
  index: number;
  total: number;
  progress: number;
  reduced: boolean;
  onEnterRoom: (room: RoomId) => void;
}) {
  const start = index / total;
  const targetScale = 1 - (total - 1 - index) * 0.045;
  const localT =
    progress <= start ? 0 : Math.min(1, (progress - start) / Math.max(0.01, 1 - start));
  const scale = reduced ? 1 : 1 - (1 - targetScale) * localT;

  return (
    <div className="sticky" style={{ top: `${88 + index * 22}px` }}>
      <article
        style={{
          transform: `scale(${scale.toFixed(4)})`,
          transformOrigin: 'top center',
          transition: reduced ? undefined : 'transform 120ms linear',
        }}
        className="rounded-2xl border border-[#765C48]/20 bg-[#FDFCF9] shadow-lg p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
      >
        <div className="lg:col-span-8 space-y-3">
          <div className="flex items-center gap-3">
            <span
              className="inline-block w-3 h-3 rounded-full"
              style={{ backgroundColor: card.accentHex }}
              aria-hidden="true"
            />
            <span className="font-mono text-xs text-[#855E77]">
              {card.index} · {card.discipline}
            </span>
          </div>
          <h3 className="font-serif text-2xl sm:text-4xl text-[#342D36]">{card.title}</h3>
          <p className="text-sm sm:text-base text-[#4C434E] leading-relaxed max-w-[60ch]">
            {card.summary}
          </p>
          <p className="font-mono text-xs text-[#765C48] pt-1">
            {card.highlights.join(' · ')}
          </p>
        </div>

        <div className="lg:col-span-4 flex lg:justify-end">
          <button
            type="button"
            onClick={() => onEnterRoom(card.targetRoom)}
            className="inline-flex items-center gap-2 rounded-full border border-[#342D36] px-5 py-2.5 text-xs font-medium text-[#342D36] hover:bg-[#342D36] hover:text-[#F8F3EE] transition-colors cursor-pointer"
          >
            <span>Open in 3D Studio</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </article>
    </div>
  );
}

export function Homepage({
  onExploreStudio,
  isZoomingIntoClouds = false,
}: HomepageProps) {
  const reduced = prefersReducedMotion();
  const heroWords = CREATIVE_IDENTITY.heroHeadline.split(' ');
  const [heroRevealed, setHeroRevealed] = useState(reduced);

  const marqueeRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLElement | null>(null);
  const [marqueeProgress, setMarqueeProgress] = useState(0.5);
  const [stickyProgress, setStickyProgress] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const id = window.requestAnimationFrame(() => setHeroRevealed(true));
    return () => window.cancelAnimationFrame(id);
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    let rafPending = false;

    const updateScroll = () => {
      rafPending = false;
      const vh = window.innerHeight || 900;

      if (marqueeRef.current) {
        const rect = marqueeRef.current.getBoundingClientRect();
        const total = vh + rect.height;
        const p = Math.max(0, Math.min(1, (vh - rect.top) / Math.max(1, total)));
        setMarqueeProgress(p);
      }

      if (stickyRef.current) {
        const rect = stickyRef.current.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - vh);
        const p = Math.max(0, Math.min(1, -rect.top / scrollable));
        setStickyProgress(p);
      }
    };

    const onScroll = () => {
      if (!rafPending) {
        rafPending = true;
        window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reduced]);

  const topRowShift = reduced ? 0 : (marqueeProgress - 0.5) * 220;
  const bottomRowShift = reduced ? 0 : -(marqueeProgress - 0.5) * 220;

  const topPhotoRow = PHOTOGRAPHY_ITEMS.slice(0, 3);
  const bottomPhotoRow = PHOTOGRAPHY_ITEMS.slice(3, 6);

  return (
    <div
      className={`min-h-screen bg-[#F8F3EE] text-[#342D36] flex flex-col transition-all duration-500 ease-out origin-center ${
        isZoomingIntoClouds ? 'scale-[1.05] opacity-85' : 'scale-100 opacity-100'
      }`}
    >
      {/* Top Bar Contract: [Brand wordmark] — [4 single-line nav links] — [1 primary CTA] */}
      <header className="sticky top-0 z-30 border-b border-[#765C48]/15 bg-[#F8F3EE]/95">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10 h-16 flex items-center justify-between gap-6">
          <a
            href="#top"
            className="font-serif text-xl sm:text-2xl tracking-tight text-[#342D36] whitespace-nowrap shrink-0"
          >
            {CREATIVE_IDENTITY.name}
          </a>

          <nav
            aria-label="Creative disciplines"
            className="hidden lg:flex items-center gap-6 text-sm text-[#4C434E]"
          >
            <button
              type="button"
              onClick={() => onExploreStudio('photography')}
              className="hover:text-[#342D36] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Photography
            </button>
            <button
              type="button"
              onClick={() => onExploreStudio('design')}
              className="hover:text-[#342D36] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Graphic Design
            </button>
            <button
              type="button"
              onClick={() => onExploreStudio('tech')}
              className="hover:text-[#342D36] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Tech &amp; Experiments
            </button>
            <button
              type="button"
              onClick={() => onExploreStudio('film')}
              className="inline-flex items-center gap-2 hover:text-[#342D36] underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Film &amp; Videography</span>
              <span className="font-mono text-[10px] tracking-wider uppercase text-[#855E77]">
                Coming Soon
              </span>
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <MagneticButton
              onClick={() => onExploreStudio('overview')}
              className="inline-flex items-center gap-2 rounded-full bg-[#342D36] px-5 py-2.5 text-xs font-medium tracking-wide text-[#F8F3EE] hover:bg-[#251F27] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Explore the Studio</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </MagneticButton>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split Section */}
        <section className="mx-auto max-w-[1280px] px-6 lg:px-10 pt-10 pb-14 lg:pt-14 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center py-2">
              <p className="text-xs sm:text-sm text-[#855E77] tracking-wide mb-4">
                Creative Studio <span aria-hidden="true">·</span> Visual Storyteller &amp; Technologist
              </p>

              {/* Animated Word-by-Word Serif Headline */}
              <h1 className="font-serif text-[clamp(2.6rem,4.8vw,4.35rem)] leading-[1.04] tracking-tight text-[#342D36] mb-6">
                {heroWords.map((word, idx) => (
                  <span
                    key={`${word}-${idx}`}
                    style={{
                      transitionProperty: 'opacity, transform',
                      transitionDuration: '520ms',
                      transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                      transitionDelay: reduced ? '0ms' : `${idx * 45}ms`,
                      opacity: heroRevealed ? 1 : 0,
                      transform: heroRevealed ? 'translateY(0px)' : 'translateY(12px)',
                    }}
                    className="inline-block mr-[0.26em]"
                  >
                    {word}
                  </span>
                ))}
              </h1>

              <p className="text-base sm:text-[17px] leading-relaxed text-[#4C434E] max-w-[58ch] mb-7">
                {CREATIVE_IDENTITY.heroIntro}
              </p>

              {/* Clean unboxed skill line highlighting Video Editing alongside all active crafts */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-[#765C48] mb-8 pb-6 border-b border-[#765C48]/15">
                {CREATIVE_IDENTITY.skills.map((skill, idx) => (
                  <span key={skill} className="inline-flex items-center gap-3">
                    <span>{skill}</span>
                    {idx < CREATIVE_IDENTITY.skills.length - 1 && (
                      <span aria-hidden="true" className="text-[#A77D98]">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <MagneticButton
                  onClick={() => onExploreStudio('overview')}
                  data-testid="explore-studio-cta"
                  className="inline-flex items-center gap-2.5 rounded-full bg-[#342D36] px-7 py-3.5 text-sm font-medium text-[#F8F3EE] hover:bg-[#251F27] transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#E7A2CA]" aria-hidden="true" />
                  <span>Explore the Studio</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </MagneticButton>

                <a
                  href="#disciplines"
                  className="inline-flex items-center gap-2 rounded-full border border-[#765C48]/30 px-6 py-3.5 text-sm font-medium text-[#342D36] hover:border-[#342D36] transition-colors"
                >
                  <span>Browse Disciplines</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <HeroObjectsCanvas />
            </div>
          </div>

          {/* 4-point Studio Bookshelf Index Strip */}
          <div className="mt-12 pt-8 border-t border-[#765C48]/15 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <button
              type="button"
              onClick={() => onExploreStudio('photography')}
              className="text-left group cursor-pointer"
            >
              <p className="font-mono text-xs text-[#855E77]">01 · Room A</p>
              <p className="font-serif text-xl text-[#342D36] mt-1 group-hover:text-[#855E77] transition-colors">
                The Visual Archive
              </p>
              <p className="text-xs text-[#817786] mt-1">Photography gallery &amp; contact sheets</p>
            </button>
            <button
              type="button"
              onClick={() => onExploreStudio('design')}
              className="text-left group cursor-pointer"
            >
              <p className="font-mono text-xs text-[#855E77]">02 · Room B</p>
              <p className="font-serif text-xl text-[#342D36] mt-1 group-hover:text-[#855E77] transition-colors">
                The Design Atelier
              </p>
              <p className="text-xs text-[#817786] mt-1">Hanging ID cards &amp; brand direction</p>
            </button>
            <button
              type="button"
              onClick={() => onExploreStudio('tech')}
              className="text-left group cursor-pointer"
            >
              <p className="font-mono text-xs text-[#855E77]">03 · Room C</p>
              <p className="font-serif text-xl text-[#342D36] mt-1 group-hover:text-[#855E77] transition-colors">
                The Machine Library
              </p>
              <p className="text-xs text-[#817786] mt-1">AI/ML, agents, NOVA &amp; Netra-Vaidya</p>
            </button>
            <button
              type="button"
              onClick={() => onExploreStudio('film')}
              className="text-left group cursor-pointer"
            >
              <p className="font-mono text-xs text-[#855E77]">04 · Room D</p>
              <p className="font-serif text-xl text-[#342D36] mt-1 group-hover:text-[#855E77] transition-colors">
                The Film Cabinet
              </p>
              <p className="text-xs text-[#817786] mt-1">Film &amp; Videography — Coming Soon</p>
            </button>
          </div>
        </section>

        {/* Creative Disciplines Grid */}
        <section
          id="disciplines"
          className="border-t border-[#765C48]/15 bg-[#F5F0E8]/70 py-16 lg:py-20"
        >
          <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs text-[#855E77] tracking-wide mb-2">
                  Curated Rooms <span aria-hidden="true">·</span> Enter via the 3D Bookshelf
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#342D36]">
                  Creative Disciplines
                </h2>
              </div>
              <p className="text-sm text-[#817786] max-w-md">
                Select any discipline to glide through the clouds into its dedicated corner of the 3D creative universe.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {HOMEPAGE_DISCIPLINES.map((item) => {
                const Icon = DISCIPLINE_ICONS[item.id];
                return (
                  <article
                    key={item.id}
                    className="group rounded-2xl border border-[#765C48]/15 bg-[#FDFCF9] p-7 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-5">
                        <div className="flex items-center gap-3">
                          <span
                            className="inline-block w-3 h-3 rounded-full"
                            style={{ backgroundColor: item.accentHex }}
                            aria-hidden="true"
                          />
                          <span className="font-mono text-xs text-[#817786] tabular-nums">
                            {item.index}.
                          </span>
                        </div>
                        <Icon className="w-4 h-4 text-[#765C48]" aria-hidden="true" />
                      </div>

                      <h3 className="font-serif text-2xl text-[#342D36] mb-1">{item.title}</h3>
                      <p className="text-xs text-[#855E77] mb-3">
                        {item.subtitle}
                        {item.comingSoon ? ' · Coming Soon' : ''}
                      </p>
                      <p className="text-sm leading-relaxed text-[#4C434E] mb-6">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#765C48]/10 flex items-center justify-between gap-4">
                      <span className="text-xs text-[#817786] truncate">
                        {item.highlights.join(' · ')}
                      </span>
                      <button
                        type="button"
                        onClick={() => onExploreStudio(item.targetRoom)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#342D36] hover:text-[#855E77] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>{item.comingSoon ? 'Preview Room' : 'Enter Room'}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Scroll-Linked Horizontal Photography Marquee (Top Row Right, Bottom Row Left) */}
        <section
          ref={marqueeRef}
          aria-label="Visual Archive Scroll Marquee"
          className="border-t border-[#765C48]/15 py-16 lg:py-20 bg-[#F8F3EE] overflow-hidden"
        >
          <div className="mx-auto max-w-[1280px] px-6 lg:px-10 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs text-[#855E77] tracking-wide mb-2">
                01 <span aria-hidden="true">·</span> Visual Archive Preview
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#342D36]">
                Light, Framing &amp; Stillness
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onExploreStudio('photography')}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#342D36] hover:text-[#855E77] cursor-pointer"
            >
              <span>Enter Photography Exhibition</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-5">
            <div
              style={{
                transform: `translate3d(${topRowShift.toFixed(1)}px, 0, 0)`,
                transition: reduced ? undefined : 'transform 100ms linear',
              }}
              className="flex gap-5 px-6 lg:px-10 justify-center"
            >
              {topPhotoRow.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => onExploreStudio('photography')}
                  className="shrink-0 w-[260px] sm:w-[340px] rounded-2xl overflow-hidden border border-[#765C48]/15 bg-[#FDFCF9] text-left group cursor-pointer"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    {photo.imageSrc ? (
                      <img
                        src={photo.imageSrc}
                        alt={photo.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex flex-col items-center justify-center p-5 text-center"
                        style={{
                          background: `linear-gradient(135deg, ${photo.paletteSwatch}28 0%, #EFE6DC 100%)`,
                        }}
                      >
                        <Camera className="w-6 h-6 text-[#765C48] mb-2" aria-hidden="true" />
                        <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#5E5263]">
                          {photo.collection}
                        </span>
                        <span className="font-serif text-base text-[#342D36] mt-1">
                          {photo.title}
                        </span>
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>

            <div
              style={{
                transform: `translate3d(${bottomRowShift.toFixed(1)}px, 0, 0)`,
                transition: reduced ? undefined : 'transform 100ms linear',
              }}
              className="flex gap-5 px-6 lg:px-10 justify-center"
            >
              {bottomPhotoRow.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => onExploreStudio('photography')}
                  className="shrink-0 w-[260px] sm:w-[340px] rounded-2xl overflow-hidden border border-[#765C48]/15 bg-[#FDFCF9] text-left group cursor-pointer"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    {photo.imageSrc ? (
                      <img
                        src={photo.imageSrc}
                        alt={photo.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div
                        className="w-full h-full flex flex-col items-center justify-center p-5 text-center"
                        style={{
                          background: `linear-gradient(135deg, ${photo.paletteSwatch}28 0%, #EFE6DC 100%)`,
                        }}
                      >
                        <Camera className="w-6 h-6 text-[#765C48] mb-2" aria-hidden="true" />
                        <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#5E5263]">
                          {photo.collection}
                        </span>
                        <span className="font-serif text-base text-[#342D36] mt-1">
                          {photo.title}
                        </span>
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Sticky Stacking Project Cards */}
        <section
          ref={stickyRef}
          aria-label="Selected Works & Research"
          className="border-t border-[#765C48]/15 bg-[#F5F0E8]/75 py-16 lg:py-24"
        >
          <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
            <div className="mb-12">
              <p className="text-xs text-[#855E77] tracking-wide mb-2">
                Selected Highlights <span aria-hidden="true">·</span> Design &amp; Engineering
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#342D36]">
                Featured Worlds &amp; Systems
              </h2>
            </div>

            <div className="space-y-8 pb-8">
              {STICKY_SHOWCASE_CARDS.map((card, idx) => (
                <StickyProjectCardItem
                  key={card.id}
                  card={card}
                  index={idx}
                  total={STICKY_SHOWCASE_CARDS.length}
                  progress={stickyProgress}
                  reduced={reduced}
                  onEnterRoom={onExploreStudio}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Dedicated Video Editing Identity Section */}
        <section
          id="video-editing-craft"
          className="border-t border-[#765C48]/15 py-16 lg:py-20 bg-[#F8F3EE]"
        >
          <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
            <div className="rounded-2xl border border-[#765C48]/15 bg-[#FDFCF9] p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7">
                <p className="text-xs text-[#855E77] mb-2">
                  Active Craft <span aria-hidden="true">·</span> Post-Production &amp; Rhythm
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#342D36] mb-4">
                  {CREATIVE_IDENTITY.videoEditingProfile.title}
                </h2>
                <p className="text-base leading-relaxed text-[#4C434E] max-w-[60ch]">
                  {CREATIVE_IDENTITY.videoEditingProfile.summary}
                </p>
              </div>
              <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[#765C48]/15 pt-6 lg:pt-0 lg:pl-8">
                <p className="font-mono text-xs text-[#765C48] mb-4">Editing Focus</p>
                <ul className="space-y-3 text-sm text-[#342D36]">
                  {CREATIVE_IDENTITY.videoEditingProfile.craftPoints.map((point, idx) => (
                    <li key={point} className="flex items-center gap-3">
                      <span className="font-mono text-xs text-[#855E77] tabular-nums">
                        0{idx + 1}.
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Invitation Section */}
        <section
          id="contact"
          className="border-t border-[#765C48]/15 py-16 lg:py-20 bg-[#F5F0E8]/70"
        >
          <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
            <ContactInvitationCard variant="section" />
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer (Zero Writing) */}
      <footer className="border-t border-[#765C48]/15 bg-[#F5F0E8] py-8">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#817786]">
          <p>
            © {new Date().getFullYear()} {CREATIVE_IDENTITY.name}{' '}
            <span aria-hidden="true">·</span> The Creative Universe
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => onExploreStudio('photography')}
              className="hover:text-[#342D36] cursor-pointer"
            >
              Photography
            </button>
            <button
              type="button"
              onClick={() => onExploreStudio('design')}
              className="hover:text-[#342D36] cursor-pointer"
            >
              Graphic Design
            </button>
            <button
              type="button"
              onClick={() => onExploreStudio('tech')}
              className="hover:text-[#342D36] cursor-pointer"
            >
              Tech &amp; Experiments
            </button>
            <button
              type="button"
              onClick={() => onExploreStudio('film')}
              className="hover:text-[#342D36] cursor-pointer"
            >
              Film &amp; Videography
            </button>
            <a href="#contact" className="hover:text-[#342D36]">
              Contact
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
