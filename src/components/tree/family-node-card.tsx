"use client";

import { Button } from "@/components/ui/button";
import { useFamilyTreeStore } from "@/hooks/use-family-tree-store";
import type { Person } from "@/lib/types";
import { Plus, Repeat } from "lucide-react";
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
      : "bg-red-400";
  
  const plusButtonColorClass =
    gender === "male"
      ? "bg-blue-100 hover:bg-blue-200 text-blue-800"
      : "bg-red-100 hover:bg-red-200 text-red-800";

  return (
    <div
      className={cn(
        "w-36 rounded-lg bg-card shadow-lg relative flex flex-col items-center pt-6 pb-3 cursor-pointer group transition-all hover:shadow-xl hover:-translate-y-0.5 overflow-hidden"
      )}
      onClick={handleCardClick}
    >
      <div className={cn("absolute top-0 left-0 right-0 h-1.5", bannerColorClass)}></div>
      <div className="absolute top-1 right-1">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full opacity-50 group-hover:opacity-100">
                <Repeat className="h-3 w-3 text-green-600"/>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Details available</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      <Avatar className="h-20 w-20 border-2 border-white shadow-sm">
        <AvatarImage src={person.avatarUrl} alt={person.name} />
        <AvatarFallback className="text-2xl">
          {getInitials(person.name)}
        </AvatarFallback>
      </Avatar>

      <div className="text-center mt-3">
        <p className="font-bold text-sm text-foreground truncate w-32">{person.name}</p>
        <p className="text-xs text-muted-foreground">{birthYear}</p>
      </div>

      <div className="absolute -bottom-4">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  "rounded-full h-8 w-8 shadow-md border border-slate-200",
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
