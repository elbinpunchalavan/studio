"use client";

import { create } from "zustand";
import type { FamilyTreeData, Person, Relationship, TreeNode } from "@/lib/types";
import { v4 as uuidv4 } from "uuid";
import { sampleFamilyTree } from "@/lib/sample-data";
import { buildHierarchy } from "@/lib/family-tree-processor";

type SheetMode = "view" | "add" | "edit";

interface DrawingLine {
  startNodeId: string;
  start: { x: number; y: number };
  end: { x: number; y: number };
}

interface FamilyTreeState {
  isStoreInitialized: boolean;
  familyTree: FamilyTreeData;
  treeView: TreeNode[];
  sheetOpen: boolean;
  sheetMode: SheetMode;
  selectedMemberId: string | null;
  addingSpouse: boolean;
  drawingLine: DrawingLine | null;
  initializeStore: (initialData: FamilyTreeData) => void;
  setSheetOpen: (open: boolean) => void;
  viewMember: (memberId: string) => void;
  openAddMember: (parentId?: string, isSpouse?: boolean) => void;
  openEditMember: (memberId: string) => void;
  addPerson: (person: Omit<Person, "id">, parentId?: string, isSpouse?: boolean) => void;
  updatePerson: (person: Person) => void;
  deletePerson: (personId: string) => void;
  setTreeFromJson: (jsonString: string) => void;
  startDrawingLine: (startNodeId: string, start: { x: number; y: number }) => void;
  updateDrawingLine: (end: { x: number; y: number }) => void;
  endDrawingLine: (endNodeId?: string) => void;
  clearRelationships: () => void;
  addRelationship: (relationship: Relationship) => void;
}

const updateTreeView = (familyTreeData: FamilyTreeData) => buildHierarchy(familyTreeData);

export const useFamilyTreeStore = create<FamilyTreeState>((set, get) => ({
  isStoreInitialized: false,
  familyTree: { people: [], relationships: [] },
  treeView: [],
  sheetOpen: false,
  sheetMode: "view",
  selectedMemberId: null,
  addingSpouse: false,
  drawingLine: null,

  initializeStore: (initialData) => {
    set({ 
      familyTree: initialData, 
      treeView: updateTreeView(initialData),
      isStoreInitialized: true 
    });
  },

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
    const newPerson: Person = { ...personData, id: uuidv4() };
    
    set(state => {
      const newFamilyTree = {
        ...state.familyTree,
        people: [...state.familyTree.people, newPerson]
      };
       return { familyTree: newFamilyTree, treeView: updateTreeView(newFamilyTree) };
    });

    if (relatedToId) {
       get().addRelationship({ p1: relatedToId, p2: newPerson.id, type: isSpouse ? 'spouse' : 'parent' });
    }
    
    set({ sheetOpen: false, addingSpouse: false });
  },

  updatePerson: (updatedPerson) => {
    set((state) => {
      const newFamilyTree = {
        ...state.familyTree,
        people: state.familyTree.people.map((p) =>
          p.id === updatedPerson.id ? updatedPerson : p
        ),
      };
      return { familyTree: newFamilyTree, treeView: updateTreeView(newFamilyTree), sheetOpen: false };
    });
  },

  deletePerson: (personId) => {
    set((state) => {
       const newFamilyTree = {
        people: state.familyTree.people.filter((p) => p.id !== personId),
        relationships: state.familyTree.relationships.filter(
          (r) => r.p1 !== personId && r.p2 !== personId
        ),
      };
      return { familyTree: newFamilyTree, treeView: updateTreeView(newFamilyTree), sheetOpen: false };
    });
  },
  
  setTreeFromJson: (jsonString) => {
    try {
      const newTree: FamilyTreeData = JSON.parse(jsonString);
      if (Array.isArray(newTree.people) && Array.isArray(newTree.relationships)) {
        set({ familyTree: newTree, treeView: updateTreeView(newTree), sheetOpen: false, selectedMemberId: null });
      } else {
        throw new Error("Invalid JSON structure for family tree.");
      }
    } catch (error) {
      console.error("Failed to parse family tree JSON:", error);
    }
  },

  startDrawingLine: (startNodeId, start) => {
    set({ drawingLine: { startNodeId, start, end: start } });
  },

  updateDrawingLine: (end) => {
    set((state) => (state.drawingLine ? { drawingLine: { ...state.drawingLine, end } } : {}));
  },

  endDrawingLine: (endNodeId) => {
    const { drawingLine, addRelationship } = get();
    if (drawingLine && endNodeId && drawingLine.startNodeId !== endNodeId) {
      const newRelationship = { p1: drawingLine.startNodeId, p2: endNodeId, type: "spouse" as const }; // Defaulting to spouse for now
      addRelationship(newRelationship);
    }
    set({ drawingLine: null });
  },
  
  clearRelationships: () => {
    set(state => {
      const newFamilyTree = {
          ...state.familyTree,
          relationships: []
      };
      return { familyTree: newFamilyTree, treeView: updateTreeView(newFamilyTree) };
    })
  },

  addRelationship: (relationship: Relationship) => {
    set(state => {
      const existing = state.familyTree.relationships.find(
        (r) => (r.p1 === relationship.p1 && r.p2 === relationship.p2) || (r.p1 === relationship.p2 && r.p2 === relationship.p1)
      );

      if (!existing) {
        const newFamilyTree = {
          ...state.familyTree,
          relationships: [...state.familyTree.relationships, relationship],
        };
        return { familyTree: newFamilyTree, treeView: updateTreeView(newFamilyTree) };
      }
      return state;
    });
  }
}));
