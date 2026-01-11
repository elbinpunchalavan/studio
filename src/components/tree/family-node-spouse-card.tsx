"use client";

import type { Person } from "@/lib/types";
import { Heart } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { useFamilyTreeStore } from "@/hooks/use-family-tree-store";
import { cn } from "@/lib/utils";

interface FamilyNodeSpouseCardProps {
  person: Person;
  spouses: Person[];
}

const getInitials = (name: string) => {
  if (!name) return "";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();
};

export function FamilyNodeSpouseCard({ person, spouses }: FamilyNodeSpouseCardProps) {
  const { viewMember } = useFamilyTreeStore();

  if (spouses.length === 0) {
    // This case should ideally not be hit if logic is correct in FamilyTreeView
    return null;
  }

  const spouse = spouses[0]; // Assuming one spouse for this combined card for now

  const handleCardClick = (e: React.MouseEvent, personId: string) => {
    e.stopPropagation();
    viewMember(personId);
  };
  
  // Ensure person1 is always male if possible for consistent ordering
  const person1 = person.gender === 'male' || (person.gender !== 'female' && spouse.gender === 'female') ? person : spouse;
  const person2 = person1.id === person.id ? spouse : person;
  
  const birthYear1 = person1.birthDate ? new Date(person1.birthDate).getFullYear() : "";
  const birthYear2 = person2.birthDate ? new Date(person2.birthDate).getFullYear() : "";

  const person1BannerColor = person1.gender === 'male' ? 'bg-blue-400' : person1.gender === 'female' ? 'bg-pink-400' : 'bg-gray-400';
  const person2BannerColor = person2.gender === 'male' ? 'bg-blue-400' : person2.gender === 'female' ? 'bg-pink-400' : 'bg-gray-400';

  return (
    <div
      className={cn(
        "w-72 h-40 rounded-xl bg-card shadow-md relative flex flex-col items-center justify-start pt-3 pb-3 transition-shadow duration-300 hover:shadow-xl overflow-hidden border border-transparent"
      )}
    >
      <div className="absolute top-0 left-0 right-0 h-1 flex">
        <div className={cn("w-1/2 h-full", person1BannerColor)}></div>
        <div className={cn("w-1/2 h-full", person2BannerColor)}></div>
      </div>
      
      <div className="flex items-center justify-center gap-4">
        {/* Person 1 */}
        <div className="flex flex-col items-center gap-1 cursor-pointer pt-1" onClick={(e) => handleCardClick(e, person1.id)}>
          <Avatar className="h-14 w-14 border-2 border-white shadow-lg">
            <AvatarImage src={person1.avatarUrl} alt={person1.name} />
            <AvatarFallback className="text-lg bg-gray-100">
              {getInitials(person1.name)}
            </AvatarFallback>
          </Avatar>
          <div className="text-center mt-2">
            <p className="font-bold text-sm text-foreground truncate w-28">{person1.name}</p>
            <p className="text-xs text-muted-foreground">{birthYear1}</p>
          </div>
        </div>

        <Heart className="text-pink-400 shrink-0 h-5 w-5 animate-pulse" />

        {/* Person 2 (Spouse) */}
        <div className="flex flex-col items-center gap-1 cursor-pointer pt-1" onClick={(e) => handleCardClick(e, person2.id)}>
          <Avatar className="h-14 w-14 border-2 border-white shadow-lg">
            <AvatarImage src={person2.avatarUrl} alt={person2.name} />
            <AvatarFallback className="text-lg bg-gray-100">
              {getInitials(person2.name)}
            </AvatarFallback>
          </Avatar>
           <div className="text-center mt-2">
            <p className="font-bold text-sm text-foreground truncate w-28">{person2.name}</p>
            <p className="text-xs text-muted-foreground">{birthYear2}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
