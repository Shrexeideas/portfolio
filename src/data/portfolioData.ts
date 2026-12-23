/**
 * CENTRALIZED PORTFOLIO CONTENT DATA
 * ----------------------------------------------------------------------------
 * Edit this file to add your real photographs, graphic design images,
 * project screenshots, GitHub repository links, live demo URLs,
 * and your Contact QR code image.
 *
 * Asset conventions:
 *   - Photographs: `/public/photos/...` -> `'/photos/my-shot.jpg'`
 *   - Design works: `/public/design/...` -> `'/design/poster-1.png'`
 *   - Tech screenshots: `/public/projects/...` -> `'/projects/netra-vaidya.png'`
 *   - Contact QR code: `/public/assets/contact-qr.png` -> `'/assets/contact-qr.png'`
 */

export type RoomId =
  | 'overview'
  | 'photography'
  | 'design'
  | 'tech'
  | 'film';

export type HomepageDisciplineId =
  | 'photography'
  | 'video-editing'
  | 'graphic-design'
  | 'tech-experiments'
  | 'film-videography';

export interface DisciplineOverview {
  id: HomepageDisciplineId;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  accentHex: string;
  targetRoom: RoomId;
  comingSoon?: boolean;
  highlights: string[];
}

export interface BookshelfVolume {
  id: string;
  indexLabel: string;
  title: string;
  subtitle: string;
  spineLabel: string;
  roomId: RoomId;
  spineColor: string;
  accentColor: string;
  height: number;
  thickness: number;
  tilt: number;
  shelfIndex: number;
  comingSoon?: boolean;
}

export type PhotoPresentation = 'framed' | 'polaroid' | 'hanging' | 'contact-sheet';
export type PhotoCategory =
  | 'All'
  | 'Portraits & People'
  | 'Street & Architecture'
  | 'Light & Shadow'
  | 'Editorial & Still Life';

export interface PhotoEntry {
  id: string;
  title: string;
  collection: Exclude<PhotoCategory, 'All'>;
  presentation: PhotoPresentation;
  /**
   * Replace `null` with your uploaded photograph path, e.g. '/photos/sunset-frame.jpg'
   */
  imageSrc: string | null;
  aspect: 'portrait' | 'landscape' | 'square';
  caption: string;
  /**
   * Optional EXIF / camera notes when supplied
   */
  cameraNote: string;
  paletteSwatch: string;
}

export interface DesignCardEntry {
  id: string;
  roleTitle: string;
  category: string;
  organizationOrContext: string;
  dates: string | null;
  summary: string;
  focusAreas: string[];
  badgeColor: string;
  /**
   * Add your graphic design image paths here when ready, e.g. ['/design/poster-1.png']
   */
  assetImages: string[];
  placeholderNote: string;
}

export type TechCategory =
  | 'All'
  | 'AI & Machine Learning'
  | 'Generative AI'
  | 'AI Agents & Automation'
  | 'Game Development'
  | 'Research & Experiments'
  | 'Tech Stack';

export interface TechHangingCard {
  id: string;
  title: string;
  category: Exclude<TechCategory, 'All'>;
  subtitle: string;
  accentColor: string;
  linkedProjectId?: string;
}

export interface TechProjectEntry {
  id: string;
  title: string;
  category: Exclude<TechCategory, 'All' | 'Tech Stack'>;
  summary: string;
  technologies: string[];
  accentColor: string;
  /**
   * Add real screenshot paths (e.g. '/projects/netra-vaidya.png') when available
   */
  screenshots: string[];
  /**
   * Set to your real repository / live deployment URL when ready
   */
  githubUrl: string | null;
  liveDemoUrl: string | null;
  notes: string;
}

export interface TechStackGroup {
  group: string;
  items: string[];
}

export interface StickyShowcaseCard {
  id: string;
  index: string;
  discipline: string;
  title: string;
  summary: string;
  highlights: string[];
  accentHex: string;
  targetRoom: RoomId;
  itemId?: string;
}

export interface ContactProfile {
  greeting: string;
  invitationCopy: string;
  email: string | null;
  linkedinUrl: string | null;
  githubUrl: string | null;
  instagramUrl: string | null;
  /**
   * Replace `null` with your supplied QR asset path, e.g. '/assets/contact-qr.png'
   */
  qrCodeImageSrc: string | null;
  qrPlaceholderNote: string;
}

