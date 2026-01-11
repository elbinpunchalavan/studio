import type { FamilyTreeData } from "./types";

export const sampleFamilyTree: FamilyTreeData = {
  people: [
    { id: "1", name: "Robert King", gender: "male", birthDate: "1940-05-20", deathDate: "2010-10-15", notes: "Founder of the King dynasty. Loved gardening." },
    { id: "2", name: "Eleanor Vance", gender: "female", birthDate: "1942-11-30", deathDate: "2015-01-22", notes: "Matriarch and skilled painter." },
    { id: "3", name: "Arthur King", gender: "male", birthDate: "1965-08-12", notes: "Eldest son, an architect." },
    { id: "4", name: "Mary-Anne Foster", gender: "female", birthDate: "1968-02-14", notes: "Married into the family. A renowned author." },
    { id: "5", name: "Susan King", gender: "female", birthDate: "1968-04-03", notes: "Youngest daughter, a doctor." },
    { id: "6", name: "David Chen", gender: "male", birthDate: "1967-09-09", notes: "Married Susan. A software engineer." },
    { id: "7", name: "William King", gender: "male", birthDate: "1990-06-25", notes: "Son of Arthur and Mary-Anne." },
    { id: "8", name: "Olivia King", gender: "female", birthDate: "1992-12-01", notes: "Daughter of Arthur and Mary-Anne." },
    { id: "9", name: "Chloe Chen", gender: "female", birthDate: "1995-07-19", notes: "Daughter of Susan and David." },
  ],
  relationships: [
    { p1: "1", p2: "2", type: "spouse" },
    { p1: "1", p2: "3", type: "parent" },
    { p1: "2", p2: "3", type: "parent" },
    { p1: "1", p2: "5", type: "parent" },
    { p1: "2", p2: "5", type: "parent" },
    { p1: "3", p2: "4", type: "spouse" },
    { p1: "3", p2: "7", type: "parent" },
    { p1: "4", p2: "7", type: "parent" },
    { p1: "3", p2: "8", type: "parent" },
    { p1: "4", p2: "8", type: "parent" },
    { p1: "5", p2: "6", type: "spouse" },
    { p1: "5", p2: "9", type: "parent" },
    { p1: "6", p2: "9", type: "parent" },
  ],
};
