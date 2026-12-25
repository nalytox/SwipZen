export type IconShape = { solid: readonly string[]; outline?: string }

// 24x24, in two halves. An outlined half is the one that is still missing.
export const ICONS = {
  explore: {
    solid: ['M3 5.5A3.5 3.5 0 0 1 6.5 2h9A3.5 3.5 0 0 1 19 5.5V14H3z', 'M11 16h10a5 5 0 0 1-10 0z'],
  },
  pending: {
    solid: ['M4 13h16a8 8 0 0 1-16 0z'],
    outline: 'M4.9 11a7.1 7.1 0 0 1 14.2 0z',
  },
  applications: { solid: ['M1.5 11a7 7 0 0 1 14 0z', 'M8.5 13h14a7 7 0 0 1-14 0z'] },
  matches: { solid: ['M4 11a8 8 0 0 1 16 0z', 'M4 13h16a8 8 0 0 1-16 0z'] },
  jobs: {
    solid: [
      'M3 13V7.5A4.5 4.5 0 0 1 7.5 3h9A4.5 4.5 0 0 1 21 7.5V13z',
      'M3 15h18v1.5a4.5 4.5 0 0 1-4.5 4.5h-9A4.5 4.5 0 0 1 3 16.5z',
    ],
  },
  profile: {
    solid: ['M12 2a4.4 4.4 0 1 0 0 8.8 4.4 4.4 0 0 0 0-8.8z', 'M4 21a8 8 0 0 1 16 0z'],
  },

  // Not in the design: they go away with the last screen that shows them.
  user: { solid: ['M12 2.5a5 5 0 1 0 0 10 5 5 0 0 0 0-10z', 'M3 21.5 7 10h10l4 11.5z'] },
  briefcase: { solid: ['M2 8h20v13H2z', 'M7 3h10v10H7z'] },
  check: { solid: [], outline: 'm4 12.5 5.2 5.2L20 6.8' },
  close: { solid: [], outline: 'M5 5l14 14M19 5 5 19' },
  alert: { solid: [], outline: 'M12 3.5v11M12 18v3' },
} as const satisfies Record<string, IconShape>

export type IconName = keyof typeof ICONS