export const CREATIVE_IDENTITY = {
  name: 'Shreedha Gajawelly',
  roleLine: 'Visual Storyteller · Video Editor · Designer · AI & Game Builder',
  heroHeadline: 'A mind full of stories. A world of visuals.',
  heroIntro:
    'A creative universe where photography, graphic design, video editing, technology, and imagination live together. From rhythm-driven narrative edits and visual identity systems to multimodal diagnostic AI and interactive worlds, every medium is a room inside one evolving studio.',
  skills: [
    'Photography',
    'Video Editing',
    'Graphic Design',
    'AI & Machine Learning',
    'Game Development',
    'Creative Experiments',
  ],
  videoEditingProfile: {
    title: 'Video Editing & Post-Production',
    summary:
      'Active across narrative pacing, montage rhythm, sound-synced cuts, color grading, and motion titles. While Film & Videography is marked Coming Soon until enough original footage is curated, video editing remains an active pillar of my creative work.',
    craftPoints: [
      'Narrative & montage pacing',
      'Audio-synced rhythm & sound design',
      'Color grading & look consistency',
      'Editorial titles & motion graphics',
    ],
  },
};

/**
 * CONTACT EXPERIENCE DATA
 * Update `email`, `linkedinUrl`, `githubUrl`, `instagramUrl`, and `qrCodeImageSrc`
 * with your verified links and supplied QR image asset.
 */
export const CONTACT_INFO: ContactProfile = {
  greeting: 'Leave a note at the studio desk',
  invitationCopy:
    'Open to thoughtful creative collaborations across photography, graphic direction, video editing, AI experiments, and interactive web experiences.',
  email: 's85481536@gmail.com',
  linkedinUrl: null,
  githubUrl: null,
  instagramUrl: null,
  qrCodeImageSrc: null,
  qrPlaceholderNote:
    'Place your QR image at /public/assets/contact-qr.png and set qrCodeImageSrc in src/data/portfolioData.ts.',
};

export const HOMEPAGE_DISCIPLINES: DisciplineOverview[] = [
  {
    id: 'photography',
    index: '01',
    title: 'Photography',
    subtitle: 'The Visual Archive',
    description:
      'Framed compositions, Polaroid studies, hanging gallery prints, and contact sheets exploring light, stillness, and candid geometry.',
    accentHex: '#E7A2CA',
    targetRoom: 'photography',
    highlights: ['Framed Prints', 'Polaroid Studies', 'Contact Sheets'],
  },
  {
    id: 'video-editing',
    index: '02',
    title: 'Video Editing',
    subtitle: 'Rhythm, Cuts & Grading',
    description:
      'Story-first post-production combining rhythmic montage, sound-reactive timing, color grading, and atmospheric pacing.',
    accentHex: '#FDBA74',
    targetRoom: 'film',
    highlights: ['Narrative Pacing', 'Color Grading', 'Sound Sync'],
  },
  {
    id: 'graphic-design',
    index: '03',
    title: 'Graphic Design',
    subtitle: 'The Design Atelier',
    description:
      'Visual identity systems, campus creative leadership at Anurag University, posters, promotional graphics, and typographic experiments.',
    accentHex: '#B9A4D0',
    targetRoom: 'design',
    highlights: ['Lead at Anurag Univ.', 'Brand Identity', 'Posters & Direction'],
  },
  {
    id: 'tech-experiments',
    index: '04',
    title: 'Tech & Experiments',
    subtitle: 'The Machine Library',
    description:
      'Applied AI & ML research, Generative AI workflows, AI agents, interactive games like NOVA, and diagnostic systems like Netra-Vaidya.',
    accentHex: '#80D6B7',
    targetRoom: 'tech',
    highlights: ['AI & ML', 'Game Dev', 'Agents & Research'],
  },
  {
    id: 'film-videography',
    index: '05',
    title: 'Film & Videography',
    subtitle: 'The Film Cabinet',
    description:
      'A dedicated screening room for upcoming cinematography and short-form motion pieces—currently being curated.',
    accentHex: '#E5BF45',
    targetRoom: 'film',
    comingSoon: true,
    highlights: ['Coming Soon', 'Cinematography', 'Screening Room'],
  },
];

