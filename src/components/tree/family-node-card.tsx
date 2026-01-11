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

interface FamilyNodeCardProps {
  person: Person;
  gender?: "male" | "female";
}

export function FamilyNodeCard({ person, gender = "male" }: FamilyNodeCardProps) {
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
  const bgColorClass = gender === 'male' ? 'bg-blue-50' : 'bg-pink-50';

  return (
    <Card
      className={`w-40 h-24 shadow-md rounded-lg relative overflow-hidden border-t-4 ${borderColorClass} ${bgColorClass}`}
      onClick={handleCardClick}
    >
      <CardContent className="p-2 text-center flex flex-col items-center justify-center h-full">
        <Avatar className="h-8 w-8 mb-1">
          <AvatarImage src={person.avatarUrl} alt={person.name} />
          <AvatarFallback>{getInitials(person.name)}</AvatarFallback>
        </Avatar>
        <p className="font-semibold text-sm leading-tight truncate w-full">
          {person.name}
        </p>
        <p className="text-xs text-muted-foreground truncate w-full">
          {person.birthDate}
          {person.birthDate && person.deathDate && " - "}
          {person.deathDate}
        </p>
      </CardContent>
      <TooltipProvider>
        <div className="absolute top-1 right-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  viewMember(person.id);
                }}
                className="rounded-full h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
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
    </Card>
  );
}