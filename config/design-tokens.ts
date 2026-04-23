// SMEG Fridge Color Palette
export const colors = {
  fridge: '#B8E0D2',      // Soft mint green (background)
  magnets: {
    coral: '#FFB5A7',
    lavender: '#E2D1F9',
    yellow: '#FFEAA7',
    skyBlue: '#A8D8EA',
    peach: '#FFCDB2',
  },
  text: '#2D3436',        // Dark charcoal
  accent: '#FDF6E3',      // Warm cream
  shadowGray: '#D1D5DB',  // Subtle, warm gray
};

// Array of magnet colors for random selection
export const magnetColors = [
  colors.magnets.coral,
  colors.magnets.lavender,
  colors.magnets.yellow,
  colors.magnets.skyBlue,
  colors.magnets.peach,
];

// Typography recommendations
export const fonts = {
  magnets: 'Nunito, Quicksand, sans-serif',  // Rounded sans-serif
  headers: 'Fredoka One, sans-serif',         // Friendly display font
  body: 'system-ui, sans-serif',              // Clean sans-serif
};

// Responsive breakpoints
export const breakpoints = {
  mobile: '0px',      // < 768px
  tablet: '768px',    // 768px - 1024px
  desktop: '1024px',  // > 1024px
};

// Game timing constants
export const timings = {
  buildPhase: 60,        // 60 seconds
  guessPhase: 45,        // 45 seconds
  timeExtension: 30,     // 30 seconds when host extends
  revealStep: 10,        // 10 seconds per reveal step
  showMagnet: 5,         // 5 seconds to show magnet note
  showGuess: 5,          // 5 seconds to show guess
  showPrompt: 5,         // 5 seconds to show original prompt
  styleVoting: 8,        // 8 seconds for style voting
};

// Magnet rotation variance
export const magnetRotation = {
  min: -7,  // degrees
  max: 7,   // degrees
};
