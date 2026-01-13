"use client";

import { create } from "zustand";
import type { FamilyTreeData, Person } from "@/lib/types";
import { v4 as uuidv4 } from "uuid";
import { sampleFamilyTree } from "@/lib/sample-data";

type SheetMode = "view" | "add" | "edit";

interface DrawingLine {
  startNodeId: string;
  start: { x: number; y: number };
  end: { x: number; y: number };
}

interface FamilyTreeState {
  isStoreInitialized: boolean;
  familyTree: FamilyTreeData;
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
}

export const useFamilyTreeStore = create<FamilyTreeState>((set, get) => ({
  isStoreInitialized: false,
  familyTree: { people: [], relationships: [] },
  sheetOpen: false,
  sheetMode: "view",
  selectedMemberId: null,
  addingSpouse: false,
  drawingLine: null,

  initializeStore: (initialData) => {
    set({ familyTree: initialData, isStoreInitialized: true });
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
    const currentTree = get().familyTree;

    const newPeople = [...currentTree.people, newPerson];
    let newRelationships = [...currentTree.relationships];

    if (relatedToId) {
      if(isSpouse) {
        newRelationships.push({ p1: relatedToId, p2: newPerson.id, type: 'spouse' });
      } else {
        const parent1Id = relatedToId;
        newRelationships.push({ p1: parent1Id, p2: newPerson.id, type: 'parent' });
        
        const spouseRel = currentTree.relationships.find(r => r.type === 'spouse' && (r.p1 === parent1Id || r.p2 === parent1Id));
        if (spouseRel) {
          const parent2Id = spouseRel.p1 === parent1Id ? spouseRel.p2 : spouseRel.p1;
          newRelationships.push({ p1: parent2Id, p2: newPerson.id, type: 'parent' });
        }
      }
    }

    set({ familyTree: { people: newPeople, relationships: newRelationships }, sheetOpen: false, addingSpouse: false });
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
      if (Array.isArray(newTree.people) && Array.isArray(newTree.relationships)) {
        set({ familyTree: newTree, sheetOpen: false, selectedMemberId: null });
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
    const { drawingLine, familyTree } = get();
    if (drawingLine && endNodeId && drawingLine.startNodeId !== endNodeId) {
      const newRelationship = { p1: drawingLine.startNodeId, p2: endNodeId, type: "parent" as const };
      
      const existing = familyTree.relationships.find(
        (r) => (r.p1 === newRelationship.p1 && r.p2 === newRelationship.p2) || (r.p1 === newRelationship.p2 && r.p2 === newRelationship.p1)
      );

      if(!existing) {
        set({
          familyTree: {
            ...familyTree,
            relationships: [...familyTree.relationships, newRelationship],
          },
        });
      }
    }
    set({ drawingLine: null });
  },
}));
