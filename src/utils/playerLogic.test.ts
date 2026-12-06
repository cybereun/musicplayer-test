import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addTrackToPlaylist,
  createPlaylistItem,
  cycleRepeatMode,
  filterTracks,
  formatTime,
  getNextTrackIndex,
  getPrevTrackIndex,
  getTotalDuration,
  parseLocalFilename,
  removeTrackFromPlaylist,
  toggleFavoriteId,
} from './playerLogic';
import { BUILTIN_TRACKS } from '../data/library';
import type { Playlist } from '../types/music';

test('formatTime formats seconds into zero-padded mm:ss', () => {
  assert.equal(formatTime(0), '00:00');
  assert.equal(formatTime(9), '00:09');
  assert.equal(formatTime(65), '01:05');
  assert.equal(formatTime(3725), '62:05');
  assert.equal(formatTime(-5), '00:00');
  assert.equal(formatTime(Number.NaN), '00:00');
});

test('filterTracks matches Korean title, artist, album, and genre case-insensitively', () => {
  assert.equal(filterTracks(BUILTIN_TRACKS, '').length, BUILTIN_TRACKS.length);
  const rainMatches = filterTracks(BUILTIN_TRACKS, '비 오는');
  assert.equal(rainMatches.length, 1);
  assert.equal(rainMatches[0].id, 'builtin-seoul-rain');

  const artistMatches = filterTracks(BUILTIN_TRACKS, '윤슬');
  assert.equal(artistMatches.length, 2);

  const noMatches = filterTracks(BUILTIN_TRACKS, '존재하지않는곡');
  assert.equal(noMatches.length, 0);
});

test('getNextTrackIndex handles sequential, repeat-all, repeat-one, end-of-queue, and shuffle', () => {
  assert.equal(
    getNextTrackIndex({ currentIndex: 0, total: 6, shuffle: false, repeat: 'off' }),
    1
  );
  // Natural end of queue with repeat off stops (-1)
  assert.equal(
    getNextTrackIndex({ currentIndex: 5, total: 6, shuffle: false, repeat: 'off', manual: false }),
    -1
  );
  // Manual next wraps to 0
  assert.equal(
    getNextTrackIndex({ currentIndex: 5, total: 6, shuffle: false, repeat: 'off', manual: true }),
    0
  );
  // Repeat all wraps automatically
  assert.equal(
    getNextTrackIndex({ currentIndex: 5, total: 6, shuffle: false, repeat: 'all', manual: false }),
    0
  );
  // Repeat one keeps same track on auto-advance, moves forward on manual click
  assert.equal(
    getNextTrackIndex({ currentIndex: 2, total: 6, shuffle: false, repeat: 'one', manual: false }),
    2
  );
  assert.equal(
    getNextTrackIndex({ currentIndex: 2, total: 6, shuffle: false, repeat: 'one', manual: true }),
    3
  );
  // Shuffle never picks the same index when total > 1
  const shuffled = getNextTrackIndex({
    currentIndex: 2,
    total: 6,
    shuffle: true,
    repeat: 'all',
    rng: () => 0.4,
  });
  assert.notEqual(shuffled, 2);
  assert.ok(shuffled >= 0 && shuffled < 6);
});

test('getPrevTrackIndex restarts track when elapsed > 3s, otherwise navigates back', () => {
  assert.deepEqual(
    getPrevTrackIndex({ currentIndex: 2, total: 6, currentTime: 8.5, repeat: 'off' }),
    { index: 2, restartCurrent: true }
  );
  assert.deepEqual(
    getPrevTrackIndex({ currentIndex: 2, total: 6, currentTime: 1.2, repeat: 'off' }),
    { index: 1, restartCurrent: false }
  );
  assert.deepEqual(
    getPrevTrackIndex({ currentIndex: 0, total: 6, currentTime: 0.5, repeat: 'all' }),
    { index: 5, restartCurrent: false }
  );
  assert.deepEqual(
    getPrevTrackIndex({ currentIndex: 0, total: 6, currentTime: 0.5, repeat: 'off' }),
    { index: 0, restartCurrent: true }
  );
});

test('parseLocalFilename extracts artist, title, and audio format', () => {
  assert.deepEqual(parseLocalFilename('IU - 밤편지.mp3'), {
    artist: 'IU',
    title: '밤편지',
    format: 'MP3 · 로컬 파일',
  });
  assert.deepEqual(parseLocalFilename('morning_demo.flac'), {
    artist: '로컬 음악',
    title: 'morning_demo',
    format: 'FLAC · 로컬 파일',
  });
});

test('playlist and favorite state helpers validate duplicates and mutate immutably', () => {
  const existing: Playlist[] = [];
  assert.equal(createPlaylistItem('   ', existing), null);

  const created = createPlaylistItem('집중할 때', existing, 1000);
  assert.ok(created);
  assert.equal(created.name, '집중할 때');

  const list1 = [created];
  assert.equal(createPlaylistItem('집중할 때', list1, 2000), null);

  const list2 = addTrackToPlaylist(list1, created.id, 'builtin-seoul-rain');
  assert.deepEqual(list2[0].trackIds, ['builtin-seoul-rain']);
  // Adding same track twice does not duplicate
  const list3 = addTrackToPlaylist(list2, created.id, 'builtin-seoul-rain');
  assert.deepEqual(list3[0].trackIds, ['builtin-seoul-rain']);

  const list4 = removeTrackFromPlaylist(list3, created.id, 'builtin-seoul-rain');
  assert.deepEqual(list4[0].trackIds, []);

  let favs: string[] = [];
  favs = toggleFavoriteId(favs, 't1');
  assert.deepEqual(favs, ['t1']);
  favs = toggleFavoriteId(favs, 't1');
  assert.deepEqual(favs, []);

  assert.equal(cycleRepeatMode('off'), 'all');
  assert.equal(cycleRepeatMode('all'), 'one');
  assert.equal(cycleRepeatMode('one'), 'off');
  assert.equal(getTotalDuration(BUILTIN_TRACKS), 248);
});
