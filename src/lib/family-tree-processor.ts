import type { FamilyTreeData, Person, TreeNode } from "./types";

export function buildHierarchy(data: FamilyTreeData): TreeNode[] {
  const { people, relationships } = data;
  const peopleMap = new Map(people.map((p) => [p.id, { ...p, children: [], spouses: [] } as TreeNode]));

  const childrenIds = new Set<string>();

  // First pass: establish parent-child links and identify all children
  for (const rel of relationships) {
    if (rel.type === "parent") {
      const parent = peopleMap.get(rel.p1);
      const child = peopleMap.get(rel.p2);
      if (parent && child) {
        parent.children.push(child);
        childrenIds.add(child.id);
      }
    }
  }

  // Second pass: establish spouse links
  for (const rel of relationships) {
    if (rel.type === "spouse") {
      const p1 = peopleMap.get(rel.p1);
      const p2 = peopleMap.get(rel.p2);
      if (p1 && p2) {
        p1.spouses.push(p2);
        p2.spouses.push(p1);
      }
    }
  }

  // Roots are people who are not children of anyone in the tree
  const roots: TreeNode[] = [];
  for (const person of peopleMap.values()) {
    if (!childrenIds.has(person.id)) {
      roots.push(person);
    }
  }

  // In case of circular references or no clear root, add all people as roots
  if (roots.length === 0 && people.length > 0) {
     return Array.from(peopleMap.values());
  }
  
  return roots;
}
