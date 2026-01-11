"use client";

import { useFamilyTreeStore } from "@/hooks/use-family-tree-store";
import { buildHierarchy } from "@/lib/family-tree-processor";
import type { TreeNode } from "@/lib/types";
import { FamilyNodeCard } from "./family-node-card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "../ui/button";
import { Plus } from "lucide-react";
import { FamilyNodeSpouseCard } from "./family-node-spouse-card";
import React from "react";

function AddChildCard({ parentId }: { parentId: string }) {
  const { openAddMember } = useFamilyTreeStore();
  return (
    <div className="flex items-center justify-center mt-10">
      <div className="relative">
        <Button
          variant="outline"
          className="w-36 h-40 flex-col gap-2 rounded-lg border-dashed bg-card hover:bg-primary/10"
          onClick={() => openAddMember(parentId)}
        >
          <Plus className="h-6 w-6 text-muted-foreground" />
          <span className="text-muted-foreground">Add Child</span>
        </Button>
      </div>
    </div>
  );
}

function Node({ node, isRoot }: { node: TreeNode; isRoot: boolean }) {
  const hasChildren = node.children && node.children.length > 0;
  const hasSpouses = node.spouses && node.spouses.length > 0;

  return (
    <div className="relative flex flex-col items-center pt-8 pb-12">
      {/* Node Card */}
      <div className="flex items-center">
        {hasSpouses ? (
          <FamilyNodeSpouseCard person={node} spouses={node.spouses} />
        ) : (
          <FamilyNodeCard person={node} />
        )}
      </div>

      {/* Children */}
      {hasChildren && (
        <div className="flex justify-center relative mt-12">
          {/* Vertical line from parent */}
          <div className="absolute bottom-full left-1/2 w-0.5 h-12 bg-gray-300"></div>

          {node.children.map((child, index) => (
            <div key={child.id} className="flex flex-col items-center px-4 relative">
               {/* Horizontal line */}
              <div className="absolute bottom-full h-0.5 bg-gray-300" style={{
                left: index === 0 ? '50%' : `calc(50% - (100% * ${index}))`,
                right: index === node.children.length - 1 ? '50%' : `calc(50% - (100% * (${node.children.length - 1 - index})))`,
                width: index === 0 && node.children.length === 1 ? '0' : undefined
              }}></div>
               {/* Vertical line to child */}
               <div className="absolute bottom-full left-1/2 w-0.5 h-6 bg-gray-300"></div>
              <Node node={child} isRoot={false} />
            </div>
          ))}
          {/* Add child card */}
           <div className="flex flex-col items-center px-4 relative">
               {/* Vertical line to child */}
               <div className="absolute bottom-full left-1/2 w-0.5 h-6 bg-gray-300"></div>
              <div className="absolute bottom-full h-0.5 bg-gray-300" style={{
                left: node.children.length === 0 ? '50%' : `calc(50% - (100% * ${node.children.length}))`,
                right: '50%',
              }}></div>
              <AddChildCard parentId={node.id} />
            </div>
        </div>
      )}
       {!hasChildren && (
         <div className="flex justify-center relative mt-12">
            <div className="absolute bottom-full left-1/2 w-0.5 h-12 bg-gray-300"></div>
            <AddChildCard parentId={node.id} />
         </div>
       )}
    </div>
  );
}



export function FamilyTreeView() {
  const familyTree = useFamilyTreeStore((state) => state.familyTree);
  const roots = buildHierarchy(familyTree);

  if (roots.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        <p>Your family tree is empty. Add a member to get started.</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full w-full">
      <div className="p-8 flex justify-center">
        <div className="flex flex-wrap gap-8 justify-center items-start">
          {roots.map((root) => (
            <Node key={root.id} node={root} isRoot={true} />
          ))}
        </div>
      </div>
    </ScrollArea>
  );
}
