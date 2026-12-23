import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cycleLightboxIndex,
  dampCameraPose,
  filterPhotographyItems,
  filterTechProjects,
  findVolumeByRoom,
  getConfiguredContactLinks,
  getRoomPose,
  parseInitialRouteParams,
  poseDistance,
  ROOM_METADATA,
} from './portfolioLogic';
import { TECH_HANGING_CARDS } from '../data/portfolioData';

test('getRoomPose returns distinct camera coordinates for every room', () => {
  const overview = getRoomPose('overview');
  const photo = getRoomPose('photography');
  const design = getRoomPose('design');
  const tech = getRoomPose('tech');
  const film = getRoomPose('film');

  assert.notDeepEqual(overview.position, photo.position);
  assert.notDeepEqual(photo.target, tech.target);
  assert.notDeepEqual(design.target, film.target);
  assert.equal(ROOM_METADATA.film.bookTitle, 'The Film Cabinet');
});

test('findVolumeByRoom resolves bookshelf navigation volumes', () => {
  assert.equal(findVolumeByRoom('photography')?.title, 'The Visual Archive');
  assert.equal(findVolumeByRoom('design')?.title, 'The Design Atelier');
  assert.equal(findVolumeByRoom('tech')?.title, 'The Machine Library');
  assert.equal(findVolumeByRoom('film')?.title, 'The Film Cabinet');
  assert.equal(findVolumeByRoom('overview'), undefined);
});

test('filterPhotographyItems filters by collection cleanly', () => {
  const all = filterPhotographyItems('All');
  const light = filterPhotographyItems('Light & Shadow');
  assert.equal(all.length >= 6, true);
  assert.equal(light.every((item) => item.collection === 'Light & Shadow'), true);
  assert.equal(light.length < all.length, true);
});

test('cycleLightboxIndex wraps safely in both directions', () => {
  assert.equal(cycleLightboxIndex(0, -1, 5), 4);
  assert.equal(cycleLightboxIndex(4, 1, 5), 0);
  assert.equal(cycleLightboxIndex(2, 1, 5), 3);
  assert.equal(cycleLightboxIndex(0, 1, 0), -1);
});

test('filterTechProjects handles All, Tech Stack, and specific categories', () => {
  const all = filterTechProjects('All');
  const ai = filterTechProjects('AI & Machine Learning');
  const stack = filterTechProjects('Tech Stack');

  assert.equal(all.length >= 5, true);
  assert.equal(stack.length, all.length);
  assert.equal(ai.some((p) => p.id === 'tech-netra-vaidya'), true);
  assert.equal(ai.every((p) => p.category === 'AI & Machine Learning'), true);
  assert.equal(TECH_HANGING_CARDS.length, 6);
});

test('dampCameraPose converges smoothly and snaps when reducedMotion is true', () => {
  const start = getRoomPose('overview');
  const target = getRoomPose('photography');

  const mid = dampCameraPose(start, target, 4, 0.1, false);
  assert.equal(poseDistance(mid, target) < poseDistance(start, target), true);

  const instant = dampCameraPose(start, target, 4, 0.1, true);
  assert.deepEqual(instant, target);
});

test('parseInitialRouteParams handles autostart and room deep links', () => {
  assert.deepEqual(parseInitialRouteParams(''), {
    autostart: false,
    initialRoom: 'overview',
  });
  assert.deepEqual(parseInitialRouteParams('?autostart=1'), {
    autostart: true,
    initialRoom: 'overview',
  });
  assert.deepEqual(parseInitialRouteParams('?room=design'), {
    autostart: true,
    initialRoom: 'design',
  });
  assert.deepEqual(parseInitialRouteParams('?room=writing'), {
    autostart: true,
    initialRoom: 'overview',
  });
});

test('getConfiguredContactLinks omits null links and builds mailto safely', () => {
  const links = getConfiguredContactLinks({
    email: 'studio@example.com',
    linkedinUrl: null,
    githubUrl: 'https://github.com/example',
    instagramUrl: null,
  });
  assert.equal(links.length, 2);
  assert.equal(links[0].href, 'mailto:studio@example.com');
  assert.equal(links[1].id, 'github');
});
