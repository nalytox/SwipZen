type IconShape = { layers: readonly string[] } | { line: string }

// 24x24. Layers are translucent sheets of the text color, darker where two cross. Signs that must
// read at a small size are a solid line instead.
export const ICONS = {
  cards: { layers: ['M3 3h12v15H3z', 'M9 6h12v15H9z'] },
  clock: { layers: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 3a9 9 0 0 1 9 9h-9z'] },
  inbox: { layers: ['M2 5h20v15H2z', 'M2 5h20l-10 9.5z'] },
  match: { layers: ['M2 5h13v14H2z', 'M9 5h13v14H9z'] },
  user: { layers: ['M12 2.5a5 5 0 1 0 0 10 5 5 0 0 0 0-10z', 'M3 21.5 7 10h10l4 11.5z'] },
  briefcase: { layers: ['M2 8h20v13H2z', 'M7 3h10v10H7z'] },
  home: { layers: ['M2 12 12 3l10 9z', 'M5 9h14v12H5z'] },
  check: { line: 'm4 12.5 5.2 5.2L20 6.8' },
  close: { line: 'M5 5l14 14M19 5 5 19' },
  alert: { line: 'M12 3.5v11M12 18v3' },
  chevron: { line: 'm5.5 9 6.5 6.5L18.5 9' },
} as const satisfies Record<string, IconShape>

export type IconName = keyof typeof ICONS
