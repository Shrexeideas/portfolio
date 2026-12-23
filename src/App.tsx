/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { ContactInvitationCard } from './components/ContactInvitationCard';
import { Homepage } from './components/Homepage';
import StudioHUD from './components/StudioHUD';
import FilmComingSoonPanel from './components/rooms/FilmComingSoonPanel';
import GraphicDesignPanel from './components/rooms/GraphicDesignPanel';
import PhotographyPanel from './components/rooms/PhotographyPanel';
import TechExperimentsPanel from './components/rooms/TechExperimentsPanel';
import {
  GRAPHIC_DESIGN_CARDS,
  type PhotoCategory,
  type RoomId,
  type TechCategory,
} from './data/portfolioData';
import {
  ROOM_METADATA,
  parseInitialRouteParams,
} from './studio/portfolioLogic';
import CloudTransitionOverlay from './three/CloudTransitionOverlay';
import StudioWorldCanvas from './three/StudioWorldCanvas';
import { prefersReducedMotion } from './three/webglUtils';

type AppStage = 'homepage' | 'cloud-transition' | 'studio';

export default function App() {
  const initialRoute =
    typeof window !== 'undefined'
      ? parseInitialRouteParams(window.location.search)
      : { autostart: false, initialRoom: 'overview' as RoomId };

  const [stage, setStage] = useState<AppStage>(
    initialRoute.autostart ? 'studio' : 'homepage',
  );
  const [isZoomingIntoClouds, setIsZoomingIntoClouds] = useState<boolean>(false);
  const [studioVisible, setStudioVisible] = useState<boolean>(initialRoute.autostart);
  const [activeRoom, setActiveRoom] = useState<RoomId>(initialRoute.initialRoom);
  const [pendingRoom, setPendingRoom] = useState<RoomId>(initialRoute.initialRoom);
  const [cameraResetNonce, setCameraResetNonce] = useState<number>(0);

  // Room Panel, Controls & Contact Modal State
  const [panelOpen, setPanelOpen] = useState<boolean>(
    initialRoute.autostart && initialRoute.initialRoom !== 'overview',
  );
  const [controlsVisible, setControlsVisible] = useState<boolean>(true);
  const [contactOpen, setContactOpen] = useState<boolean>(false);

  // Room A: Photography
  const [photoCategory, setPhotoCategory] = useState<PhotoCategory>('All');
  const [lightboxPhotoId, setLightboxPhotoId] = useState<string | null>(null);

  // Room B: Graphic Design
  const [selectedDesignId, setSelectedDesignId] = useState<string>(
    GRAPHIC_DESIGN_CARDS[0].id,
  );

  // Room C: Tech & Experiments
  const [techCategory, setTechCategory] = useState<TechCategory>('All');
  const [selectedTechId, setSelectedTechId] = useState<string | null>(null);

  const handleExploreStudio = useCallback((initialRoom: RoomId = 'overview') => {
    setPendingRoom(initialRoom);
    setActiveRoom(initialRoom);
    setPanelOpen(initialRoom !== 'overview');
    setLightboxPhotoId(null);
    setSelectedTechId(null);
    setContactOpen(false);
    setStudioVisible(false);

    if (prefersReducedMotion()) {
      setIsZoomingIntoClouds(false);
      setStage('cloud-transition');
      return;
    }

    // Brief subtle zoom-forward on the homepage before clouds sweep in
    setIsZoomingIntoClouds(true);
    window.setTimeout(() => {
      setStage('cloud-transition');
      setIsZoomingIntoClouds(false);
    }, 240);
  }, []);

  const handleRevealStudio = useCallback(() => {
    setStudioVisible(true);
  }, []);

  const handleCloudComplete = useCallback(() => {
    setStudioVisible(true);
    setStage('studio');
  }, []);

  const handleEnterRoom = useCallback((roomId: RoomId) => {
    setActiveRoom(roomId);
    setPanelOpen(roomId !== 'overview');
    setContactOpen(false);
    setCameraResetNonce((n) => n + 1);
    if (roomId !== 'photography') {
      setLightboxPhotoId(null);
    }
    if (roomId !== 'tech') {
      setSelectedTechId(null);
    }
  }, []);

  const handleSelectPhoto = useCallback((photoId?: string) => {
    setActiveRoom('photography');
    setPanelOpen(true);
    setContactOpen(false);
    if (photoId) {
      setPhotoCategory('All');
      setLightboxPhotoId(photoId);
    }
  }, []);

  const handleSelectDesignCard = useCallback((cardId: string) => {
    setActiveRoom('design');
    setSelectedDesignId(cardId);
    setPanelOpen(true);
    setContactOpen(false);
  }, []);

  const handleSelectTechCard = useCallback((category: TechCategory, projectId?: string) => {
    setActiveRoom('tech');
    setTechCategory(category);
    setSelectedTechId(projectId ?? null);
    setPanelOpen(true);
    setContactOpen(false);
  }, []);

  const handleSelectFilmRoom = useCallback(() => {
    setActiveRoom('film');
    setPanelOpen(true);
    setContactOpen(false);
  }, []);

  const handleExitToHomepage = useCallback(() => {
    setStage('homepage');
    setStudioVisible(false);
    setPanelOpen(false);
    setContactOpen(false);
    setLightboxPhotoId(null);
    setActiveRoom('overview');
  }, []);

  // Global ESC key navigation inside studio
  useEffect(() => {
    if (stage !== 'studio') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (contactOpen) {
        setContactOpen(false);
      } else if (lightboxPhotoId) {
        setLightboxPhotoId(null);
      } else if (panelOpen) {
        setPanelOpen(false);
      } else if (activeRoom !== 'overview') {
        handleEnterRoom('overview');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, contactOpen, lightboxPhotoId, panelOpen, activeRoom, handleEnterRoom]);

  const showStudio = stage === 'studio' || (stage === 'cloud-transition' && studioVisible);

  return (
    <div
      data-stage={stage}
      data-room={activeRoom}
      className="min-h-screen w-full bg-[#F8F3EE] text-[#342D36]"
    >
      {/* Preserved Editorial Homepage */}
      {stage === 'homepage' || (stage === 'cloud-transition' && !studioVisible) ? (
        <Homepage
          onExploreStudio={handleExploreStudio}
          isZoomingIntoClouds={isZoomingIntoClouds}
        />
      ) : null}

      {/* Interactive 3D Creative Studio World */}
      {showStudio && (
        <main className="fixed inset-0 w-screen h-screen overflow-hidden">
          <StudioWorldCanvas
            activeRoom={activeRoom}
            cameraResetNonce={cameraResetNonce}
            onEnterRoom={handleEnterRoom}
            onSelectPhoto={handleSelectPhoto}
            onSelectDesignCard={handleSelectDesignCard}
            onSelectTechCard={handleSelectTechCard}
            onSelectFilmRoom={handleSelectFilmRoom}
            onOpenContact={() => setContactOpen(true)}
          />

          <StudioHUD
            activeRoom={activeRoom}
            panelOpen={panelOpen}
            controlsVisible={controlsVisible}
            onToggleControls={() => setControlsVisible((v) => !v)}
            onSelectRoom={handleEnterRoom}
            onTogglePanel={() => setPanelOpen((v) => !v)}
            onResetCamera={() => setCameraResetNonce((n) => n + 1)}
            onOpenContact={() => setContactOpen(true)}
            onExitToHomepage={handleExitToHomepage}
          />

          {/* Floating Room Detail / Exhibition Drawer */}
          {panelOpen && activeRoom !== 'overview' && (
            <div className="fixed z-20 right-4 sm:right-6 top-20 bottom-24 left-4 sm:left-auto flex items-start justify-end pointer-events-none">
              <div className="pointer-events-auto w-full sm:w-auto flex justify-end">
                {activeRoom === 'photography' && (
                  <PhotographyPanel
                    selectedCategory={photoCategory}
                    onSelectCategory={setPhotoCategory}
                    lightboxPhotoId={lightboxPhotoId}
                    onOpenLightbox={setLightboxPhotoId}
                    onCloseLightbox={() => setLightboxPhotoId(null)}
                    onClosePanel={() => setPanelOpen(false)}
                  />
                )}
                {activeRoom === 'design' && (
                  <GraphicDesignPanel
                    selectedCardId={selectedDesignId}
                    onSelectCard={setSelectedDesignId}
                    onClosePanel={() => setPanelOpen(false)}
                  />
                )}
                {activeRoom === 'tech' && (
                  <TechExperimentsPanel
                    selectedCategory={techCategory}
                    onSelectCategory={setTechCategory}
                    selectedProjectId={selectedTechId}
                    onSelectProject={setSelectedTechId}
                    onClosePanel={() => setPanelOpen(false)}
                  />
                )}
                {activeRoom === 'film' && (
                  <FilmComingSoonPanel onClosePanel={() => setPanelOpen(false)} />
                )}
              </div>
            </div>
          )}

          {/* Studio Contact Invitation Modal */}
          {contactOpen && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Studio Contact Invitation"
              className="fixed inset-0 z-40 bg-[#231D25]/65 flex items-center justify-center p-4"
            >
              <ContactInvitationCard
                variant="modal"
                onClose={() => setContactOpen(false)}
              />
            </div>
          )}
        </main>
      )}

      {/* Volumetric 3D Cloud Fly-Through Transition */}
      {stage === 'cloud-transition' && (
        <CloudTransitionOverlay
          targetLabel={
            pendingRoom === 'overview'
              ? 'Entering the Creative Studio'
              : `Entering ${ROOM_METADATA[pendingRoom].bookTitle}`
          }
          onRevealStudio={handleRevealStudio}
          onComplete={handleCloudComplete}
        />
      )}
    </div>
  );
}
