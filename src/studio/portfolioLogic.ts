import {
  BOOKSHELF_VOLUMES,
  PHOTOGRAPHY_ITEMS,
  TECH_PROJECTS,
  type BookshelfVolume,
  type PhotoCategory,
  type PhotoEntry,
  type RoomId,
  type TechCategory,
  type TechProjectEntry,
} from '../data/portfolioData';

export interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export interface RoomEnvironmentMeta {
  id: RoomId;
  label: string;
  bookTitle: string;
  accentHex: string;
  pose: CameraPose;
  description: string;
}

/**
 * Spatial layout of the 3D Creative Studio:
 * - Center Back Wall (z ~ -5.2): Interactive Star-Atlas Bookshelf & Desk
 * - West Alcove (x ~ -7.2, z ~ -1.8): Room A — Photography Studio & Wall Gallery
 * - Northwest / Upper Wall (x ~ -4.5, z ~ -5.0): Room B — Graphic Design Atelier (Hanging ID Cards)
 * - East Alcove (x ~ +7.2, z ~ -1.8): Room C — Tech & Experiments Lab (Pegboard & Futuristic Desk)
 * - South-East Corner (x ~ +5.4, z ~ +3.6): Room D — Film & Videography Cabinet (Coming Soon)
 */
export const ROOM_METADATA: Record<RoomId, RoomEnvironmentMeta> = {
  overview: {
    id: 'overview',
    label: 'Main Studio',
    bookTitle: 'Studio Overview',
    accentHex: '#A77D98',
    pose: {
      position: [0, 3.85, 9.8],
      target: [0, 1.85, -1.6],
      fov: 45,
    },
    description:
      'Explore the central bookshelf, warm wood creative desk, hanging ID cards, framed gallery, and film corner.',
  },
  photography: {
    id: 'photography',
    label: 'Photography',
    bookTitle: 'The Visual Archive',
    accentHex: '#E7A2CA',
    pose: {
      position: [-3.1, 2.55, 1.4],
      target: [-7.4, 2.25, -1.4],
      fov: 42,
    },
    description:
      'Framed studies, Polaroids, hanging prints, and contact sheets ready for your uploaded photography.',
  },
  design: {
    id: 'design',
    label: 'Graphic Design',
    bookTitle: 'The Design Atelier',
    accentHex: '#B9A4D0',
    pose: {
      position: [-3.2, 2.75, -0.5],
      target: [-4.6, 2.55, -5.2],
      fov: 40,
    },
    description:
      'Interactive hanging ID cards showcasing Graphic Design Lead at Anurag University, branding, identity, and posters.',
  },
  tech: {
    id: 'tech',
    label: 'Tech & Experiments',
    bookTitle: 'The Machine Library',
    accentHex: '#80D6B7',
    pose: {
      position: [2.25, 2.35, 0.55],
      target: [7.55, 2.2, -1.0],
      fov: 44,
    },
    description:
      'A whimsical futuristic workspace for AI/ML, Generative AI, AI Agents, Game Development, and Research.',
  },
  film: {
    id: 'film',
    label: 'Film & Videography',
    bookTitle: 'The Film Cabinet',
    accentHex: '#E5BF45',
    pose: {
      position: [1.55, 2.3, 5.95],
      target: [6.05, 1.5, 2.85],
      fov: 43,
    },
    description:
      'A cinematic screening corner with a film camera, projector, and spinning reels — Coming Soon.',
  },
};

export function getRoomPose(roomId: RoomId): CameraPose {
  return ROOM_METADATA[roomId]?.pose ?? ROOM_METADATA.overview.pose;
}

export function findVolumeByRoom(roomId: RoomId): BookshelfVolume | undefined {
  return BOOKSHELF_VOLUMES.find((vol) => vol.roomId === roomId);
}

export function filterPhotographyItems(
  category: PhotoCategory,
  items: PhotoEntry[] = PHOTOGRAPHY_ITEMS,
): PhotoEntry[] {
  if (category === 'All') {
    return items;
  }
  return items.filter((item) => item.collection === category);
}

