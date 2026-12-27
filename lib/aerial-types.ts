export type AerialLandmark = {
  name: string;
  kind: "park" | "landmark" | "grocery" | "campus" | "civic";
  distanceMi: number;
  walkMin: number;
  photo: string;
  note: string;
};

export type AerialTransit = {
  name: string;
  line: string;
  color: string;
  walkMin: number;
  rides: { dest: string; min: number }[];
};

export type AerialEmployer = {
  sector: string;
  names: string[];
};

export type AerialGrocery = {
  n: number;
  name: string;
  walkMin: number;
};

export type AerialScores = {
  walk: number;
  transit: number;
  bike: number;
  walkLabel: string;
  transitLabel: string;
  bikeLabel: string;
};

export type AerialProperty = {
  name: string;
  address: string;
  city: string;
  state: string;
  units: string;
  stories: string;
  yearBuilt: string;
  photo: string;
};

export type AerialMapData = {
  id: string;
  query: string;
  lat: number;
  lon: number;
  heading: number;
  pitch: number;
  property: AerialProperty;
  landmarks: AerialLandmark[];
  transit: AerialTransit[];
  employers: AerialEmployer[];
  groceries: AerialGrocery[];
  scores: AerialScores;
  narrative: string;
  sources: {
    imagery: string;
    transit: string;
    parcel: string;
    osm: string;
    walkscore: string;
  };
  printImageryUrl: string | null;
  liveTiles: boolean;
  googleMapsKey: string | null;
};
