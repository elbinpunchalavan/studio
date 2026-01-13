"use client";

import React, { useState, useRef, useCallback, MouseEvent, useEffect } from "react";
import { useFamilyTreeStore } from "@/hooks/use-family-tree-store";
import type { TreeNode } from "@/lib/types";
import { FamilyNodeCard } from "./family-node-card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "../ui/button";
import { Pencil, ZoomIn, ZoomOut, Trash2, PlusCircle, Move } from "lucide-react";
import { FamilyNodeSpouseCard } from "./family-node-spouse-card";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

type Point = { x: number; y: number };

function DraggableNode({ node, isDrawing, isDragging }: { node: TreeNode; isDrawing: boolean, isDragging: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: node.id, disabled: !isDragging });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    position: 'absolute' as const,
    left: node.position?.x || 0,
    top: node.position?.y || 0,
  };

  const { familyTree } = useFamilyTreeStore();
  const spouseRel = familyTree.relationships.find(r => r.type === 'spouse' && (r.p1 === node.id || r.p2 === node.id));

  // Don't render the spouse again if they are already part of a spouse card
  if (spouseRel) {
      const spouseId = spouseRel.p1 === node.id ? spouseRel.p2 : spouseRel.p1;
      // To avoid double rendering, we only render the spouse card for the person with the "smaller" ID
      if (node.id > spouseId) {
        return null;
      }
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="relative flex flex-col items-center">
      <div className="flex items-center">
        {node.spouses && node.spouses.length > 0 ? (
          <FamilyNodeSpouseCard person={node} spouses={node.spouses} isDrawing={isDrawing} isDragging={isDragging} />
        ) : (
          <FamilyNodeCard person={node} isDrawing={isDrawing} isDragging={isDragging} />
        )}
      </div>
    </div>
  );
}