export const BOOKSHELF_VOLUMES: BookshelfVolume[] = [
  {
    id: 'vol-visual-archive',
    indexLabel: '01',
    title: 'The Visual Archive',
    subtitle: 'Photography',
    spineLabel: '01 · VISUAL ARCHIVE',
    roomId: 'photography',
    spineColor: '#DF8CB8',
    accentColor: '#302832',
    height: 1.48,
    thickness: 0.25,
    tilt: -0.05,
    shelfIndex: 0,
  },
  {
    id: 'vol-design-atelier',
    indexLabel: '02',
    title: 'The Design Atelier',
    subtitle: 'Graphic Design',
    spineLabel: '02 · DESIGN ATELIER',
    roomId: 'design',
    spineColor: '#A68AC8',
    accentColor: '#302832',
    height: 1.56,
    thickness: 0.26,
    tilt: 0.03,
    shelfIndex: 1,
  },
  {
    id: 'vol-machine-library',
    indexLabel: '03',
    title: 'The Machine Library',
    subtitle: 'Tech & Experiments',
    spineLabel: '03 · MACHINE LIBRARY',
    roomId: 'tech',
    spineColor: '#63C6A2',
    accentColor: '#302832',
    height: 1.44,
    thickness: 0.25,
    tilt: -0.03,
    shelfIndex: 2,
  },
  {
    id: 'vol-film-cabinet',
    indexLabel: '04',
    title: 'The Film Cabinet',
    subtitle: 'Film & Videography (Coming Soon)',
    spineLabel: '04 · FILM CABINET',
    roomId: 'film',
    spineColor: '#DFB030',
    accentColor: '#302832',
    height: 1.38,
    thickness: 0.24,
    tilt: 0.06,
    shelfIndex: 3,
    comingSoon: true,
  },
];

export const PHOTO_CATEGORIES: PhotoCategory[] = [
  'All',
  'Portraits & People',
  'Street & Architecture',
  'Light & Shadow',
  'Editorial & Still Life',
];

/**
 * PHOTOGRAPHY GALLERY ITEMS
 * Replace `imageSrc: null` with your own photo URLs (e.g. '/photos/frame-01.jpg').
 * While `imageSrc` is null, clean archival placeholder plates are displayed so
 * no fake or stock photographs are misrepresented as your work.
 */
export const PHOTOGRAPHY_ITEMS: PhotoEntry[] = [
  {
    id: 'photo-slot-01',
    title: 'Archival Plate 01 — Window Light Study',
    collection: 'Light & Shadow',
    presentation: 'framed',
    imageSrc: null,
    aspect: 'portrait',
    caption: 'Awaiting your uploaded photograph — ideal for a vertical natural-light frame.',
    cameraNote: 'Add imageSrc & optional EXIF in portfolioData.ts',
    paletteSwatch: '#E7A2CA',
  },
  {
    id: 'photo-slot-02',
    title: 'Archival Plate 02 — Quiet Portrait',
    collection: 'Portraits & People',
    presentation: 'polaroid',
    imageSrc: null,
    aspect: 'square',
    caption: 'Polaroid mount slot ready for a candid portrait or character study.',
    cameraNote: 'Add imageSrc & optional EXIF in portfolioData.ts',
    paletteSwatch: '#B9A4D0',
  },
  {
    id: 'photo-slot-03',
    title: 'Archival Plate 03 — Geometry in Passing',
    collection: 'Street & Architecture',
    presentation: 'framed',
    imageSrc: null,
    aspect: 'landscape',
    caption: 'Wide framed slot suited for street symmetry or architectural lines.',
    cameraNote: 'Add imageSrc & optional EXIF in portfolioData.ts',
    paletteSwatch: '#80D6B7',
  },
  {
    id: 'photo-slot-04',
    title: 'Archival Plate 04 — Hanging Print Strip',
    collection: 'Editorial & Still Life',
    presentation: 'hanging',
    imageSrc: null,
    aspect: 'portrait',
    caption: 'Clothesline print slot designed for tactile still-life or editorial objects.',
    cameraNote: 'Add imageSrc & optional EXIF in portfolioData.ts',
    paletteSwatch: '#E5BF45',
  },
  {
    id: 'photo-slot-05',
    title: 'Archival Plate 05 — Dusk Contact Sheet',
    collection: 'Light & Shadow',
    presentation: 'contact-sheet',
    imageSrc: null,
    aspect: 'landscape',
    caption: 'Contact-sheet sequence slot for multi-frame light studies or behind-the-scenes rolls.',
    cameraNote: 'Add imageSrc & optional EXIF in portfolioData.ts',
    paletteSwatch: '#A77D98',
  },
  {
    id: 'photo-slot-06',
    title: 'Archival Plate 06 — Campus & Courtyard',
    collection: 'Street & Architecture',
    presentation: 'polaroid',
    imageSrc: null,
    aspect: 'square',
    caption: 'Polaroid print slot ready for warm afternoon architecture or campus moments.',
    cameraNote: 'Add imageSrc & optional EXIF in portfolioData.ts',
    paletteSwatch: '#765C48',
  },
];

