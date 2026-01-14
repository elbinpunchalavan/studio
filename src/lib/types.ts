export interface Person {
  id: string;
  name: string;
  gender?: "male" | "female";
  birthDate?: string;
  deathDate?: string;
  notes?: string;
  avatarUrl?: string;
  position?: { x: number; y: number };
}

export interface Relationship {
  id: string;
  p1: string; // Person ID 1
  p2: string; // Person ID 2
  type: "spouse" | "parent"; // if parent, p1 is parent of p2
}

export interface PendingRelationship {
  p1: string;
  p2: string;
}

export interface FamilyTreeData {
  people: Person[];
  relationships: Relationship[];
}

export interface TreeNode extends Person {
  spouses?: Person[];
  children?: TreeNode[];
}
