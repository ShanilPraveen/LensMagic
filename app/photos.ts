export type Photo = {
  id: string;
  title: string;
  category: "Nature" | "Wildlife" | "Architecture" | "Product";
  alt: string;
  width: number;
  height: number;
};

const catalog = {
  hills: { id: "hills", title: "Where the hills fold", category: "Nature", alt: "Layers of green mountain ridges beneath a clouded sky", width: 1665, height: 1900 },
  ridge: { id: "ridge", title: "Edge of the ridge", category: "Nature", alt: "A tall tree frames a green mountainside across a misty valley", width: 1472, height: 1900 },
  railway: { id: "railway", title: "Around the bend", category: "Architecture", alt: "Railway tracks curve into a wooded hillside under dark clouds", width: 1425, height: 1900 },
  canopy: { id: "canopy", title: "Looking up", category: "Nature", alt: "Tree trunks radiate towards a patch of sky through a leafy canopy", width: 1900, height: 1425 },
  violet: { id: "violet", title: "A field of violet", category: "Nature", alt: "Cluster of vivid violet flowers in front of a blurred garden building", width: 1900, height: 1425 },
  scarlet: { id: "scarlet", title: "Scarlet in the shade", category: "Nature", alt: "Red flowers lean into the frame against a soft green garden", width: 1900, height: 1425 },
  pink: { id: "pink", title: "Soft edges", category: "Nature", alt: "Pink flowers with red-toned leaves against a dark garden", width: 1425, height: 1900 },
} satisfies Record<string, Photo>;

export const photos: Photo[] = Object.values(catalog);
export const featured = {
  cover: catalog.ridge,
  homeGallery: [catalog.canopy, catalog.railway, catalog.violet],
  about: catalog.canopy,
};

export const collections: { name: Photo["category"]; empty: string }[] = [
  { name: "Nature", empty: "Nature photographs will appear here as they’re added." },
  { name: "Wildlife", empty: "Wildlife photographs will appear here as they’re added." },
  { name: "Architecture", empty: "Photographs of buildings and the built environment will appear here as they’re added." },
  { name: "Product", empty: "Product and studio photographs will appear here as they’re added." },
];

export const photoSrc = (photo: Photo) => `/photographs/${photo.id}.webp`;
export const email = "jspraveen2002@gmail.com";

export const chapters = [
  { photo: catalog.hills, title: "On the ridgeline", body: "Clouds hang low over the hills. Below them, the ridges fold into one another until green gives way to blue." },
  { photo: catalog.railway, title: "Around the bend", body: "The rails trace a curve through the trees. Beyond it, the hillside disappears into the clouds." },
  { photo: catalog.pink, title: "Closer to the ground", body: "At garden height, pink petals catch the light against the deep greens and reds of the leaves." },
];
