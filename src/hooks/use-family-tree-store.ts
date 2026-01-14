
"use client";

import { create } from "zustand";
import type { FamilyTreeData, Person, Relationship, TreeNode } from "@/lib/types";
import { v4 as uuidv4 } from "uuid";
import { buildHierarchy } from "@/lib/family-tree-processor";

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
  addIntermediatePoint: (point: { x: number; y: number }) => void;
  endDrawingLine: (endNodeId?: string) => void;
  clearRelationships: () => void;
  addRelationship: (relationship: Relationship) => void;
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
    const SPOUSE_SPACING = 175;

    if (relatedToId) {
        const relatedPersonNode = get().treeView.find(p => p.id === relatedToId);
        if (relatedPersonNode?.position) {
            newPosition = {
                x: relatedPersonNode.position.x + (isSpouse ? SPOUSE_SPACING : 0),
                y: relatedPersonNode.position.y + (isSpouse ? 0 : 200),
            };
        }
    } else {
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
    
    const newPerson: Person = { ...personData, id: uuidv4(), position: newPosition };
    
    set(state => {
      let newRelationships = state.familyTree.relationships;
      if (relatedToId) {
        const relationshipType = isSpouse ? "spouse" : "parent";
        // For parent, p1 is parent of p2.
        const p1 = isSpouse ? relatedToId : relatedToId;
        const p2 = newPerson.id;

        const newRel = { p1, p2, type: relationshipType };

        newRelationships = [...newRelationships, newRel];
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
        const positionedPeople = newTree.people.map((p, index) => ({
          ...p,
          position: p.position || { x: (index % 5) * 200, y: Math.floor(index / 5) * 200 }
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
      // The last point is the cursor, so we insert the new fixed point before it
      newPoints.splice(newPoints.length - 1, 0, point);
      return { drawingLine: { ...state.drawingLine, points: newPoints } };
    });
  },

  endDrawingLine: (endNodeId) => {
    const { drawingLine, addRelationship } = get();
    if (drawingLine && endNodeId && drawingLine.startNodeId !== endNodeId) {
      // For simplicity, manual line points aren't saved, just the relationship.
      // A more complex implementation could save the points array in the relationship object.
      addRelationship({ p1: drawingLine.startNodeId, p2: endNodeId, type: "parent" });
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

    