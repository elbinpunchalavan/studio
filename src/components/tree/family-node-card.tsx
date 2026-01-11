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
        "w-40 rounded-xl bg-card shadow-md relative flex flex-col items-center pt-8 pb-4 cursor-pointer group transition-shadow duration-300 hover:shadow-xl overflow-hidden border border-gray-200/50"
      )}
      onClick={handleCardClick}
    >
      <div className={cn("absolute top-0 left-0 right-0 h-1.5", bannerColorClass)}></div>
      
      <Avatar className="h-24 w-24 border-4 border-white shadow-lg">
        <AvatarImage src={person.avatarUrl} alt={person.name} />
        <AvatarFallback className="text-3xl bg-gray-100">
          {getInitials(person.name)}
        </AvatarFallback>
      </Avatar>

      <div className="text-center mt-4">
        <p className="font-bold text-base text-foreground truncate w-36">{person.name}</p>
        <p className="text-sm text-muted-foreground">{birthYear}</p>
      </div>

      <div className="absolute bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  "rounded-full h-10 w-10 shadow-lg border border-slate-200 -translate-y-1/2",
                  plusButtonColorClass
                )}
                onClick={(e) => {
                  e.stopPropagation();
                  openAddMember(person.id);
                }}
              >
                <Plus className="h-5 w-5" />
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
