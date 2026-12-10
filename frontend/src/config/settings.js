// Defaults and static asset manifest for client-side preferences.
export const CONTROL_ACTIONS = [
  { id: 'moveUp', label: 'Move up' },
  { id: 'moveLeft', label: 'Move left' },
  { id: 'moveDown', label: 'Move down' },
  { id: 'moveRight', label: 'Move right' },
  { id: 'fire', label: 'Fire' },
  { id: 'reload', label: 'Reload' },
  { id: 'sprint', label: 'Sprint' },
];

const track = (id, title, file) => ({
  id,
  title,
  src: `/assets/audio/music/menu/${encodeURIComponent(file)}`,
});

export const MUSIC_TRACKS = [
  track('constant-moderato', 'Constant Moderato', '01.1 - Constant Moderato - Blue Archive OST- Off The Tracks! Vol. 1.flac'),
  track('mischievous-step', 'Mischievous Step', '01.2 - Mischievous Step - Blue Archive OST- Off The Tracks! Vol. 1.flac'),
  track('pixel-time', 'Pixel Time', '02.1 - Pixel Time - Blue Archive OST- Off The Tracks! Vol. 2.flac'),
  track('vivid-night', 'Vivid Night', '02.2 - Vivid Night - Blue Archive OST- Off The Tracks! Vol. 2.flac'),
  track('connected-sky', 'Connected Sky', '03.1 - Connected Sky - Blue Archive OST- Off The Tracks! Vol. 1.flac'),
  track('luminous-memory', 'Luminous Memory', '05.1 - Luminous Memory - Blue Archive OST- Off The Tracks! Vol. 2.flac'),
  track('bunny-bunny-carrot-carrot', 'Bunny Bunny Carrot Carrot', '08.1 - Bunny Bunny Carrot Carrot - Blue Archive OST- Off The Tracks! Vol. 2.flac'),
];

export const VOLUME_CHANNELS = [
  { id: 'music', label: 'Music', note: 'Menu background music' },
  { id: 'gun', label: 'Gun sounds', note: 'Saved now, used once the game has sound effects' },
  { id: 'character', label: 'Character sounds', note: 'Saved now, used once the game has voice clips' },
];

export const DEFAULT_SETTINGS = Object.freeze({
  controls: Object.freeze({
    moveUp: 'KeyW',
    moveLeft: 'KeyA',
    moveDown: 'KeyS',
    moveRight: 'KeyD',
    fire: 'Mouse0',
    reload: 'Mouse2',
    sprint: 'ShiftLeft',
  }),
  volume: Object.freeze({ music: 50, gun: 70, character: 70 }),
  musicEnabled: true,
  trackId: 'constant-moderato',
  backgroundId: 'BG_CS_PV3_02',
});