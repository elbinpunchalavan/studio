
"use client";

import { create } from "zustand";
import type { FamilyTreeData, Person, Relationship, TreeNode, PendingRelationship } from "@/lib/types";
import { v4 as uuidv4 } from "uuid";
import { buildHierarchy } from "@/lib/family-tree-processor";
import {
  addDocumentNonBlocking,
  updateDocumentNonBlocking,
  deleteDocumentNonBlocking,
  setDocumentNonBlocking,
} from "@/firebase";
import { collection, doc, writeBatch, getFirestore } from "firebase/firestore";

type SheetMode = "view" | "add" | "edit";

interface DrawingLine {
  startNodeId: string;
  points: { x: number; y: number }[];
}

interface FamilyTreeState {
  familyTree: FamilyTreeData;
  treeView: TreeNode[];
  sheetOpen: boolean;
  sheetMode: SheetMode;
  selectedMemberId: string | null;
  addingSpouse: boolean;
  drawingLine: DrawingLine | null;
  pendingRelationship: PendingRelationship | null;
  userId: string | null;

  setUserId: (userId: string | null) => void;
  setSheetOpen: (open: boolean) => void;
  viewMember: (memberId: string) => void;
  openAddMember: (parentId?: string, isSpouse?: boolean) => void;
  openEditMember: (memberId: string) => void;
  addPerson: (person: Omit<Person, "id">, relatedToId?: string, isSpouse?: boolean) => void;
  updatePerson: (person: Person) => void;
  deletePerson: (personId: string) => void;
  
  startDrawingLine: (startNodeId: string, start: { x: number; y: number }) => void;
  updateDrawingLine: (end: { x: number; y: number }) => void;
  addIntermediatePoint: (point: { x: number; y: number }) => void;
  endDrawingLine: (endNodeId?: string) => void;
  clearRelationships: () => Promise<void>;
  
  addRelationship: (relationship: Omit<Relationship, "id">) => void;
  updateNodePosition: (nodeId: string, position: { x: number; y: number }) => void;
  
  setPendingRelationship: (p1: string, p2: string) => void;
  confirmRelationship: (type: 'parent' | 'child' | 'spouse') => void;
  cancelRelationship: () => void;

  // Firestore sync related
  setInitialData: (data: FamilyTreeData) => void;
  handlePersonAdded: (person: Person) => void;
  handlePersonUpdated: (person: Person) => void;
  handlePersonDeleted: (personId: string) => void;
  handleRelationshipAdded: (relationship: Relationship) => void;
  handleRelationshipDeleted: (relationshipId: string) => void;
  setTreeFromJson: (jsonString: string) => Promise<void>;
}

const updateTreeView = (familyTreeData: FamilyTreeData) => buildHierarchy(familyTreeData);