/**
 * ROOM B: GRAPHIC DESIGN — HANGING ID CARDS
 * Genuine role and discipline entries without fabricated clients, dates, or metrics.
 */
export const GRAPHIC_DESIGN_CARDS: DesignCardEntry[] = [
  {
    id: 'design-anurag-lead',
    roleTitle: 'Graphic Design Lead — Anurag University',
    category: 'Leadership & Visual Systems',
    organizationOrContext: 'Anurag University',
    dates: null,
    summary:
      'Leading visual communication, event identity, and design craft across campus initiatives—guiding cohesive typography, color systems, and print/digital collateral.',
    focusAreas: ['Creative Direction', 'Campus Event Identity', 'Design Review & Mentorship'],
    badgeColor: '#E7A2CA',
    assetImages: [],
    placeholderNote: 'Add your Anurag University design artifacts & dates in portfolioData.ts.',
  },
  {
    id: 'design-branding',
    roleTitle: 'Branding Projects',
    category: 'Brand Systems',
    organizationOrContext: 'Identity & Mark Craft',
    dates: null,
    summary:
      'Developing cohesive brand worlds anchored in expressive logotypes, balanced typographic pairings, and warm, memorable color palettes.',
    focusAreas: ['Logo Systems', 'Brand Guidelines', 'Typography Pairing'],
    badgeColor: '#B9A4D0',
    assetImages: [],
    placeholderNote: 'Add branding boards or logo sheets to assetImages[] in portfolioData.ts.',
  },
  {
    id: 'design-visual-identity',
    roleTitle: 'Visual Identity Design',
    category: 'Identity & Art Direction',
    organizationOrContext: 'Editorial & Digital Systems',
    dates: null,
    summary:
      'Translating concepts into unified visual languages across social campaigns, digital decks, badges, and modular layout templates.',
    focusAreas: ['Color Systems', 'Grid Architecture', 'Collateral Kits'],
    badgeColor: '#80D6B7',
    assetImages: [],
    placeholderNote: 'Add visual identity spreads to assetImages[] in portfolioData.ts.',
  },
  {
    id: 'design-posters',
    roleTitle: 'Posters & Promotional Graphics',
    category: 'Print & Campaign Design',
    organizationOrContext: 'Keynotes, Clubs & Showcases',
    dates: null,
    summary:
      'Designing high-impact posters, announcements, and promotional graphics that balance strong hierarchy with playful editorial character.',
    focusAreas: ['Poster Composition', 'Event Promotion', 'Display Typography'],
    badgeColor: '#E5BF45',
    assetImages: [],
    placeholderNote: 'Add poster artworks to assetImages[] in portfolioData.ts.',
  },
  {
    id: 'design-experiments',
    roleTitle: 'Graphic Design Experiments',
    category: 'Exploration',
    organizationOrContext: 'Personal Studio Studies',
    dates: null,
    summary:
      'Experimental poster studies, tactile paper textures, kinetic type explorations, and cross-medium studies bridging print sensibilities with 3D web.',
    focusAreas: ['Experimental Type', 'Texture & Print Craft', 'Visual Play'],
    badgeColor: '#FDBA74',
    assetImages: [],
    placeholderNote: 'Add personal design studies to assetImages[] in portfolioData.ts.',
  },
  {
    id: 'design-direction',
    roleTitle: 'Creative Direction',
    category: 'Concept & Storytelling',
    organizationOrContext: 'Cross-Medium Curation',
    dates: null,
    summary:
      'Connecting photography, video editing, and graphic design into unified visual storytelling—defining moodboards, pacing, and aesthetic coherence.',
    focusAreas: ['Moodboarding', 'Visual Storytelling', 'Cross-Media Cohesion'],
    badgeColor: '#A77D98',
    assetImages: [],
    placeholderNote: 'Add creative direction moodboards to assetImages[] in portfolioData.ts.',
  },
];

