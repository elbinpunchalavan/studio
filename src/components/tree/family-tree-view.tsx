"use client";

import React, { useState, useRef, useCallback, MouseEvent } from "react";
import { useFamilyTreeStore } from "@/hooks/use-family-tree-store";
import { buildHierarchy } from "@/lib/family-tree-processor";
import type { TreeNode } from "@/lib/types";
import { FamilyNodeCard } from "./family-node-card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "../ui/button";
import { Pencil, ZoomIn, ZoomOut } from "lucide-react";
import { FamilyNodeSpouseCard } from "./family-node-spouse-card";
import { Line } from 'lucide-react';

type Point = { x: number; y: number };

function Node({ node, isRoot, isDrawing }: { node: TreeNode; isRoot: boolean; isDrawing: boolean }) {
  const hasChildren = node.children && node.children.length > 0;
  const hasSpouses = node.spouses && node.spouses.length > 0;
  const nodeRef = useRef<HTMLDivElement>(null);

  return (
    <div className="relative flex flex-col items-center">
      <div className="flex items-center">
        {hasSpouses ? (
          <FamilyNodeSpouseCard ref={nodeRef} person={node} spouses={node.spouses} isDrawing={isDrawing}/>
        ) : (
          <FamilyNodeCard ref={nodeRef} person={node} isDrawing={isDrawing}/>
        )}
      </div>
    </div>
  );
}



export function FamilyTreeView() {
  const { familyTree, drawingLine, startDrawingLine, updateDrawingLine, endDrawingLine } = useFamilyTreeStore((state) => ({
    familyTree: state.familyTree,
    drawingLine: state.drawingLine,
    startDrawingLine: state.startDrawingLine,
    updateDrawingLine: state.updateDrawingLine,
    endDrawingLine: state.endDrawingLine,
  }));
  const roots = buildHierarchy(familyTree);
  const [zoom, setZoom] = useState(1);
  const [isDrawingMode, setIsDrawingMode] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);


  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 0.1, 2));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 0.1, 0.3));
  const toggleDrawingMode = () => setIsDrawingMode(!isDrawingMode);

  const getContainerCoords = (e: MouseEvent): Point | null => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left) / zoom,
        y: (e.clientY - rect.top) / zoom,
      };
    }
    return null;
  }

  const handleMouseMove = (e: MouseEvent) => {
    if (drawingLine) {
      const point = getContainerCoords(e);
      if (point) {
        updateDrawingLine(point);
      }
    }
  };

  const handleMouseUp = (e: MouseEvent) => {
    if (drawingLine) {
      const target = e.target as HTMLElement;
      const endNodeId = target.closest('[data-person-id]')?.getAttribute('data-person-id');
      endDrawingLine(endNodeId ?? undefined);
    }
  };


  if (roots.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        <p>Your family tree is empty. Add a member to get started.</p>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full" onMouseMove={handleMouseMove} onMouseUp={handleMouseUp}>
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        <Button size="icon" variant={isDrawingMode ? "secondary" : "outline"} onClick={toggleDrawingMode}>
          <Pencil />
        </Button>
        <Button size="icon" onClick={handleZoomOut}>
          <ZoomOut />
        </Button>
        <Button size="icon" onClick={handleZoomIn}>
          <ZoomIn />
        </Button>
      </div>
      <ScrollArea className="h-full w-full">
        <div 
          ref={containerRef}
          className="p-8 relative transition-transform duration-300 origin-top-left"
          style={{ transform: `scale(${zoom})`, transformOrigin: '0 0' }}
        >
          <div className="flex flex-wrap gap-8 justify-center items-start">
            {familyTree.people.map((person) => (
              <Node key={person.id} node={person as TreeNode} isRoot={true} isDrawing={isDrawingMode}/>
            ))}
          </div>

          <svg className="absolute top-0 left-0 w-full h-full pointer-events-none" style={{ width: '2000px', height: '2000px' }}>
            {drawingLine && (
              <line
                x1={drawingLine.start.x}
                y1={drawingLine.start.y}
                x2={drawingLine.end.x}
                y2={drawingLine.end.y}
                stroke="hsl(var(--primary))"
                strokeWidth="2"
              />
            )}
          </svg>

        </div>
      </ScrollArea>
    </div>
  );
}
