export type Photo = {
  id: string;
  title: string;
  alt: string;
  width: number;
  height: number;
  sample?: boolean;
  focalPoint?: string;
};

export const email = "jspraveen2002@gmail.com";
export const photoSrc = (photo: Photo) => `/photographs/${photo.id}.webp`;

// This order is shared by the gallery, viewer and homepage selections.
export const photos: Photo[] = [
  { id: "first-light", title: "First Light", alt: "A peach sunrise above dark pines and a sea of mist", width: 2800, height: 3733, sample: true, focalPoint: "60% 53%" },
  { id: "heron", title: "A Moment of Stillness", alt: "A white heron and its reflection in shaded water", width: 2100, height: 1400, sample: true },
  { id: "ridge", title: "Edge of the Ridge", alt: "A tall tree frames a green mountainside across a misty valley", width: 1472, height: 1900 },
  { id: "dew", title: "A Drop of Dawn", alt: "Beads of water on a blade of grass", width: 2100, height: 1400, sample: true },
  { id: "wings", title: "Paper Wings", alt: "Sunlight through the wings of a butterfly on a leaf", width: 2100, height: 3150, sample: true },
  { id: "railway", title: "Around the Bend", alt: "Railway tracks curve into a wooded hillside under dark clouds", width: 1425, height: 1900 },
  { id: "swell", title: "Beyond the Mist", alt: "Clouds and spray drifting over waves along a mountainous coast", width: 2100, height: 1179, sample: true },
  { id: "violet", title: "A Field of Violet", alt: "Violet flowers against a blurred garden building", width: 1900, height: 1425 },
  { id: "arch", title: "Passage", alt: "Black and white photograph of a staircase beneath an arch", width: 2100, height: 3150, sample: true },
  { id: "hills", title: "Where the Hills Fold", alt: "Layers of green mountain ridges beneath a clouded sky", width: 1665, height: 1900 },
  { id: "haze", title: "The Forest Breathes", alt: "Treetops breaking through layers of golden fog", width: 2100, height: 900, sample: true },
  { id: "scarlet", title: "Scarlet in the Shade", alt: "Red flowers against a soft green garden", width: 1900, height: 1425 },
  { id: "stag", title: "At Dusk", alt: "A stag in silhouette against a bank of low clouds", width: 2100, height: 1400, sample: true, focalPoint: "32% center" },
  { id: "shadow", title: "A Study in Light", alt: "A glass bottle casts a faceted shadow on a warm stone wall", width: 2100, height: 3150, sample: true },
  { id: "canopy", title: "Looking Up", alt: "Tree trunks radiate towards a patch of sky through a leafy canopy", width: 1900, height: 1425 },
  { id: "pink", title: "Soft Edges", alt: "Pink flowers with red-toned leaves against a dark garden", width: 1425, height: 1900 },
  { id: "glass", title: "Refractions", alt: "A clear perfume bottle in a shaft of sunlight", width: 2100, height: 1117, sample: true },
  { id: "tide", title: "At the Water’s Edge", alt: "Sea mist rising from a rocky cliff", width: 2100, height: 3150, sample: true },
];

export function getPhoto(id: string) {
  const photo = photos.find((item) => item.id === id);
  if (!photo) throw new Error(`Unknown photograph: ${id}`);
  return photo;
}

export const cover = getPhoto("first-light");
export const selected = ["wings", "heron", "haze", "arch", "tide", "shadow"].map(getPhoto);
export const story = [
  { photo: getPhoto("dew"), line: "Beauty in the ", emphasis: "details." },
  { photo: getPhoto("swell"), line: "Wonder in the ", emphasis: "vastness." },
  { photo: getPhoto("stag"), line: "Stories in the ", emphasis: "stillness." },
  { photo: getPhoto("glass"), line: "Character in the ", emphasis: "ordinary." },
];

export const intro: Photo = {
  id: "woodland", title: "In the Woods", alt: "Shafts of morning light through dense green woodland",
  width: 1500, height: 2249, sample: true,
};
export const portrait: Photo = {
  id: "camera", title: "Camera", alt: "An analog camera on a tripod among dark green leaves",
  width: 1500, height: 1000, sample: true,
};
export const hasSamples = [intro, portrait, ...photos].some((photo) => photo.sample);
