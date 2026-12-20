export type Ratio = "tall" | "wide";

export type Seed = {
  id: string;
  prompt: string;
  src: string;
  video?: string;
  ratio: Ratio;
  kind: "image" | "video";
};

export const SEED: Seed[] = [
  {
    id: "robot",
    ratio: "tall",
    kind: "image",
    src: "/gallery/robot.jpg",
    prompt: "Tiny olive robot in a puddle, reaching for a droplet under a wet leaf",
  },
  {
    id: "rocket",
    ratio: "tall",
    kind: "image",
    src: "/gallery/rocket.jpg",
    prompt: "Paper rocket launching from a stack of pastel origami cups",
  },
  {
    id: "guitar",
    ratio: "tall",
    kind: "image",
    src: "/gallery/guitar.jpg",
    prompt: "Rooftop guitarist, glass guitar spilling light into butterflies",
  },
  {
    id: "bunny",
    ratio: "tall",
    kind: "image",
    src: "/gallery/bunny.jpg",
    prompt: "Crocheted bunny riding a pastel knitted hot air balloon",
  },
  {
    id: "mushrooms",
    ratio: "wide",
    kind: "image",
    src: "/gallery/mushrooms.jpg",
    prompt: "Bioluminescent violet mushrooms in a dark mist",
  },
  {
    id: "ridge",
    ratio: "wide",
    kind: "image",
    src: "/gallery/ridge.jpg",
    prompt: "Small silhouette creature on a ridge at golden sunset",
  },
  {
    id: "lounge",
    ratio: "tall",
    kind: "image",
    src: "/gallery/lounge.jpg",
    prompt: "Crimson lounge, evening gown and a long black coat",
  },
  {
    id: "silver",
    ratio: "tall",
    kind: "image",
    src: "/gallery/silver.jpg",
    prompt: "Silver gown and scarlet scarf beside a black motorcycle",
  },
  {
    id: "cobalt",
    ratio: "tall",
    kind: "video",
    src: "/gallery/cobalt.jpg",
    video: "/gallery/cobalt.mp4",
    prompt: "A cyberpunk woman dances to music in a glossy cobalt suit",
  },
  {
    id: "cello",
    ratio: "wide",
    kind: "image",
    src: "/gallery/cello.jpg",
    prompt: "Blonde cellist in cool window light",
  },
];
