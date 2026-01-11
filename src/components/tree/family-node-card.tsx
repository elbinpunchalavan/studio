"use client";

import { Button } from "@/components/ui/button";
import { useFamilyTreeStore } from "@/hooks/use-family-tree-store";
import type { Person } from "@/lib/types";
import { Plus } from "lucide-react";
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
}

export function FamilyNodeCard({
  person,
  gender = "male",
}: FamilyNodeCardProps) {
  const { viewMember, openAddMember } = useFamilyTreeStore((state) => ({
    viewMember: state.viewMember,
    openAddMember: state.openAddMember,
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
    gender === "male"
      ? "bg-blue-400"
      : "bg-pink-400";
  
  const plusButtonColorClass =
    gender === "male"
      ? "bg-blue-100 hover:bg-blue-200 text-blue-800"
      : "bg-pink-100 hover:bg-pink-200 text-pink-800";

  return (
    <div
      className={cn(
        "w-36 rounded-xl bg-card shadow-md relative flex flex-col items-center pt-6 pb-3 cursor-pointer group transition-shadow duration-300 hover:shadow-xl overflow-hidden border border-transparent"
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

      <div className="text-center mt-2">
        <p className="font-bold text-sm text-foreground truncate w-32">{person.name}</p>
        <p className="text-xs text-muted-foreground">{birthYear}</p>
      </div>

      <div className="absolute bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  "rounded-full h-8 w-8 shadow-lg border border-slate-200 -translate-y-1/2",
                  plusButtonColorClass
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  openAddMember(person.id);
                }}
              >
                <Plus className="h-4 w-4" />
                <span className="sr-only">Add Relative</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Add Relative</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  );
}
