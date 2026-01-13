"use client";

import { useFamilyTreeStore } from "@/hooks/use-family-tree-store";
import type { Person } from "@/lib/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import React from "react";
import { ConnectionPoint } from "./connection-point";

interface FamilyNodeCardProps {
  person: Person;
  isDrawing: boolean;
  isDragging: boolean;
}

export const FamilyNodeCard = React.forwardRef<HTMLDivElement, FamilyNodeCardProps>(
  ({ person, isDrawing, isDragging }, ref) => {
    const { viewMember } = useFamilyTreeStore((state) => ({
      viewMember: state.viewMember,
    }));

    const handleCardClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!isDrawing && !isDragging) {
        viewMember(person.id);
      }
    };

    const getInitials = (name: string) => {
      if (!name) return "";
      return name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase();
    };

    const birthYear = person.birthDate ? new Date(person.birthDate).getFullYear() : "";

    const bannerColorClass =
      person.gender === "male"
        ? "bg-blue-400"
        : person.gender === "female"
        ? "bg-pink-400"
        : "bg-gray-400";
        
    const isSelectable = !isDragging && !isDrawing;

    return (
      <div
        ref={ref}
        id={`person-${person.id}`}
        className={cn(
          "w-[8.75rem] h-40 rounded-xl bg-card shadow-md relative flex flex-col items-center justify-start pt-3 pb-2 group transition-shadow duration-300 hover:shadow-xl overflow-hidden border border-transparent",
          isDragging ? "cursor-grab" : isSelectable ? "cursor-pointer" : "cursor-default"
        )}
        onClick={handleCardClick}
      >
        <div className={cn("absolute top-0 left-0 right-0 h-1", bannerColorClass)}></div>
        
        <Avatar className="h-16 w-16 border-2 border-white shadow-lg">
          <AvatarImage src={person.avatarUrl} alt={person.name} />
          <AvatarFallback className="text-xl bg-gray-100">
            {getInitials(person.name)}
          </AvatarFallback>
        </Avatar>

        <div className="text-center mt-3">
          <p className="font-bold text-base text-foreground truncate w-36">{person.name}</p>
          <p className="text-sm text-muted-foreground">{birthYear}</p>
        </div>

        {isDrawing && (
          <>
            <ConnectionPoint personId={person.id} side="top" />
            <ConnectionPoint personId={person.id} side="bottom" />
            <ConnectionPoint personId={person.id} side="left" />
            <ConnectionPoint personId={person.id} side="right" />
          </>
        )}
      </div>
    );
  }
);

FamilyNodeCard.displayName = "FamilyNodeCard";
