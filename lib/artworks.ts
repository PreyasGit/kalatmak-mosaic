// Working titles and descriptions for the artist's screenshot previews.
export const artworks = [
  {
    id: "green-on-red",
    labelSide: "bottom",
    description: "Green fruit catches the light inside a pale dish, set against a field of vivid red.",
    collectionId: "collection-01",
    src: "green-on-red-web.webp",
    width: 1200,
    height: 1195,
    title: "Green on Red",
    category: "Still life",
    alt: "Green fruit and dark leaves in a pale dish against a bright red background",
  },
  {
    id: "amber-gaze",
    labelSide: "right",
    description: "Small reflections sharpen an amber iris as the soft edges of the eye dissolve into grey-green.",
    collectionId: "collection-01",
    src: "amber-gaze-web.webp",
    width: 1200,
    height: 922,
    title: "Amber Gaze",
    category: "Light & detail",
    alt: "Close-up digital study of a hazel eye with bright reflections and a grey-green background",
  },
  {
    id: "hands-held-close",
    labelSide: "left",
    description: "A figure folds their hands close to their chest. Bold black brushwork and rows of symbols hold the pose against ochre.",
    collectionId: "collection-02",
    src: "hands-held-close-web.webp",
    width: 941,
    height: 1168,
    title: "Hands Held Close",
    category: "Portrait study",
    alt: "Ochre and black portrait of a figure with hands together at their chest, surrounded by stylized symbols",
  },
  {
    id: "shadow-companion",
    labelSide: "bottom",
    description: "Raised arms catch the light as a dark cat emerges beside the figure, both held in the same sweep of shadow.",
    collectionId: "collection-02",
    src: "shadow-companion-web.webp",
    width: 1200,
    height: 826,
    title: "Shadow Companion",
    category: "Figure & atmosphere",
    alt: "Illustrated figure with raised arms and windswept hair beside a dark big cat",
  },
  {
    id: "between-stops",
    labelSide: "bottom-right",
    description: "Light pencil lines frame a quiet pause inside a car, with the steering wheel and window enclosing the seated figure.",
    collectionId: null,
    src: "between-stops-web.webp",
    width: 1200,
    height: 823,
    title: "Between Stops",
    category: "Line study",
    alt: "Loose monochrome drawing of a person sitting inside a car beside the steering wheel",
  },
];

const featuredIds = new Set(["green-on-red", "amber-gaze", "hands-held-close", "shadow-companion", "between-stops"]);
export const featuredArtworks = artworks.filter((artwork) => featuredIds.has(artwork.id));

// Placeholder names can change without changing collection URLs or artwork assignments.
export const collections = [
  { id: "collection-01", name: "Collection 01", introduction: "An exploration of form, material, and the details we notice when we slow down.", wallIntro: "A closer look at colour, light, and the details a familiar subject can hold.", coverArtworkId: "green-on-red" },
  { id: "collection-02", name: "Collection 02", introduction: "Two figure studies that set stillness against movement through contrast, gesture, and shadow.", wallIntro: "Two figures, one still and one in motion, shaped by gesture and shadow.", coverArtworkId: "shadow-companion" },
];
export const selectedWorks = { id: "selected-works", name: "selected works", introduction: "Independent artworks, each with its own story.", wallIntro: "Independent works with an eye for gesture and the marks it leaves.", coverArtworkId: "between-stops" };
export const seriesGroups = [...collections, selectedWorks];
export function artworksForSeries(id: string) {
  return artworks.filter((artwork) => id === selectedWorks.id ? artwork.collectionId === null : artwork.collectionId === id);
}