export const TECH_CATEGORIES: TechCategory[] = [
  'All',
  'AI & Machine Learning',
  'Generative AI',
  'AI Agents & Automation',
  'Game Development',
  'Research & Experiments',
  'Tech Stack',
];

/**
 * 6 Hanging Tech Cards inside Room C (The Machine Library)
 */
export const TECH_HANGING_CARDS: TechHangingCard[] = [
  {
    id: 'tech-card-aiml',
    title: 'AI & Machine Learning',
    category: 'AI & Machine Learning',
    subtitle: 'Netra-Vaidya · Multimodal Diagnostics',
    accentColor: '#63C6A2',
    linkedProjectId: 'tech-netra-vaidya',
  },
  {
    id: 'tech-card-genai',
    title: 'Generative AI',
    category: 'Generative AI',
    subtitle: 'Creative Prototypes & Multimodal Prompts',
    accentColor: '#DFB030',
    linkedProjectId: 'tech-genai-studio',
  },
  {
    id: 'tech-card-agents',
    title: 'AI Agents & Automation',
    category: 'AI Agents & Automation',
    subtitle: 'Modular Tool-Calling & Workflows',
    accentColor: '#A68AC8',
    linkedProjectId: 'tech-ai-agents',
  },
  {
    id: 'tech-card-gamedev',
    title: 'Game Development',
    category: 'Game Development',
    subtitle: 'NOVA · Interactive Games Platform',
    accentColor: '#DF8CB8',
    linkedProjectId: 'tech-nova-games',
  },
  {
    id: 'tech-card-research',
    title: 'Research & Experiments',
    category: 'Research & Experiments',
    subtitle: 'Federated Learning & Explainable AI',
    accentColor: '#76B59C',
    linkedProjectId: 'tech-federated-xai',
  },
  {
    id: 'tech-card-stack',
    title: 'Technology Stack',
    category: 'Tech Stack',
    subtitle: 'Python · Java · React · PyTorch · Docker',
    accentColor: '#C59B76',
  },
];

/**
 * ROOM C: TECH & EXPERIMENTS
 * Grounded in your real project areas without inventing fake URLs or metrics.
 */
