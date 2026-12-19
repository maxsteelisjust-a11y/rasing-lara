// Lara's needs: label, icon, colour, starting value and drain per game hour.
export const NEEDS = {
  hunger:    { label: 'Hunger',    icon: '🍖', color: '#f59ab5', start: 80, drain: 4 },
  thirst:    { label: 'Thirst',    icon: '💧', color: '#8fc8f2', start: 80, drain: 5 },
  energy:    { label: 'Energy',    icon: '⚡', color: '#f7cf7a', start: 90, drain: 3 },
  hygiene:   { label: 'Clean',     icon: '🫧', color: '#a9e0d4', start: 85, drain: 2 },
  bladder:   { label: 'Potty',     icon: '🚽', color: '#c9b3f0', start: 90, drain: 4 },
  fun:       { label: 'Fun',       icon: '🎾', color: '#ffb38a', start: 70, drain: 3 },
  affection: { label: 'Love',      icon: '💗', color: '#ff7aa8', start: 70, drain: 2.5 },
};
