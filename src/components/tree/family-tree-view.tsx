"use client";

import React, { useState, useRef, useCallback, MouseEvent, useEffect } from "react";
import { useFamilyTreeStore } from "@/hooks/use-family-tree-store";
import type { TreeNode } from "@/lib/types";
import { FamilyNodeCard } from "./family-node-card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "../ui/button";
import { Pencil, ZoomIn, ZoomOut, Trash2 } from "lucide-react";
import { FamilyNodeSpouseCard } from "./family-node-spouse-card";

type Point = { x: number; y: number };

function Node({ node, isRoot, isDrawing }: { node: TreeNode; isRoot: boolean; isDrawing: boolean }) {
  const nodeRef = useRef<HTMLDivElement>(null);

  return (
    <div className="relative flex flex-col items-center">
      <div className="flex items-center">
        {node.spouses && node.spouses.length > 0 ? (
          <FamilyNodeSpouseCard ref={nodeRef} person={node} spouses={node.spouses} isDrawing={isDrawing}/>
        ) : (
          <FamilyNodeCard ref={nodeRef} person={node} isDrawing={isDrawing}/>
        )}
      </div>
    </div>
  );
}



export function FamilyTreeView() {
  const { familyTree, drawingLine, updateDrawingLine, endDrawingLine, clearRelationships } = useFamilyTreeStore((state) => ({
    familyTree: state.familyTree,
    drawingLine: state.drawingLine,
    updateDrawingLine: state.updateDrawingLine,
    endDrawingLine: state.endDrawingLine,
    clearRelationships: state.clearRelationships,
  }));

  const [zoom, setZoom] = useState(1);
  const [isDrawingMode, setIsDrawingMode] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [lineCoords, setLineCoords] = useState<any[]>([]);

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
      const endNodeId = target.closest('[data-person-id]')?.getAttribute('data-person-id') || undefined;
      endDrawingLine(endNodeId);
    }
  };

  const updateLineCoordinates = useCallback(() => {
    const coords = familyTree.relationships.map(rel => {
      const el1 = document.getElementById(`person-${rel.p1}`);
      const el2 = document.getElementById(`person-${rel.p2}`);
      const container = containerRef.current;
      
      if (el1 && el2 && container) {
        const containerRect = container.getBoundingClientRect();

        const rect1 = el1.getBoundingClientRect();
        const rect2 = el2.getBoundingClientRect();

        const p1 = {
          x: (rect1.left + rect1.width / 2 - containerRect.left) / zoom,
          y: (rect1.top + rect1.height / 2 - containerRect.top) / zoom,
        };
        const p2 = {
          x: (rect2.left + rect2.width / 2 - containerRect.left) / zoom,
          y: (rect2.top + rect2.height / 2 - containerRect.top) / zoom,
        };
        
        return { p1, p2, id: `${rel.p1}-${rel.p2}` };
      }
      return null;
    }).filter(Boolean);
    setLineCoords(coords);
  }, [familyTree.relationships, zoom]);

  useEffect(() => {
    updateLineCoordinates();
    const observer = new MutationObserver(updateLineCoordinates);
    if(containerRef.current) {
      observer.observe(containerRef.current, { childList: true, subtree: true });
    }
    window.addEventListener('resize', updateLineCoordinates);
    
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateLineCoordinates);
    };
  }, [updateLineCoordinates]);

  useEffect(() => {
    // Recalculate on zoom change
    updateLineCoordinates();
  }, [zoom, updateLineCoordinates]);

  if (familyTree.people.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        <p>Your family tree is empty. Add a member to get started.</p>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full" onMouseMove={handleMouseMove} onMouseUp={handleMouseUp}>
      <div className="absolute top-4 right-4 z-10 flex gap-2">
        <Button size="icon" variant={isDrawingMode ? "secondary" : "outline"} onClick={toggleDrawingMode} title="Toggle drawing mode">
          <Pencil />
        </Button>
         <Button size="icon" variant="outline" onClick={clearRelationships} title="Clear all relationships">
          <Trash2 />
        </Button>
        <Button size="icon" variant="outline" onClick={handleZoomOut} title="Zoom out">
          <ZoomOut />
        </Button>
        <Button size="icon" variant="outline" onClick={handleZoomIn} title="Zoom in">
          <ZoomIn />
        </Button>
      </div>
      <ScrollArea className="h-full w-full">
        <div 
          ref={containerRef}
          data-container-id="family-tree-container"
          className="p-8 relative transition-transform duration-300 origin-top-left"
          style={{ transform: `scale(${zoom})`, transformOrigin: '0 0', width: '200vw', height: '200vh' }}
        >
          <div className="flex flex-wrap gap-8 justify-center items-start">
            {familyTree.people.map((person) => (
              <Node key={person.id} node={person as TreeNode} isRoot={true} isDrawing={isDrawingMode}/>
            ))}
          </div>

          <svg className="absolute top-0 left-0 w-full h-full pointer-events-none">
            {lineCoords.map(line => (
              line && <line
                key={line.id}
                x1={line.p1.x}
                y1={line.p1.y}
                x2={line.p2.x}
                y2={line.p2.y}
                stroke="hsl(var(--muted-foreground))"
                strokeWidth="2"
              />
            ))}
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
