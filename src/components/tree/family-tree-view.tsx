
"use client";

import React, { useState, useRef, useCallback, MouseEvent, useEffect } from "react";
import { useFamilyTreeStore } from "@/hooks/use-family-tree-store";
import type { TreeNode } from "@/lib/types";
import { FamilyNodeCard } from "./family-node-card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Button } from "../ui/button";
import { Pencil, ZoomIn, ZoomOut, Trash2, PlusCircle, Move, Heart } from "lucide-react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { cn } from "@/lib/utils";

type Point = { x: number; y: number };

function DraggableNode({ node, isDrawing, isDragging }: { node: TreeNode; isDrawing: boolean, isDragging: boolean }) {
  const {attributes, listeners, setNodeRef, transform} = useDraggable({
    id: node.id,
    disabled: !isDragging,
  });

  const style = transform ? {
    transform: CSS.Translate.toString(transform),
  } : {};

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
      <div {...listeners} {...attributes}>
        <FamilyNodeCard person={node} isDrawing={isDrawing} isDragging={isDragging} />
      </div>
    </div>
  );
}


export function FamilyTreeView() {
  const { treeView, familyTree, drawingLine, updateDrawingLine, endDrawingLine, clearRelationships, openAddMember, updateNodePosition, addIntermediatePoint } = useFamilyTreeStore((state) => ({
    treeView: state.treeView,
    familyTree: state.familyTree,
    drawingLine: state.drawingLine,
    updateDrawingLine: state.updateDrawingLine,
    endDrawingLine: state.endDrawingLine,
    clearRelationships: state.clearRelationships,
    openAddMember: state.openAddMember,
    updateNodePosition: state.updateNodePosition,
    addIntermediatePoint: state.addIntermediatePoint,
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
      if (drawingLine) {
        endDrawingLine(); // Cancel any ongoing drawing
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
      if (drawingLine) {
        endDrawingLine(); // Cancel any ongoing drawing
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
    const targetIsNode = (e.target as HTMLElement).closest('[id^="person-"]');
    if (targetIsNode) return;

    if (isDrawingMode && drawingLine) {
      const point = getContainerCoords(e);
      if (point) {
        const gridX = 35;
        const gridY = 40;
        const snappedPoint = {
          x: Math.round(point.x / gridX) * gridX,
          y: Math.round(point.y / gridY) * gridY,
        };
        addIntermediatePoint(snappedPoint);
      }
      return;
    }
    
    // Only pan if not in drawing/dragging mode and clicking on the background
    if (!isDrawingMode && !isDraggingMode && (e.target as HTMLElement).closest('[data-container-id="family-tree-container"]')) {
      setPanning(true);
      setLastPanPoint({ x: e.clientX, y: e.clientY });
      if (e.currentTarget instanceof HTMLElement) {
        e.currentTarget.classList.add('cursor-grabbing');
        e.currentTarget.classList.remove('cursor-grab');
      }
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
      // If we click on an end node, finish the drawing. Don't add an intermediate point.
      if (endNodeId) {
        endDrawingLine(endNodeId);
      }
    }
    
    if (panning) {
      setPanning(false);
      setLastPanPoint(null);
      if(e.currentTarget instanceof HTMLElement) {
         e.currentTarget.classList.remove('cursor-grabbing');
         e.currentTarget.classList.add('cursor-grab');
      }
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    if (!isDraggingMode) return;
  
    const { active, delta } = event;
    const nodeId = active.id as string;
    const node = treeView.find(n => n.id === nodeId);
  
    if (node && node.position) {
      const cardWidth = 140; // w-[8.75rem]
      const cardHeight = 160; // h-40
      const gridX = 35;
      const gridY = 40;
  
      // Calculate the new center of the card
      const newCenterX = node.position.x + delta.x + cardWidth / 2;
      const newCenterY = node.position.y + delta.y + cardHeight / 2;
  
      // Find the nearest grid intersection
      const snappedCenterX = Math.round(newCenterX / gridX) * gridX;
      const snappedCenterY = Math.round(newCenterY / gridY) * gridY;
  
      // Calculate the new top-left position to center the card on the intersection
      const newPosition = {
        x: snappedCenterX - cardWidth / 2,
        y: snappedCenterY - cardHeight / 2,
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

        const isSpouse = rel.type === 'spouse';
        
        let p1, p2, p3, p4;
        
        const center1 = { x: relRect1.left + relRect1.width / 2, y: relRect1.top + relRect1.height / 2 };
        const center2 = { x: relRect2.left + relRect2.width / 2, y: relRect2.top + relRect2.height / 2 };
        
        if (isSpouse) {
          const startX = center1.x < center2.x ? relRect1.right : relRect1.left;
          const endX = center2.x > center1.x ? relRect2.left : relRect2.right;
          
          p1 = { x: startX, y: center1.y };
          p4 = { x: endX, y: center2.y };
          const midX = p1.x + (p4.x - p1.x) / 2;
          p2 = { x: midX, y: p1.y };
          p3 = { x: midX, y: p4.y };
        } else {
          // Vertical lines for parent-child
          const parentNode = treeView.find(p => p.id === rel.p1);
          const childNode = treeView.find(p => p.id === rel.p2);

          if (parentNode && childNode && parentNode.position && childNode.position) {
            const parentIsAbove = parentNode.position.y < childNode.position.y;
            p1 = { x: center1.x, y: parentIsAbove ? relRect1.bottom : relRect1.top };
            p4 = { x: center2.x, y: parentIsAbove ? relRect2.top : relRect2.bottom };
          
            const midY = p1.y + (p4.y - p1.y)/2;
            p2 = { x: p1.x, y: midY };
            p3 = { x: p4.x, y: midY };
          }
        }
        
        if (p1 && p2 && p3 && p4) {
          const points = `${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y} ${p4.x},${p4.y}`;
          return { points, id: `${rel.p1}-${rel.p2}-${rel.type}` };
        }
      }
      return null;
    }).filter(Boolean);
    
    if (JSON.stringify(coords) !== JSON.stringify(lineCoords)) {
      setLineCoords(coords);
    }
  }, [familyTree.relationships, zoom, lineCoords, treeView]);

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
    if (!drawingLine || drawingLine.points.length < 2) return "";
    return drawingLine.points.map(p => `${p.x},${p.y}`).join(" ");
  };

  const spousePairsWithHearts = familyTree.relationships
    .filter(rel => rel.type === 'spouse')
    .map(rel => {
      const p1 = treeView.find(p => p.id === rel.p1);
      const p2 = treeView.find(p => p.id === rel.p2);
      if (!p1 || !p2 || !p1.position || !p2.position) return null;

      const cardWidth = 140; 
      const xDiff = Math.abs(p1.position.x - p2.position.x);
      const yDiff = Math.abs(p1.position.y - p2.position.y);
      
      const threshold = 10; // Allow small tolerance
      
      // Check if they are side-by-side horizontally
      if (yDiff < threshold && xDiff > cardWidth - threshold && xDiff < cardWidth + 35 + threshold) {
        const leftCard = p1.position.x < p2.position.x ? p1 : p2;
        const heartPosition = {
          x: leftCard.position.x + cardWidth + (xDiff - cardWidth) / 2,
          y: leftCard.position.y + 80, // half of card height
        };
        return { id: `${p1.id}-${p2.id}-heart`, position: heartPosition };
      }
      return null;
    })
    .filter(Boolean);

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
              (isDrawingMode || isDraggingMode) && "grid-background",
              !isDrawingMode && !isDraggingMode && "cursor-grab"
            )}
            style={{ transform: `scale(${zoom})`, transformOrigin: '0 0', width: '200vw', height: '200vh' }}
          >
            <div className="relative w-full h-full">
              {treeView.map((person) => (
                <DraggableNode key={person.id} node={person} isDrawing={isDrawingMode} isDragging={isDraggingMode}/>
              ))}
               {spousePairsWithHearts.map(heart =>
                heart && (
                  <div
                    key={heart.id}
                    className="absolute z-10 heart-container"
                    style={{ left: heart.position.x, top: heart.position.y }}
                  >
                    <Heart className="text-red-500 w-6 h-6 animate-popup" fill="currentColor" />
                  </div>
                )
              )}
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
          <ScrollBar orientation="horizontal" />
          <ScrollBar />
        </ScrollArea>
      </div>
    </DndContext>
  );
}

    