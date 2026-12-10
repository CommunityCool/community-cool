// Free-licensed stock photos used as sample event covers (no faces, places/activities only).
// Every photo records where it came from and its license, shown on the Photo credits screen.
// In the real app, hosts upload their own cover photo instead.
export type LibraryPhoto = {
  id: string
  src: string // file in public/photos/
  title: string
  credit: string // photographer / author
  license: string // e.g. "CC0", "CC BY-SA 4.0", "Unsplash License"
  licenseUrl: string
  sourceUrl: string // the page the photo came from
}

export const photoLibrary: LibraryPhoto[] = []

export const photoById = Object.fromEntries(photoLibrary.map((p) => [p.id, p])) as Record<string, LibraryPhoto>
