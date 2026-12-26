export type Photo = {
  id: string;
  title: string;
  alt: string;
  width: number;
  height: number;
  focalPoint?: string;
};

export const email = "jspraveen2002@gmail.com";
export const photoSrc = (photo: Photo) => `/photographs/${photo.id}.jpg`;

// The gallery and full-screen viewer follow this sequence.
export const photos: Photo[] = [
  { id: "blue-hour", title: "Blue Hour", alt: "A break in the clouds lights distant ridges above a dark blue valley", width: 1536, height: 2048 },
  { id: "sunset", title: "The Last Light", alt: "A low sun throws a golden reflection across the waves between dark rocks", width: 2048, height: 1534, focalPoint: "45% 59%" },
  { id: "railway", title: "Around the Bend", alt: "Railway tracks curve into a wooded hillside under dark clouds", width: 3024, height: 4032 },
  { id: "after-rain", title: "After Rain", alt: "A magenta flower among dark green leaves dotted with rain", width: 1536, height: 2048, focalPoint: "50% 39%" },
  { id: "passage", title: "Between the Rocks", alt: "A distant fishing boat is framed by dark boulders and breaking surf", width: 3963, height: 2845 },
  { id: "amber", title: "Amber", alt: "A ginger cat sits in a patch of sunlight on a garden path", width: 1537, height: 2048 },
  { id: "treeline", title: "Above the Treeline", alt: "Clouds rise above distant mountains framed by dark evergreens", width: 2048, height: 1536, focalPoint: "50% 53%" },
  { id: "silhouette", title: "South of the Sun", alt: "A silhouetted figure stands on a seawall in orange light", width: 2048, height: 1630 },
  { id: "outrigger", title: "At Rest", alt: "A turquoise outrigger canoe pulled up on a sandy beach", width: 2048, height: 1536 },
  { id: "last-glow", title: "Last Glow", alt: "Grass stems silhouetted beside a lake under a golden sky", width: 1463, height: 2048 },
  { id: "canopy", title: "Looking Up", alt: "Tree trunks radiate towards a patch of sky through a leafy canopy", width: 4032, height: 3024 },
  { id: "amphitheatre", title: "Empty Rows", alt: "Curved stone seating beneath trees in a sunlit courtyard", width: 1709, height: 2048 },
  { id: "offering", title: "An Offering", alt: "Pink and cream water lilies in sunlight before a white stupa", width: 2048, height: 1618 },
  { id: "folds", title: "Mountain Folds", alt: "Successive green ridges recede beneath a bank of grey clouds", width: 2048, height: 1536 },
  { id: "embers", title: "Embers", alt: "An orange rose with red edges among dark leaves", width: 2048, height: 1693 },
  { id: "tea", title: "Tea Country", alt: "A slender tree above bright green rows of tea under a misty sky", width: 1536, height: 2048 },
  { id: "palms", title: "The Far Shore", alt: "Palms rise above a rocky shoreline under a lavender sky", width: 4032, height: 3024, focalPoint: "57% 47%" },
  { id: "steps", title: "Into the Woods", alt: "Stone steps lead under a line of flags among tall trees", width: 1536, height: 2048 },
  { id: "clock", title: "Keeping Time", alt: "A stone clock tower rises into a pale blue sky", width: 1536, height: 2048 },
  { id: "grass", title: "On the Breeze", alt: "Fine grass seed heads against misty blue hills", width: 2048, height: 1536 },
  { id: "seed", title: "A Single Stem", alt: "A tall seed head rises from windblown grass against a misty hillside", width: 1536, height: 2048 },
  { id: "suspended", title: "Suspended", alt: "A small white shape suspended against out-of-focus branches", width: 1723, height: 2048 },
  { id: "beyond", title: "Beyond the Peaks", alt: "Mist settles between mountains below a pale strip of sunlight", width: 2048, height: 1536 },
  { id: "hello", title: "A Loud Hello", alt: "A ginger cat looks up with its mouth open", width: 2048, height: 1732 },
  { id: "marker", title: "Landmark", alt: "A single post stands on a low outcrop under a softly lit sky", width: 4032, height: 3024 },
  { id: "sapling", title: "Small Beginnings", alt: "Low sunlight falls on a young plant beside a building and a path", width: 2048, height: 1536, focalPoint: "68% 61%" },
  { id: "bark", title: "The Texture of Time", alt: "A close view of rough ochre bark beside slender forest trunks", width: 1536, height: 2048 },
  { id: "violet", title: "A Field of Violet", alt: "Violet flowers against a blurred garden building", width: 4032, height: 3024 },
  { id: "horizon", title: "Facing the Horizon", alt: "A figure looks out to sea beyond the bow of a fishing boat", width: 2036, height: 2048, focalPoint: "35% 42%" },
  { id: "reservoir", title: "Silver Thread", alt: "A silver ribbon of water winds through green hills and low clouds", width: 2048, height: 1536, focalPoint: "52% 49%" },
  { id: "white-star", title: "White Star", alt: "A white flower with a red centre above glossy leaves", width: 1405, height: 2048 },
  { id: "zero", title: "Zero", alt: "A weathered concrete facade beneath trees with a sign above its doorway", width: 1490, height: 2048 },
  { id: "headland", title: "Evening Headland", alt: "A rocky headland beneath pink and grey clouds at dusk", width: 4032, height: 3024 },
  { id: "skylight", title: "Skylight", alt: "Dark branches and dense foliage frame a patch of pale sky", width: 1536, height: 2048 },
  { id: "fallen", title: "Fallen Blossoms", alt: "Lilac trumpet flowers resting on a ledge beside a path", width: 2048, height: 1536 },
  { id: "overlook", title: "The Overlook", alt: "Hillside tea rows and scattered trees overlooking a valley", width: 2048, height: 1536 },
  { id: "rock", title: "Salt and Stone", alt: "Waves break across jagged dark rocks beneath a cloudy sky", width: 4032, height: 3024 },
  { id: "ridge", title: "Edge of the Ridge", alt: "A tall tree frames a green mountainside across a misty valley", width: 2970, height: 3834 },
  { id: "pink", title: "Soft Edges", alt: "Pink flowers with red-toned leaves against a dark garden", width: 3024, height: 4032 },
  { id: "hills", title: "Where the Hills Fold", alt: "Layers of green mountain ridges beneath a clouded sky", width: 3024, height: 3450 },
  { id: "scarlet", title: "Scarlet in the Shade", alt: "Red flowers against a soft green garden", width: 4032, height: 3024 },
  { id: "shore", title: "At the Water’s Edge", alt: "A line of rocks meets the shallow water of a bay at twilight", width: 4032, height: 3024 },
  { id: "lanterns", title: "Under a Thousand Lights", alt: "An illuminated white stupa above a crowd beneath strings of red lights", width: 2048, height: 1536 },
];

export function getPhoto(id: string) {
  const photo = photos.find((item) => item.id === id);
  if (!photo) throw new Error(`Unknown photograph: ${id}`);
  return photo;
}

export const cover = getPhoto("sunset");
export const intro = getPhoto("steps");
export const selected = ["railway", "palms", "treeline", "amber", "clock", "last-glow"].map(getPhoto);
export const story = [
  { photo: getPhoto("after-rain"), line: "Beauty in the ", emphasis: "details." },
  { photo: getPhoto("reservoir"), line: "Wonder in the ", emphasis: "vastness." },
  { photo: getPhoto("horizon"), line: "Stories in the ", emphasis: "stillness." },
  { photo: getPhoto("sapling"), line: "Character in the ", emphasis: "ordinary." },
];

export const portrait: Photo = { id: "me", title: "Shanil Praveen", alt: "Shanil Praveen wearing glasses and a dark patterned shirt against a warm peach wall", width: 1867, height: 2686 };