export function cycleLightboxIndex(
  currentIndex: number,
  delta: 1 | -1,
  total: number,
): number {
  if (total <= 0) return -1;
  if (currentIndex < 0 || currentIndex >= total) return 0;
  return (currentIndex + delta + total) % total;
}

export function filterTechProjects(
  category: TechCategory,
  projects: TechProjectEntry[] = TECH_PROJECTS,
): TechProjectEntry[] {
  if (category === 'All' || category === 'Tech Stack') {
    return projects;
  }
  return projects.filter((p) => p.category === category);
}

export function dampScalar(
  current: number,
  target: number,
  lambda: number,
  dt: number,
): number {
  const safeDt = Math.max(0, Math.min(dt, 0.1));
  const factor = 1 - Math.exp(-lambda * safeDt);
  return current + (target - current) * factor;
}

export function dampCameraPose(
  current: CameraPose,
  target: CameraPose,
  lambda: number,
  dt: number,
  reducedMotion = false,
): CameraPose {
  if (reducedMotion) {
    return {
      position: [...target.position] as [number, number, number],
      target: [...target.target] as [number, number, number],
      fov: target.fov,
    };
  }
  return {
    position: [
      dampScalar(current.position[0], target.position[0], lambda, dt),
      dampScalar(current.position[1], target.position[1], lambda, dt),
      dampScalar(current.position[2], target.position[2], lambda, dt),
    ],
    target: [
      dampScalar(current.target[0], target.target[0], lambda, dt),
      dampScalar(current.target[1], target.target[1], lambda, dt),
      dampScalar(current.target[2], target.target[2], lambda, dt),
    ],
    fov: dampScalar(current.fov, target.fov, lambda, dt),
  };
}

export function poseDistance(a: CameraPose, b: CameraPose): number {
  const dx = a.position[0] - b.position[0];
  const dy = a.position[1] - b.position[1];
  const dz = a.position[2] - b.position[2];
  const tx = a.target[0] - b.target[0];
  const ty = a.target[1] - b.target[1];
  const tz = a.target[2] - b.target[2];
  return Math.hypot(dx, dy, dz) + Math.hypot(tx, ty, tz);
}

export interface InitialRouteParams {
  autostart: boolean;
  initialRoom: RoomId;
}

export function parseInitialRouteParams(search: string): InitialRouteParams {
  const params = new URLSearchParams(search);
  const autostartRaw = params.get('autostart');
  const roomRaw = params.get('room');
  const validRooms: RoomId[] = ['overview', 'photography', 'design', 'tech', 'film'];
  const initialRoom =
    roomRaw && validRooms.includes(roomRaw as RoomId)
      ? (roomRaw as RoomId)
      : 'overview';
  return {
    autostart: autostartRaw === '1' || autostartRaw === 'true' || roomRaw !== null,
    initialRoom,
  };
}

export interface ContactLinkItem {
  id: 'email' | 'linkedin' | 'github' | 'instagram';
  label: string;
  href: string;
  displayValue: string;
}

export function getConfiguredContactLinks(profile: {
  email: string | null;
  linkedinUrl: string | null;
  githubUrl: string | null;
  instagramUrl: string | null;
}): ContactLinkItem[] {
  const links: ContactLinkItem[] = [];
  if (profile.email) {
    links.push({
      id: 'email',
      label: 'Email',
      href: `mailto:${profile.email}`,
      displayValue: profile.email,
    });
  }
  if (profile.linkedinUrl) {
    links.push({
      id: 'linkedin',
      label: 'LinkedIn',
      href: profile.linkedinUrl,
      displayValue: 'Connect on LinkedIn',
    });
  }
  if (profile.githubUrl) {
    links.push({
      id: 'github',
      label: 'GitHub',
      href: profile.githubUrl,
      displayValue: 'View GitHub',
    });
  }
  if (profile.instagramUrl) {
    links.push({
      id: 'instagram',
      label: 'Instagram',
      href: profile.instagramUrl,
      displayValue: 'Follow on Instagram',
    });
  }
  return links;
}
