import type { FamilyTreeData, Person, TreeNode } from "./types";

export function buildHierarchy(data: FamilyTreeData): TreeNode[] {
  if (!data || !data.people) {
    return [];
  }
  const { people } = data;
  const peopleMap = new Map(people.map((p) => [p.id, { ...p } as TreeNode]));

  // This function currently doesn't create a hierarchy,
  // it just returns all people.
  // The tree view now renders a flat list of people.
  
  return Array.from(peopleMap.values()).map(p => ({
    ...p,
    // ensure position exists
    position: p.position || { x: Math.random() * 800, y: Math.random() * 600 }
  }));
}

    