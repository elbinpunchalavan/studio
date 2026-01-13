"use client";

import type { Person } from "@/lib/types";
import { Heart } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { useFamilyTreeStore } from "@/hooks/use-family-tree-store";
import { cn } from "@/lib/utils";
import { ConnectionPoint } from "./connection-point";
import React from 'react';

interface FamilyNodeSpouseCardProps {
  person: Person;
  spouses: Person[];
  isDrawing: boolean;
  isDragging: boolean;
}

const getInitials = (name: string) => {
  if (!name) return "";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();
};

export const FamilyNodeSpouseCard = React.forwardRef<HTMLDivElement, FamilyNodeSpouseCardProps>(
  ({ person, spouses, isDrawing, isDragging }, ref) => {
  const { viewMember } = useFamilyTreeStore();

  if (spouses.length === 0) {
    return null;
  }

  const spouse = spouses[0];

  const handleCardClick = (e: React.MouseEvent, personId: string) => {
    e.stopPropagation();
    if (!isDrawing && !isDragging) {
      viewMember(personId);
    }
  };
  
  const person1 = person.gender === 'male' || (person.gender !== 'female' && spouse.gender === 'female') ? person : spouse;
  const person2 = person1.id === person.id ? spouse : person;
  
  const birthYear1 = person1.birthDate ? new Date(person1.birthDate).getFullYear() : "";
  const birthYear2 = person2.birthDate ? new Date(person2.birthDate).getFullYear() : "";

  const person1BannerColor = person1.gender === 'male' ? 'bg-blue-400' : person1.gender === 'female' ? 'bg-pink-400' : 'bg-gray-400';
  const person2BannerColor = person2.gender === 'male' ? 'bg-blue-400' : person2.gender === 'female' ? 'bg-pink-400' : 'bg-gray-400';
  
  const isSelectable = !isDragging && !isDragging;

  return (
    <div
      ref={ref}
      id={`person-${person.id}`}
      className={cn(
        "w-[17.5rem] h-40 rounded-xl bg-card shadow-md relative flex items-center justify-center pt-3 pb-2 transition-shadow duration-300 hover:shadow-xl overflow-hidden border border-transparent",
        isDragging ? "cursor-grab" : "cursor-default"
      )}
    >
      <div className="absolute top-0 left-0 right-0 h-1 flex">
        <div className={cn("w-1/2 h-full", person1BannerColor)}></div>
        <div className={cn("w-1/2 h-full", person2BannerColor)}></div>
      </div>
      
      <div className="flex items-center justify-center gap-4">
        <div className={cn("flex flex-col items-center gap-1 pt-1", isSelectable && "cursor-pointer")} onClick={(e) => handleCardClick(e, person1.id)}>
          <Avatar className="h-16 w-16 border-2 border-white shadow-lg">
            <AvatarImage src={person1.avatarUrl} alt={person1.name} />
            <AvatarFallback className="text-xl bg-gray-100">
              {getInitials(person1.name)}
            </AvatarFallback>
          </Avatar>
          <div className="text-center mt-1">
            <p className="font-bold text-base text-foreground truncate w-32">{person1.name}</p>
            <p className="text-sm text-muted-foreground">{birthYear1}</p>
          </div>
        </div>

        <Heart className="text-pink-400 shrink-0 h-6 w-6 animate-popup" />

        <div className={cn("flex flex-col items-center gap-1 pt-1", isSelectable && "cursor-pointer")} onClick={(e) => handleCardClick(e, person2.id)}>
          <Avatar className="h-16 w-16 border-2 border-white shadow-lg">
            <AvatarImage src={person2.avatarUrl} alt={person2.name} />
            <AvatarFallback className="text-xl bg-gray-100">
              {getInitials(person2.name)}
            </AvatarFallback>
          </Avatar>
           <div className="text-center mt-1">
            <p className="font-bold text-base text-foreground truncate w-32">{person2.name}</p>
            <p className="text-sm text-muted-foreground">{birthYear2}</p>
          </div>
        </div>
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
});

FamilyNodeSpouseCard.displayName = "FamilyNodeSpouseCard";
