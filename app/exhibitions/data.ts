import content from "./content.json";

const official = "https://www.longsightartspace.org.uk";
export const programme = official + "/whats-on";
export const projectHistory = official + "/about";

export const photoAlt: Record<string, string> = {
  garden: "Neighbours working together in a community garden",
  gathering: "People gathered around a long table at Longsight Art Space",
  festival: "Tents and visitors in Crowcroft Park",
  clay: "Hand-shaped clay faces on a workshop table",
  parade: "People carrying handmade banners at a community parade",
};
export type Exhibit = {
  slug: string;
  title: string;
  label: string;
  caption?: string;
  description: string;
  photo?: string;
  source: string;
};

export const online: Exhibit[] = content.online.map(([slug, title, label, description, photo, source]) => ({
  slug, title, label, description, photo, source,
}));

const archiveNotes: Record<string, string> = {
  "Black Manchester": "Artist Tina Ramos Ekongo worked with Year 6 pupils from Longsight, Gorton and Levenshulme to explore Black Mancunian history. The exhibition brought together their responses, including work about Manchester Caribbean Carnival and the 1945 Pan-African Congress.",
  "Manchester × Chemnitz 40": "An artist exchange marking forty years of Manchester and Chemnitz as twin cities. The programme included exhibitions and an olive tree planting.",
  "Rewilding Conversations": "Part of Longsight Art Space’s summer 2023 exhibition programme, alongside solo shows by Samir Salim and Akinyemi Oludele.",
  "You’ll Like This Exhibition Because You’re In It!": "Part of the 2023 summer programme, this group exhibition featured 155 works by 62 artists.",
  "Abundance": "ActionSpace, Project Ability and Venture Arts came together for an exhibition celebrating the work of learning-disabled artists.",
  "The Pear Project": "Curated by Xhi Ndubisi, this neighbourhood arts and growing project led to the pear orchard in Crowcroft Park and helped inspire Longsight’s urban greening programme.",
  "Long-heim & Thal-sight": "An exchange with the Begehungen festival in Chemnitz, exploring local histories and new ways to use familiar spaces.",
  "Fertile Grounds": "Curated by Nikita Gill, the exhibition drew on Caribbean Carnival traditions to explore resistance and celebration.",
  "Saturated": "An exhibition by Manchester artist Venessa Scott, curated by Chi Emecheta during Longsight Art Space’s opening year.",
};
export const past: Exhibit[] = content.past.map(([title, date, byline], i) => ({
  slug: "archive-" + (i + 1), title, label: date, caption: byline,
  description: archiveNotes[title] ?? "Explore this exhibition in Longsight Art Space’s programme history.",
  source: i === 0 ? programme : projectHistory,
}));

export const exhibitions = [...online, ...past];
