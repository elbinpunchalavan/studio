"use client";

import { useFamilyTreeStore } from "@/hooks/use-family-tree-store";
import type { Person } from "@/lib/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface FamilyNodeCardProps {
  person: Person;
}

export function FamilyNodeCard({
  person,
}: FamilyNodeCardProps) {
  const { viewMember } = useFamilyTreeStore((state) => ({
    viewMember: state.viewMember,
  }));

  const handleCardClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    viewMember(person.id);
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

  return (
    <div
      className={cn(
        "w-36 h-40 rounded-xl bg-card shadow-md relative flex flex-col items-center justify-center pt-6 pb-3 cursor-pointer group transition-shadow duration-300 hover:shadow-xl overflow-hidden border border-transparent"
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

      <div className="text-center mt-2 flex-grow flex flex-col justify-center">
        <p className="font-bold text-sm text-foreground truncate w-32">{person.name}</p>
        <p className="text-xs text-muted-foreground">{birthYear}</p>
      </div>
    </div>
  );
}
