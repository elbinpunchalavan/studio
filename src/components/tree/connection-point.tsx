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
    const rect = e.currentTarget.parentElement!.getBoundingClientRect();
    const containerRect = e.currentTarget.parentElement!.parentElement!.parentElement!.getBoundingClientRect();
    const zoom = parseFloat(e.currentTarget.parentElement!.parentElement!.parentElement!.style.transform.replace('scale(', '').replace(')', '')) || 1;

    let startX = 0;
    let startY = 0;

    switch (side) {
        case 'top':
            startX = (rect.left + rect.width / 2 - containerRect.left) / zoom;
            startY = (rect.top - containerRect.top) / zoom;
            break;
        case 'bottom':
            startX = (rect.left + rect.width / 2 - containerRect.left) / zoom;
            startY = (rect.bottom - containerRect.top) / zoom;
            break;
        case 'left':
            startX = (rect.left - containerRect.left) / zoom;
            startY = (rect.top + rect.height / 2 - containerRect.top) / zoom;
            break;
        case 'right':
            startX = (rect.right - containerRect.left) / zoom;
            startY = (rect.top + rect.height / 2 - containerRect.top) / zoom;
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
