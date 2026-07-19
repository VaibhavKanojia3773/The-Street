export const SCHOOLS = [
  "Harvard",
  "Yale",
  "Stanford",
  "MIT",
  "Princeton",
  "Wharton",
  "Columbia",
  "Berkeley",
  "NYU Stern",
  "UChicago",
  "Cornell",
  "Duke",
  "UCLA",
  "Michigan Ross",
  "Georgetown",
  "Other / not listed",
] as const;

export type School = (typeof SCHOOLS)[number];
