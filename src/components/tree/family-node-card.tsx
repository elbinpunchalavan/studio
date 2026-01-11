"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useFamilyTreeStore } from "@/hooks/use-family-tree-store";
import type { Person } from "@/lib/types";
import { Eye } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";


interface FamilyNodeCardProps {
  person: Person;
  gender?: "male" | "female";
  isSpouseNode?: boolean;
}

export function FamilyNodeCard({ person, gender = "male", isSpouseNode = false }: FamilyNodeCardProps) {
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
  
  const borderColorClass = gender === 'male' ? 'border-blue-300' : 'border-pink-300';

  return (
    <div
      className={cn(
        "w-48 h-28 bg-card relative group transition-all hover:shadow-2xl hover:-translate-y-1 border-t-4",
        borderColorClass,
        {
          "rounded-xl shadow-lg": !isSpouseNode,
          "rounded-none shadow-none": isSpouseNode,
        }
      )}
      onClick={handleCardClick}
    >
      <div className="p-3 flex items-center gap-3 h-full">
        <Avatar className="h-16 w-16">
          <AvatarImage src={person.avatarUrl} alt={person.name} />
          <AvatarFallback className="text-xl">{getInitials(person.name)}</AvatarFallback>
        </Avatar>
        <div className="flex-1 text-left overflow-hidden">
            <p className="font-bold text-base leading-tight truncate text-foreground">
            {person.name}
            </p>
            <p className="text-xs text-muted-foreground truncate w-full">
            {person.birthDate}
            {person.birthDate && person.deathDate && " - "}
            {person.deathDate}
            </p>
        </div>
      </div>
      <TooltipProvider>
        <div className="absolute top-2 right-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  viewMember(person.id);
                }}
                className="rounded-full h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Eye className="h-4 w-4" />
                <span className="sr-only">View Details</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>View Details</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </TooltipProvider>
    </div>
  );
}
