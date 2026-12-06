import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTrackDownloadFilename,
  parseLibraryBackup,
  sanitizeFilename,
  serializeLibraryBackup,
} from './localSave';

test('sanitizeFilename strips forbidden Windows filename characters and trims whitespace', () => {
  assert.equal(sanitizeFilename('윤슬: 비 오는 / 오후?*'), '윤슬 비 오는 오후');
  assert.equal(sanitizeFilename('   '), 'sorigyeol-audio');
});

test('buildTrackDownloadFilename generates clean audio filenames for built-in and local tracks', () => {
  assert.equal(
    buildTrackDownloadFilename({
      title: '비 오는 오후의 창가',
      artist: '윤슬',
      format: 'WAV · 24-bit',
      source: 'builtin',
    }),
    '윤슬 - 비 오는 오후의 창가.wav'
  );

  assert.equal(
    buildTrackDownloadFilename({
      title: '밤편지',
      artist: 'IU',
      format: 'MP3 · 로컬 파일',
      source: 'local',
    }),
    'IU - 밤편지.mp3'
  );
});

test('serializeLibraryBackup and parseLibraryBackup round-trip favorites and playlists cleanly', () => {
  const json = serializeLibraryBackup(
    ['t1', 't1', 't2'],
    [{ id: 'pl-1', name: '집중할 때', trackIds: ['t1', 't2', 't1'], createdAt: 12345 }],
    '2026-12-05T00:00:00.000Z'
  );

  const parsed = parseLibraryBackup(json);
  assert.ok(parsed);
  assert.deepEqual(parsed.favoriteIds, ['t1', 't2']);
  assert.equal(parsed.playlists.length, 1);
  assert.equal(parsed.playlists[0].name, '집중할 때');
  assert.deepEqual(parsed.playlists[0].trackIds, ['t1', 't2']);
});

test('parseLibraryBackup rejects invalid or malformed payloads', () => {
  assert.equal(parseLibraryBackup('not json'), null);
  assert.equal(parseLibraryBackup('{"version": 2, "favoriteIds": [], "playlists": []}'), null);
  assert.equal(parseLibraryBackup('{"version": 1}'), null);
});
