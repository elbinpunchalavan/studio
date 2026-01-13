"use client";

import { useFamilyTreeStore } from "@/hooks/use-family-tree-store";
import { cn } from "@/lib/utils";
import React from "react";

interface ConnectionPointProps {
  personId: string;
  side: "top" | "bottom" | "left" | "right";
}

export function ConnectionPoint({ personId, side }: ConnectionPointProps) {
  const { startDrawingLine, drawingLine } = useFamilyTreeStore();

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const nodeEl = document.getElementById(`person-${personId}`);
    if (!nodeEl || !nodeEl.parentElement) return;
    
    const containerRect = nodeEl.closest('[data-container-id="family-tree-container"]')?.getBoundingClientRect();
    if (!containerRect) return;

    const nodeRect = nodeEl.getBoundingClientRect();
    const zoom = parseFloat(nodeEl.closest('[style*="scale"]')?.style.transform.replace('scale(', '').replace(')', '')) || 1;

    let startX = 0;
    let startY = 0;
    
    const relativeLeft = (nodeRect.left - containerRect.left) / zoom;
    const relativeTop = (nodeRect.top - containerRect.top) / zoom;

    switch (side) {
      case 'top':
        startX = relativeLeft + nodeRect.width / (2 * zoom);
        startY = relativeTop;
        break;
      case 'bottom':
        startX = relativeLeft + nodeRect.width / (2 * zoom);
        startY = relativeTop + nodeRect.height / zoom;
        break;
      case 'left':
        startX = relativeLeft;
        startY = relativeTop + nodeRect.height / (2 * zoom);
        break;
      case 'right':
        startX = relativeLeft + nodeRect.width / zoom;
        startY = relativeTop + nodeRect.height / (2 * zoom);
        break;
    }

    startDrawingLine(personId, { x: startX, y: startY });
  };

  const positionClasses = {
    top: "top-[-5px] left-1/2 -translate-x-1/2",
    bottom: "bottom-[-5px] left-1/2 -translate-x-1/2",
    left: "left-[-5px] top-1/2 -translate-y-1/2",
    right: "right-[-5px] top-1/2 -translate-y-1/2",
  };

  return (
    <div
      data-person-id={personId}
      className={cn(
        "absolute w-3 h-3 rounded-full bg-primary/50 cursor-pointer hover:bg-primary transition-colors",
        positionClasses[side],
        { 'pointer-events-none': !!drawingLine }
      )}
      onMouseDown={handleMouseDown}
    />
  );
}
