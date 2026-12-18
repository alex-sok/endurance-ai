// The directory never displays the full-size industry artwork. Use the same
// filenames and widths when generating the assets and rendering srcset.
export const directoryWidths = { landscape: [432, 720, 960], model: [224, 400] } as const;

export function directoryImage(slug: string, kind: keyof typeof directoryWidths, width: number) {
  return `/assets/industry/directory/${slug}-${kind}-${width}.webp`;
}
