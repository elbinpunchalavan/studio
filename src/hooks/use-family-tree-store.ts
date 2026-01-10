"use client";

import { create } from "zustand";
import type { FamilyTreeData, Person } from "@/lib/types";
import { v4 as uuidv4 } from "uuid";
import { sampleFamilyTree } from "@/lib/sample-data";

type SheetMode = "view" | "add" | "edit";

interface FamilyTreeState {
  isStoreInitialized: boolean;
  familyTree: FamilyTreeData;
  sheetOpen: boolean;
  sheetMode: SheetMode;
  selectedMemberId: string | null;
  initializeStore: (initialData: FamilyTreeData) => void;
  setSheetOpen: (open: boolean) => void;
  viewMember: (memberId: string) => void;
  openAddMember: (parentId?: string, isSpouse?: boolean) => void;
  openEditMember: (memberId: string) => void;
  addPerson: (person: Omit<Person, "id">, parentId?: string, isSpouse?: boolean) => void;
  updatePerson: (person: Person) => void;
  deletePerson: (personId: string) => void;
  setTreeFromJson: (jsonString: string) => void;
}

export const useFamilyTreeStore = create<FamilyTreeState>((set, get) => ({
  isStoreInitialized: false,
  familyTree: { people: [], relationships: [] },
  sheetOpen: false,
  sheetMode: "view",
  selectedMemberId: null,

  initializeStore: (initialData) => {
    set({ familyTree: initialData, isStoreInitialized: true });
  },

  setSheetOpen: (open) => {
    if (!open) {
      set({ sheetOpen: false, selectedMemberId: null });
    } else {
      set({ sheetOpen: true });
    }
  },

  viewMember: (memberId) => {
    set({
      selectedMemberId: memberId,
      sheetMode: "view",
      sheetOpen: true,
    });
  },
  
  openAddMember: (parentId) => {
    set({
      selectedMemberId: parentId || null,
      sheetMode: "add",
      sheetOpen: true,
    });
  },

  openEditMember: (memberId) => {
    set({
      selectedMemberId: memberId,
      sheetMode: "edit",
      sheetOpen: true,
    });
  },

  addPerson: (personData, relatedToId) => {
    const newPerson: Person = { ...personData, id: uuidv4() };
    const currentTree = get().familyTree;

    const newPeople = [...currentTree.people, newPerson];
    let newRelationships = [...currentTree.relationships];

    if (relatedToId) {
        const parent = currentTree.people.find(p => p.id === relatedToId);
        if (parent) {
            // Find spouse of the parent to add them as another parent
            const spouseRel = newRelationships.find(r => r.type === 'spouse' && (r.p1 === relatedToId || r.p2 === relatedToId));
            const spouseId = spouseRel ? (spouseRel.p1 === relatedToId ? spouseRel.p2 : spouseRel.p1) : null;
            
            newRelationships.push({ p1: relatedToId, p2: newPerson.id, type: 'parent' });
            if (spouseId) {
                newRelationships.push({ p1: spouseId, p2: newPerson.id, type: 'parent' });
            }
        }
    }

    set({ familyTree: { people: newPeople, relationships: newRelationships }, sheetOpen: false });
  },

  updatePerson: (updatedPerson) => {
    set((state) => ({
      familyTree: {
        ...state.familyTree,
        people: state.familyTree.people.map((p) =>
          p.id === updatedPerson.id ? updatedPerson : p
        ),
      },
      sheetOpen: false,
    }));
  },

  deletePerson: (personId) => {
    set((state) => ({
      familyTree: {
        people: state.familyTree.people.filter((p) => p.id !== personId),
        relationships: state.familyTree.relationships.filter(
          (r) => r.p1 !== personId && r.p2 !== personId
        ),
      },
      sheetOpen: false,
    }));
  },
  
  setTreeFromJson: (jsonString) => {
    try {
      const newTree: FamilyTreeData = JSON.parse(jsonString);
      // Basic validation
      if (Array.isArray(newTree.people) && Array.isArray(newTree.relationships)) {
        set({ familyTree: newTree, sheetOpen: false, selectedMemberId: null });
      } else {
        throw new Error("Invalid JSON structure for family tree.");
      }
    } catch (error) {
      console.error("Failed to parse family tree JSON:", error);
      // Here you might want to use a toast to show an error to the user
    }
  },
}));

// Helper function to generate a unique ID
function uuidv4() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}
