import type { FamilyTreeData, Person, TreeNode, Relationship } from "./types";

export function buildHierarchy(data: FamilyTreeData): TreeNode[] {
  if (!data || !data.people) {
    return [];
  }
  const { people, relationships } = data;
  const peopleMap = new Map(people.map((p) => [p.id, { ...p, children: [], spouses: [] } as TreeNode]));

  // Create a set of all spouse relationships for quick lookup
  const spousePairs = new Set<string>();
  relationships
    .filter(rel => rel.type === 'spouse')
    .forEach(rel => {
      const key = [rel.p1, rel.p2].sort().join('-');
      spousePairs.add(key);
    });

  // Assign spouses to each person
  for (const person of people) {
    const personNode = peopleMap.get(person.id)!;
    for (const otherPerson of people) {
      if (person.id === otherPerson.id) continue;
      const key = [person.id, otherPerson.id].sort().join('-');
      if (spousePairs.has(key)) {
        personNode.spouses.push(otherPerson);
      }
    }
  }

  // This function currently doesn't create a hierarchy,
  // it just returns all people with their spouses attached.
  // The tree view now renders a flat list of people.
  
  return Array.from(peopleMap.values()).map(p => ({
    ...p,
    // ensure position exists
    position: p.position || { x: Math.random() * 800, y: Math.random() * 600 }
  }));
}
