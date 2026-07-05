export const THEMES = [
  { id: 'anu-dark', name: 'Anu Dark', description: 'Deep black with vivid purple', colors: ['#000000', '#111111', '#a855f7'] },
  { id: 'bruno-light', name: 'Bruno Light', description: 'Clean, bright and neutral', colors: ['#f7f7f8', '#ffffff', '#e8790c'] },
  { id: 'midnight', name: 'Midnight', description: 'Blue-black with electric blue', colors: ['#080b14', '#101624', '#4f8cff'] },
  { id: 'dracula', name: 'Dracula', description: 'Classic purple and pink', colors: ['#21222c', '#282a36', '#bd93f9'] },
  { id: 'nord', name: 'Nord', description: 'Cool arctic blue-gray', colors: ['#242933', '#2e3440', '#88c0d0'] },
  { id: 'solarized', name: 'Solarized Dark', description: 'Low-contrast teal and gold', colors: ['#002b36', '#073642', '#b58900'] },
] as const;

export type ThemeId = typeof THEMES[number]['id'];