export const useFamilyTreeStore = create<FamilyTreeState>((set, get) => ({
  familyTree: { people: [], relationships: [] },
  treeView: [],
  sheetOpen: false,
  sheetMode: "view",
  selectedMemberId: null,
  addingSpouse: false,
  drawingLine: null,
  pendingRelationship: null,
  userId: null,
  
  setUserId: (userId) => set({ userId }),

  setSheetOpen: (open) => {
    if (!open) {
      set({ sheetOpen: false, selectedMemberId: null, addingSpouse: false });
    } else {
      set({ sheetOpen: true });
    }
  },

  viewMember: (memberId) => {
    set({
      selectedMemberId: memberId,
      sheetMode: "view",
      sheetOpen: true,
      addingSpouse: false,
    });
  },
  
  openAddMember: (relatedToId, isSpouse = false) => {
    set({
      selectedMemberId: relatedToId || null,
      sheetMode: "add",
      sheetOpen: true,
      addingSpouse: isSpouse,
    });
  },

  openEditMember: (memberId) => {
    set({
      selectedMemberId: memberId,
      sheetMode: "edit",
      sheetOpen: true,
      addingSpouse: false,
    });
  },

  addPerson: (personData, relatedToId, isSpouse = false) => {
    const { userId } = get();
    if (!userId) return;

    let newPosition = { x: 200, y: 200 };
    const SPOUSE_SPACING = 175;

    if (relatedToId) {
        const relatedPersonNode = get().treeView.find(p => p.id === relatedToId);
        if (relatedPersonNode?.position) {
            newPosition = {
                x: relatedPersonNode.position.x + (isSpouse ? SPOUSE_SPACING : 0),
                y: relatedPersonNode.position.y + (isSpouse ? 0 : 200),
            };
        }
    } else if (get().familyTree.people.length > 0) {
        const viewport = document.querySelector('[data-radix-scroll-area-viewport]');
        if (viewport) {
            const { scrollLeft, scrollTop, clientWidth, clientHeight } = viewport;
            const zoom = parseFloat(document.querySelector('[data-container-id="family-tree-container"]')?.style.transform.replace('scale(', '').replace(')', '')) || 1;
            const CARD_WIDTH = 140;
            newPosition = {
                x: (scrollLeft + clientWidth / 2) / zoom - CARD_WIDTH / 2,
                y: (scrollTop + clientHeight / 2) / zoom,
            };
        }
    }
    
    const newPersonId = uuidv4();
    const newPerson: Person = { ...personData, id: newPersonId, position: newPosition };
    const firestore = getFirestore();
    const individualsRef = collection(firestore, `users/${userId}/individuals`);
    setDocumentNonBlocking(doc(individualsRef, newPerson.id), newPerson, { merge: true });

    if (relatedToId) {
        const relationshipType = isSpouse ? "spouse" : "parent";
        const p1 = isSpouse ? relatedToId : relatedToId;
        const p2 = newPerson.id;

        get().addRelationship({ p1, p2, type: relationshipType });
    }
    
    set({ sheetOpen: false, addingSpouse: false, selectedMemberId: null });
  },

  updatePerson: (updatedPerson) => {
    const { userId } = get();
    if (!userId) return;

    const firestore = getFirestore();
    const docRef = doc(firestore, `users/${userId}/individuals`, updatedPerson.id);
    updateDocumentNonBlocking(docRef, updatedPerson);
    set({ sheetOpen: false });
  },

  deletePerson: (personId) => {
    const { userId, familyTree } = get();
    if (!userId) return;

    const firestore = getFirestore();
    const personDocRef = doc(firestore, `users/${userId}/individuals`, personId);
    deleteDocumentNonBlocking(personDocRef);

    const relationshipsToDelete = familyTree.relationships.filter(
      (r) => r.p1 === personId || r.p2 === personId
    );

    relationshipsToDelete.forEach(rel => {
      const relDocRef = doc(firestore, `users/${userId}/relationships`, rel.id);
      deleteDocumentNonBlocking(relDocRef);
    });

    set({ sheetOpen: false });
  },
  
  setTreeFromJson: async (jsonString: string) => {
    const { userId, familyTree } = get();
    if (!userId) return;

    try {
      const newTree: FamilyTreeData = JSON.parse(jsonString);
      if (Array.isArray(newTree.people) && Array.isArray(newTree.relationships)) {
        
        const firestore = getFirestore();
        const batch = writeBatch(firestore);

        // Delete existing data
        familyTree.people.forEach(p => {
          batch.delete(doc(firestore, `users/${userId}/individuals`, p.id));
        });
        familyTree.relationships.forEach(r => {
          batch.delete(doc(firestore, `users/${userId}/relationships`, r.id));
        });

        // Add new data
        const positionedPeople = newTree.people.map((p, index) => ({
          ...p,
          id: p.id || uuidv4(),
          position: p.position || { x: (index % 5) * 200, y: Math.floor(index / 5) * 200 }
        }));

        const idMap: { [key: string]: string } = {};
        newTree.people.forEach((p, i) => {
          idMap[p.id] = positionedPeople[i].id;
        });

        positionedPeople.forEach(p => {
          batch.set(doc(firestore, `users/${userId}/individuals`, p.id), p);
        });

        newTree.relationships.forEach(rel => {
          const newRelId = uuidv4();
          const newRel = {
            ...rel,
            id: newRelId,
            p1: idMap[rel.p1],
            p2: idMap[rel.p2],
          };
          if(newRel.p1 && newRel.p2) {
            batch.set(doc(firestore, `users/${userId}/relationships`, newRel.id), newRel);
          }
        });
        
        await batch.commit();
        
        set({ sheetOpen: false, selectedMemberId: null });

      } else {
        throw new Error("Invalid JSON structure for family tree.");
      }
    } catch (error) {
      console.error("Failed to parse family tree JSON:", error);
    }
  },

  startDrawingLine: (startNodeId, start) => {
    set({ drawingLine: { startNodeId, points: [start, start] } });
  },

  updateDrawingLine: (end) => {
    set((state) => {
      if (!state.drawingLine) return {};
      const newPoints = [...state.drawingLine.points];
      newPoints[newPoints.length - 1] = end;
      return { drawingLine: { ...state.drawingLine, points: newPoints } };
    });
  },
  
  addIntermediatePoint: (point) => {
    set((state) => {
      if (!state.drawingLine) return {};
      const newPoints = [...state.drawingLine.points];
      newPoints.splice(newPoints.length - 1, 0, point);
      return { drawingLine: { ...state.drawingLine, points: newPoints } };
    });
  },

  endDrawingLine: (endNodeId) => {
    const { drawingLine } = get();
    if (drawingLine && endNodeId && drawingLine.startNodeId !== endNodeId) {
      get().setPendingRelationship(drawingLine.startNodeId, endNodeId);
    }
    set({ drawingLine: null });
  },
  
  clearRelationships: async () => {
    const { userId, familyTree } = get();
    if (!userId) return;
    const firestore = getFirestore();
    const batch = writeBatch(firestore);
    familyTree.relationships.forEach(rel => {
      const relDocRef = doc(firestore, `users/${userId}/relationships`, rel.id);
      batch.delete(relDocRef);
    });
    await batch.commit();
  },

  addRelationship: (relationship: Omit<Relationship, "id">) => {
    const { userId, familyTree } = get();
    if (!userId) return;

    const existing = familyTree.relationships.find(
      (r) => (r.p1 === relationship.p1 && r.p2 === relationship.p2) || (r.p1 === relationship.p2 && r.p2 === relationship.p1)
    );

    if (!existing) {
      const newRelId = uuidv4();
      const newRelationship = { ...relationship, id: newRelId };
      const firestore = getFirestore();
      const docRef = doc(firestore, `users/${userId}/relationships`, newRelationship.id);
      setDocumentNonBlocking(docRef, newRelationship, { merge: true });
    }
  },
  
  setPendingRelationship: (p1, p2) => {
    set({ pendingRelationship: { p1, p2 } });
  },
  
  confirmRelationship: (type) => {
    const { pendingRelationship } = get();
    if (!pendingRelationship) return;
    
    let rel: Omit<Relationship, "id">;
    if (type === 'spouse') {
      rel = { p1: pendingRelationship.p1, p2: pendingRelationship.p2, type: 'spouse' };
    } else if (type === 'parent') {
      rel = { p1: pendingRelationship.p1, p2: pendingRelationship.p2, type: 'parent' };
    } else { // child
      rel = { p1: pendingRelationship.p2, p2: pendingRelationship.p1, type: 'parent' };
    }
    get().addRelationship(rel);
    set({ pendingRelationship: null });
  },

  cancelRelationship: () => {
    set({ pendingRelationship: null });
  },

  updateNodePosition: (nodeId: string, position: { x: number; y: number }) => {
    const { userId } = get();
    if (!userId) return;
    const firestore = getFirestore();
    const docRef = doc(firestore, `users/${userId}/individuals`, nodeId);
    updateDocumentNonBlocking(docRef, { position });
  },

  // --- Firestore sync methods ---
  setInitialData: (data) => {
    set({ familyTree: data, treeView: updateTreeView(data) });
  },
  handlePersonAdded: (person) => {
    set(state => {
      const newFamilyTree = {
        ...state.familyTree,
        people: [...state.familyTree.people, person]
      };
      return { familyTree: newFamilyTree, treeView: updateTreeView(newFamilyTree) };
    });
  },
  handlePersonUpdated: (person) => {
    set(state => {
      const newFamilyTree = {
        ...state.familyTree,
        people: state.familyTree.people.map(p => p.id === person.id ? person : p)
      };
      return { familyTree: newFamilyTree, treeView: updateTreeView(newFamilyTree) };
    });
  },
  handlePersonDeleted: (personId) => {
    set(state => {
      const newFamilyTree = {
        ...state.familyTree,
        people: state.familyTree.people.filter(p => p.id !== personId)
      };
      return { familyTree: newFamilyTree, treeView: updateTreeView(newFamilyTree) };
    });
  },
  handleRelationshipAdded: (relationship) => {
    set(state => {
      const newFamilyTree = {
        ...state.familyTree,
        relationships: [...state.familyTree.relationships, relationship]
      };
      return { familyTree: newFamilyTree, treeView: updateTreeView(newFamilyTree) };
    });
  },
  handleRelationshipDeleted: (relationshipId) => {
    set(state => {
      const newFamilyTree = {
        ...state.familyTree,
        relationships: state.familyTree.relationships.filter(r => r.id !== relationshipId)
      };
      return { familyTree: newFamilyTree, treeView: updateTreeView(newFamilyTree) };
    });
  },
}));