export function FamilyTreeView() {
  const { treeView, familyTree, drawingLine, updateDrawingLine, endDrawingLine, clearRelationships, openAddMember, updateNodePosition } = useFamilyTreeStore((state) => ({
    treeView: state.treeView,
    familyTree: state.familyTree,
    drawingLine: state.drawingLine,
    updateDrawingLine: state.updateDrawingLine,
    endDrawingLine: state.endDrawingLine,
    clearRelationships: state.clearRelationships,
    openAddMember: state.openAddMember,
    updateNodePosition: state.updateNodePosition,
  }));

  const [zoom, setZoom] = useState(1);
  const [isDrawingMode, setIsDrawingMode] = useState(false);
  const [isDraggingMode, setIsDraggingMode] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [lineCoords, setLineCoords] = useState<any[]>([]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 0.1, 2));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 0.1, 0.3));
  
  const toggleDrawingMode = () => {
    setIsDrawingMode(prev => {
      const newIsDrawing = !prev;
      if (newIsDrawing && isDraggingMode) {
        setIsDraggingMode(false);
      }
      return newIsDrawing;
    });
  };
  
  const toggleDraggingMode = () => {
    setIsDraggingMode(prev => {
      const newIsDragging = !prev;
      if (newIsDragging && isDrawingMode) {
        setIsDrawingMode(false);
      }
      return newIsDragging;
    });
  };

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

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, delta } = event;
    const nodeId = active.id as string;
    const node = treeView.find(n => n.id === nodeId);
    if (node && node.position) {
      const newPosition = {
        x: node.position.x + delta.x / zoom,
        y: node.position.y + delta.y / zoom,
      };
      updateNodePosition(nodeId, newPosition);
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

        // Convert rects to be relative to the container and zoom level
        const relRect1 = {
          left: (rect1.left - containerRect.left) / zoom,
          top: (rect1.top - containerRect.top) / zoom,
          right: (rect1.right - containerRect.left) / zoom,
          bottom: (rect1.bottom - containerRect.top) / zoom,
          width: rect1.width / zoom,
          height: rect1.height / zoom
        };
        const relRect2 = {
          left: (rect2.left - containerRect.left) / zoom,
          top: (rect2.top - containerRect.top) / zoom,
          right: (rect2.right - containerRect.left) / zoom,
          bottom: (rect2.bottom - containerRect.top) / zoom,
          width: rect2.width / zoom,
          height: rect2.height / zoom
        };

        const center1 = { x: relRect1.left + relRect1.width / 2, y: relRect1.top + relRect1.height / 2 };
        const center2 = { x: relRect2.left + relRect2.width / 2, y: relRect2.top + relRect2.height / 2 };

        const getIntersectionPoint = (rect: typeof relRect1, otherCenter: Point) => {
            const selfCenter = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
            const dx = otherCenter.x - selfCenter.x;
            const dy = otherCenter.y - selfCenter.y;
            
            if (dx === 0 && dy === 0) return selfCenter;

            const halfWidth = rect.width / 2;
            const halfHeight = rect.height / 2;
            
            const slope = Math.abs(dy / dx);
            const rectSlope = halfHeight / halfWidth;

            let x_intersect: number, y_intersect: number;
            
            if (slope < rectSlope) {
                // Intersects with left or right edge
                x_intersect = selfCenter.x + (dx > 0 ? halfWidth : -halfWidth);
                y_intersect = selfCenter.y + tanAngle * (x_intersect - selfCenter.x);
            } else {
                // Intersects with top or bottom edge
                y_intersect = selfCenter.y + (dy > 0 ? halfHeight : -halfHeight);
                x_intersect = selfCenter.x + (y_intersect - selfCenter.y) / tanAngle;
            }

            // angle of the line
            const angle = Math.atan2(dy, dx);

            const tanAngle = Math.tan(angle);
            let x, y;

            // Top or bottom
            if (Math.abs(dy) * halfWidth > Math.abs(dx) * halfHeight) {
                y = selfCenter.y + Math.sign(dy) * halfHeight;
                x = selfCenter.x + (y - selfCenter.y) / tanAngle;
            } else { // Left or right
                x = selfCenter.x + Math.sign(dx) * halfWidth;
                y = selfCenter.y + tanAngle * (x - selfCenter.x);
            }

            return { x, y };
        };

        const p1 = getIntersectionPoint(relRect1, center2);
        const p2 = getIntersectionPoint(relRect2, center1);
        
        return { p1, p2, id: `${rel.p1}-${rel.p2}-${rel.type}` };
      }
      return null;
    }).filter(Boolean);
    
    if (JSON.stringify(coords) !== JSON.stringify(lineCoords)) {
      setLineCoords(coords);
    }
  }, [familyTree.relationships, zoom, lineCoords]);

  useEffect(() => {
    updateLineCoordinates();
    const observer = new MutationObserver(updateLineCoordinates);
    const container = containerRef.current;
    if(container) {
      observer.observe(container, { childList: true, subtree: true, attributes: true });
    }
    window.addEventListener('resize', updateLineCoordinates);
    
    return () => {
      if (container) {
        observer.disconnect();
      }
      window.removeEventListener('resize', updateLineCoordinates);
    };
  }, [updateLineCoordinates]);

  useEffect(() => {
    // Recalculate on zoom or data change
    updateLineCoordinates();
  }, [zoom, treeView, updateLineCoordinates]);
  
  useEffect(() => {
    // Recalculate when dragging stops
    const positions = treeView.map(n => n.position);
    updateLineCoordinates();
  }, [treeView, updateLineCoordinates]);

  if (familyTree.people.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
        <p className="text-muted-foreground mb-4">Your family tree is empty. Get started by adding the first member.</p>
        <Button onClick={() => openAddMember()}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Add First Member
        </Button>
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd} collisionDetection={closestCenter}>
      <div className="relative h-full w-full" onMouseMove={handleMouseMove} onMouseUp={handleMouseUp}>
        <div className="absolute top-4 right-4 z-10 flex gap-2">
          <Button size="icon" variant={isDraggingMode ? "secondary" : "outline"} onClick={toggleDraggingMode} title="Toggle drag mode">
            <Move />
          </Button>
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
            className="p-8 relative transition-transform duration-300 flex items-start justify-center"
            style={{ transform: `scale(${zoom})`, transformOrigin: '0 0', width: '200vw', height: '200vh' }}
          >
            <div className="relative w-full h-full">
              <SortableContext items={treeView.map(i => i.id)} strategy={rectSortingStrategy}>
                {treeView.map((person) => (
                  <DraggableNode key={person.id} node={person} isDrawing={isDrawingMode} isDragging={isDraggingMode}/>
                ))}
              </SortableContext>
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
    </DndContext>
  );
}
