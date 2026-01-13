
"use client";

import { create } from "zustand";
import type { FamilyTreeData, Person, Relationship, TreeNode, PendingRelationship } from "@/lib/types";
import { v4 as uuidv4 } from "uuid";
import { buildHierarchy } from "@/lib/family-tree-processor";

type SheetMode = "view" | "add" | "edit";

interface DrawingLine {
  startNodeId: string;
  start: { x: number; y: number };
  end: { x: number; y: number };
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
  setSheetOpen: (open: boolean) => void;
  viewMember: (memberId: string) => void;
  openAddMember: (parentId?: string, isSpouse?: boolean) => void;
  openEditMember: (memberId: string) => void;
  addPerson: (person: Omit<Person, "id">, relatedToId?: string, isSpouse?: boolean) => void;
  updatePerson: (person: Person) => void;
  deletePerson: (personId: string) => void;
  setTreeFromJson: (jsonString: string) => void;
  startDrawingLine: (startNodeId: string, start: { x: number; y: number }) => void;
  updateDrawingLine: (end: { x: number; y: number }) => void;
  endDrawingLine: (endNodeId?: string) => void;
  clearRelationships: () => void;
  addRelationship: (relationship: Relationship) => void;
  confirmRelationship: (type: 'spouse' | 'parent') => void;
  cancelRelationship: () => void;
  updateNodePosition: (nodeId: string, position: { x: number; y: number }) => void;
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
    let newPosition = { x: 200, y: 200 };
    if (relatedToId) {
        const relatedPerson = get().familyTree.people.find(p => p.id === relatedToId);
        if (relatedPerson?.position) {
            newPosition = {
                x: relatedPerson.position.x + (isSpouse ? 300 : 0),
                y: relatedPerson.position.y + (isSpouse ? 0 : 200),
            };
        }
    } else {
        const viewport = document.querySelector('[data-radix-scroll-area-viewport]');
        if (viewport) {
            const { scrollLeft, scrollTop, clientWidth, clientHeight } = viewport;
            const zoom = parseFloat(document.querySelector('[data-container-id="family-tree-container"]')?.style.transform.replace('scale(', '').replace(')', '')) || 1;
            newPosition = {
                x: (scrollLeft + clientWidth / 2) / zoom,
                y: (scrollTop + clientHeight / 2) / zoom,
            };
        }
    }
    
    const newPerson: Person = { ...personData, id: uuidv4(), position: newPosition };
    
    set(state => {
      let newRelationships = state.familyTree.relationships;
      if (relatedToId && isSpouse) {
        newRelationships = [...newRelationships, { p1: relatedToId, p2: newPerson.id, type: "spouse" }];
      } else if (relatedToId) {
        // If not a spouse, assume it's a child relationship
        newRelationships = [...newRelationships, { p1: relatedToId, p2: newPerson.id, type: "parent" }];
      }
      
      const newFamilyTree = {
        ...state.familyTree,
        people: [...state.familyTree.people, newPerson],
        relationships: newRelationships
      };
       return { familyTree: newFamilyTree, treeView: updateTreeView(newFamilyTree) };
    });
    
    set({ sheetOpen: false, addingSpouse: false, selectedMemberId: null });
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
        // Ensure all people have a position
        const positionedPeople = newTree.people.map(p => ({
          ...p,
          position: p.position || { x: Math.random() * 800, y: Math.random() * 600 }
        }));
        const positionedTree = { ...newTree, people: positionedPeople };
        set({ familyTree: positionedTree, treeView: updateTreeView(positionedTree), sheetOpen: false, selectedMemberId: null });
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
    set((state) => {
      if (!state.drawingLine) return {};

      const { start } = state.drawingLine;
      const dx = Math.abs(end.x - start.x);
      const dy = Math.abs(end.y - start.y);

      let newEnd = { ...end };
      if (dx > dy) {
        // Snap to horizontal
        newEnd.y = start.y;
      } else {
        // Snap to vertical
        newEnd.x = start.x;
      }
      
      return { drawingLine: { ...state.drawingLine, end: newEnd } };
    });
  },

  endDrawingLine: (endNodeId) => {
    const { drawingLine } = get();
    if (drawingLine && endNodeId && drawingLine.startNodeId !== endNodeId) {
      set({
        pendingRelationship: { p1: drawingLine.startNodeId, p2: endNodeId },
      });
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
  },

  confirmRelationship: (type) => {
    const { pendingRelationship, addRelationship } = get();
    if (pendingRelationship) {
        if(type === 'parent') {
            // By default, let's assume p1 is the parent of p2
            addRelationship({ ...pendingRelationship, type });
        } else {
            addRelationship({ ...pendingRelationship, type });
        }
    }
    set({ pendingRelationship: null });
  },
  
  cancelRelationship: () => {
    set({ pendingRelationship: null });
  },

  updateNodePosition: (nodeId: string, position: { x: number; y: number }) => {
    set(state => {
      const newFamilyTree = {
        ...state.familyTree,
        people: state.familyTree.people.map(p => 
          p.id === nodeId ? { ...p, position } : p
        ),
      };
      return { familyTree: newFamilyTree, treeView: updateTreeView(newFamilyTree) };
    });
  },
}));
