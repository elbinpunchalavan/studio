import type { FamilyTreeData, Person, TreeNode } from "./types";

export function buildHierarchy(data: FamilyTreeData): TreeNode[] {
  if (!data || !data.people) {
    return [];
  }
  const { people, relationships } = data;
  const peopleMap = new Map(people.map((p) => [p.id, { ...p, children: [], spouses: [] } as TreeNode]));

  // This function currently doesn't create a hierarchy, 
  // it just returns all people.
  // The tree view now renders a flat list of people.
  
  return Array.from(peopleMap.values());
}
