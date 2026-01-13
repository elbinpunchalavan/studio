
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
  useDraggable,
} from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { cn } from "@/lib/utils";

type Point = { x: number; y: number };

function DraggableNode({ node, isDrawing, isDragging }: { node: TreeNode; isDrawing: boolean, isDragging: boolean }) {
  const { familyTree } = useFamilyTreeStore();
  const {attributes, listeners, setNodeRef, transform} = useDraggable({
    id: node.id,
    disabled: !isDragging,
  });

  const style = transform ? {
    transform: CSS.Translate.toString(transform),
  } : {};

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
    <div
      ref={setNodeRef}
      style={{
        position: 'absolute',
        left: node.position?.x || 0,
        top: node.position?.y || 0,
        ...style
      }}
    >
      <div {...listeners} {...attributes} className="relative flex flex-col items-center">
        <div className="flex items-center">
          {node.spouses && node.spouses.length > 0 ? (
            <FamilyNodeSpouseCard person={node} spouses={node.spouses} isDrawing={isDrawing} isDragging={isDragging} />
          ) : (
            <FamilyNodeCard person={node} isDrawing={isDrawing} isDragging={isDragging} />
          )}
        </div>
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
  const [panning, setPanning] = useState(false);
  const [lastPanPoint, setLastPanPoint] = useState<Point | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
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
      if (newIsDrawing) {
        setIsDraggingMode(false);
      }
      return newIsDrawing;
    });
  };
  
  const toggleDraggingMode = () => {
    setIsDraggingMode(prev => {
      const newIsDragging = !prev;
      if (newIsDragging) {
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

  const handleMouseDown = (e: MouseEvent) => {
    if (isDrawingMode || isDraggingMode) return;

    // Only pan if clicking on the background, not on a node.
    if ((e.target as HTMLElement).closest('[data-container-id="family-tree-container"]')) {
      setPanning(true);
      setLastPanPoint({ x: e.clientX, y: e.clientY });
    }
  };


  const handleMouseMove = (e: MouseEvent) => {
    if (drawingLine) {
      const point = getContainerCoords(e);
      if (point) {
        updateDrawingLine(point);
      }
      return;
    }
    
    if (panning && lastPanPoint && scrollAreaRef.current) {
      const dx = e.clientX - lastPanPoint.x;
      const dy = e.clientY - lastPanPoint.y;

      scrollAreaRef.current.scrollLeft -= dx;
      scrollAreaRef.current.scrollTop -= dy;

      setLastPanPoint({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = (e: MouseEvent) => {
    if (drawingLine) {
      const target = e.target as HTMLElement;
      const endNodeId = target.closest('[data-person-id]')?.getAttribute('data-person-id') || undefined;
      endDrawingLine(endNodeId);
    }
    
    if (panning) {
      setPanning(false);
      setLastPanPoint(null);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    if (!isDraggingMode) return;
  
    const { active, delta } = event;
    const nodeId = active.id as string;
    const node = treeView.find(n => n.id === nodeId);
  
    if (node && node.position) {
      const nodeWidth = active.rect.current.initial?.width ?? 0;
      const nodeHeight = active.rect.current.initial?.height ?? 0;
      const columnWidth = 280; // 4 * 70px grid cells
      const gridY = 80;
  
      // The node's new top-left position
      const newX = node.position.x + delta.x;
      const newY = node.position.y + delta.y;
  
      // Find the center of the grid cell to snap to
      const snappedGridX = Math.floor(newX / columnWidth) * columnWidth + columnWidth / 2;
      const snappedGridY = Math.floor(newY / gridY) * gridY + gridY / 2;
  
      // Calculate the top-left position to center the node in the grid cell
      const finalX = snappedGridX - nodeWidth / 2;
      const finalY = snappedGridY - nodeHeight / 2;
  
      const newPosition = {
        x: finalX,
        y: finalY,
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
        
        let p1, p2, p3, p4;

        if (rel.type === 'spouse') {
          // Horizontal line for spouses
           p1 = { x: relRect1.left + relRect1.width / 2, y: relRect1.top > relRect2.top ? relRect1.top : relRect1.bottom };
           p4 = { x: relRect2.left + relRect2.width / 2, y: relRect2.top > relRect1.top ? relRect2.top : relRect2.bottom };
           const midY = center1.y + (center2.y - center1.y) / 2;
           p2 = { x: center1.x, y: midY };
           p3 = { x: center2.x, y: midY };
        } else {
          // Vertical lines for parent-child
          p1 = { x: center1.x, y: center1.y > center2.y ? relRect1.top : relRect1.bottom };
          p4 = { x: center2.x, y: center2.y > center1.y ? relRect2.top : relRect2.bottom };
          const midY = p1.y + (p4.y - p1.y)/2;
          p2 = { x: p1.x, y: midY };
          p3 = { x: p4.x, y: midY };
        }
        
        const points = `${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y} ${p4.x},${p4.y}`;
        
        return { points, id: `${rel.p1}-${rel.p2}-${rel.type}` };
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
  
  const viewportRef = (node: HTMLDivElement) => {
    scrollAreaRef.current = node;
  };

  const getDrawingLinePoints = () => {
    if (!drawingLine) return "";
    const { start, end } = drawingLine;
    const midX = (start.x + end.x) / 2;
    const midY = (start.y + end.y) / 2;
    
    if (Math.abs(start.x - end.x) > Math.abs(start.y - end.y)) {
      // Horizontal preference
      return `${start.x},${start.y} ${midX},${start.y} ${midX},${end.y} ${end.x},${end.y}`;
    } else {
      // Vertical preference
      return `${start.x},${start.y} ${start.x},${midY} ${end.x},${midY} ${end.x},${end.y}`;
    }
  };


  return (
    <DndContext 
      sensors={sensors} 
      onDragEnd={handleDragEnd} 
      collisionDetection={closestCenter}
    >
      <div className="relative h-full w-full" onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseDown={handleMouseDown}>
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
        <ScrollArea className="h-full w-full" viewportRef={viewportRef}>
          <div 
            ref={containerRef}
            data-container-id="family-tree-container"
            className={cn(
              "p-8 relative transition-transform duration-300",
              isDraggingMode && "grid-background",
              !isDrawingMode && !isDraggingMode && "cursor-grab",
              panning && "cursor-grabbing"
            )}
            style={{ transform: `scale(${zoom})`, transformOrigin: '0 0', width: '200vw', height: '200vh' }}
          >
            <div className="relative w-full h-full">
              {treeView.map((person) => (
                <DraggableNode key={person.id} node={person} isDrawing={isDrawingMode} isDragging={isDraggingMode}/>
              ))}
            </div>

            <svg className="absolute top-0 left-0 w-full h-full pointer-events-none">
              {lineCoords.map(line => (
                line && <polyline
                  key={line.id}
                  points={line.points}
                  fill="none"
                  stroke="hsl(var(--muted-foreground))"
                  strokeWidth="2"
                />
              ))}
              {drawingLine && (
                <polyline
                  points={getDrawingLinePoints()}
                  fill="none"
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

    
