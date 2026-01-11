"use client";

import React, { useState } from "react";
import { useFamilyTreeStore } from "@/hooks/use-family-tree-store";
import { buildHierarchy } from "@/lib/family-tree-processor";
import type { TreeNode } from "@/lib/types";
import { FamilyNodeCard } from "./family-node-card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "../ui/button";
import { Plus, ZoomIn, ZoomOut } from "lucide-react";
import { FamilyNodeSpouseCard } from "./family-node-spouse-card";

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
                left: index === 0 ? '50%' : '0%',
                right: index === node.children.length - 1 ? '50%' : '0%',
                width: node.children.length === 1 ? '0' : '100%'
              }}></div>
               {/* Vertical line to child */}
               <div className="absolute bottom-full left-1/2 w-0.5 h-6 bg-gray-300"></div>
              <Node node={child} isRoot={false} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}



export function FamilyTreeView() {
  const familyTree = useFamilyTreeStore((state) => state.familyTree);
  const roots = buildHierarchy(familyTree);
  const [zoom, setZoom] = useState(1);

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 0.1, 2));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 0.1, 0.3));

  if (roots.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        <p>Your family tree is empty. Add a member to get started.</p>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        <Button size="icon" onClick={handleZoomOut}>
          <ZoomOut />
        </Button>
        <Button size="icon" onClick={handleZoomIn}>
          <ZoomIn />
        </Button>
      </div>
      <ScrollArea className="h-full w-full">
        <div 
          className="p-8 flex justify-center transition-transform duration-300 origin-top-left"
          style={{ transform: `scale(${zoom})` }}
        >
          <div className="flex flex-wrap gap-8 justify-center items-start">
            {roots.map((root) => (
              <Node key={root.id} node={root} isRoot={true} />
            ))}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