export const TECH_PROJECTS: TechProjectEntry[] = [
  {
    id: 'tech-netra-vaidya',
    title: 'Netra-Vaidya — Multimodal AI Diagnostic System',
    category: 'AI & Machine Learning',
    summary:
      'A multimodal AI diagnostic project combining medical imaging analysis and clinical context to assist diagnostic reasoning with interpretability in mind.',
    technologies: ['Python', 'TensorFlow', 'PyTorch', 'FastAPI', 'React'],
    accentColor: '#80D6B7',
    screenshots: [],
    githubUrl: null,
    liveDemoUrl: null,
    notes: 'Add your Netra-Vaidya screenshots, GitHub URL, or demo link in src/data/portfolioData.ts.',
  },
  {
    id: 'tech-nova-games',
    title: 'NOVA — Interactive Games Platform',
    category: 'Game Development',
    summary:
      'An interactive games platform focused on responsive play loops, crisp visual feedback, and accessible browser-first game experiences.',
    technologies: ['React', 'TypeScript', 'Java', 'Spring Boot'],
    accentColor: '#E7A2CA',
    screenshots: [],
    githubUrl: null,
    liveDemoUrl: null,
    notes: 'Add NOVA gameplay screenshots and repository/deployment links in src/data/portfolioData.ts.',
  },
  {
    id: 'tech-ai-agents',
    title: 'AI Automation & Agent Workflows',
    category: 'AI Agents & Automation',
    summary:
      'Modular agent pipelines and structured tool-calling workflows built to automate multi-step synthesis, retrieval, and developer productivity tasks.',
    technologies: ['Python', 'LangChain', 'FastAPI', 'Docker'],
    accentColor: '#B9A4D0',
    screenshots: [],
    githubUrl: null,
    liveDemoUrl: null,
    notes: 'Add workflow diagrams or repo links in src/data/portfolioData.ts.',
  },
  {
    id: 'tech-genai-studio',
    title: 'Generative AI Creative Prototypes',
    category: 'Generative AI',
    summary:
      'Explorations in multimodal prompting, structured generation, and human-in-the-loop creative interfaces pairing generative models with editorial craft.',
    technologies: ['Python', 'LangChain', 'React', 'FastAPI'],
    accentColor: '#E5BF45',
    screenshots: [],
    githubUrl: null,
    liveDemoUrl: null,
    notes: 'Add prototype screenshots and repo links in src/data/portfolioData.ts.',
  },
  {
    id: 'tech-federated-xai',
    title: 'Federated Learning & Explainable AI Research',
    category: 'Research & Experiments',
    summary:
      'Research explorations investigating privacy-preserving decentralized training via Federated Learning alongside Explainable AI (XAI) attribution methods.',
    technologies: ['Python', 'PyTorch', 'TensorFlow', 'SQL'],
    accentColor: '#80D6B7',
    screenshots: [],
    githubUrl: null,
    liveDemoUrl: null,
    notes: 'Add paper notes, plots, or repository links in src/data/portfolioData.ts.',
  },
];

export const TECH_STACK_GROUPS: TechStackGroup[] = [
  {
    group: 'Languages & Data',
    items: ['Python', 'Java', 'SQL', 'TypeScript'],
  },
  {
    group: 'Web & Backend',
    items: ['React', 'Spring Boot', 'FastAPI'],
  },
  {
    group: 'AI, ML & Agents',
    items: ['TensorFlow', 'PyTorch', 'LangChain'],
  },
  {
    group: 'Tooling & Infra',
    items: ['Git', 'Docker'],
  },
];

/**
 * Sticky Stacking Project Cards for Homepage Editorial Showcase
 */
export const STICKY_SHOWCASE_CARDS: StickyShowcaseCard[] = [
  {
    id: 'sticky-netra',
    index: '01',
    discipline: 'AI & Machine Learning',
    title: 'Netra-Vaidya',
    summary:
      'Multimodal AI diagnostic architecture unifying medical image evaluation and structured clinical reasoning with interpretability.',
    highlights: ['Python', 'PyTorch', 'TensorFlow', 'FastAPI'],
    accentHex: '#80D6B7',
    targetRoom: 'tech',
    itemId: 'tech-netra-vaidya',
  },
  {
    id: 'sticky-nova',
    index: '02',
    discipline: 'Game Development',
    title: 'NOVA — Interactive Games Platform',
    summary:
      'Browser-first interactive games environment designed around playful visual feedback, crisp controls, and clean architecture.',
    highlights: ['React', 'TypeScript', 'Java', 'Spring Boot'],
    accentHex: '#E7A2CA',
    targetRoom: 'tech',
    itemId: 'tech-nova-games',
  },
  {
    id: 'sticky-anurag',
    index: '03',
    discipline: 'Graphic Design Leadership',
    title: 'Graphic Design Lead — Anurag University',
    summary:
      'Directing campus visual identity systems, event posters, typography standards, and collaborative creative production.',
    highlights: ['Creative Direction', 'Brand Systems', 'Posters & Print'],
    accentHex: '#B9A4D0',
    targetRoom: 'design',
    itemId: 'design-anurag-lead',
  },
  {
    id: 'sticky-federated',
    index: '04',
    discipline: 'Research & Experiments',
    title: 'Federated Learning & Explainable AI',
    summary:
      'Investigating privacy-preserving decentralized model training paired with transparent feature attribution.',
    highlights: ['Federated Learning', 'Explainable AI', 'PyTorch', 'SQL'],
    accentHex: '#E5BF45',
    targetRoom: 'tech',
    itemId: 'tech-federated-xai',
  },
];
