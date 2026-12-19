// Lara pose table: which image, how tall to draw it, and where her feet sit (origin).
// h = display height in a 720px room. Tweak numbers here, not in scene code.
export const POSES = {
  idle:      { img: 'lara/idle',      h: 270 },
  blink:     { img: 'lara/blink',     h: 330 },
  happy:     { img: 'lara/happy',     h: 262 },
  celebrate: { img: 'lara/celebrate', h: 300 },
  pet:       { img: 'lara/pet',       h: 312 },
  tilt:      { img: 'lara/tilt',      h: 250 },
  belly:     { img: 'lara/belly',     h: 200 },
  doze:      { img: 'lara/doze',      h: 300 },
  sleep:     { img: 'lara/sleep',     h: 175 },
};

// Moods → which idle-ish poses she drifts between.
export const IDLE_POSES = ['idle', 'idle', 'idle', 'tilt'];
