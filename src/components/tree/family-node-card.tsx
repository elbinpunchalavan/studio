"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useFamilyTreeStore } from "@/hooks/use-family-tree-store";
import type { Person } from "@/lib/types";
import { Users, GripVertical, Eye } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface FamilyNodeCardProps {
  person: Person;
  spouses: Person[];
}

export function FamilyNodeCard({ person, spouses }: FamilyNodeCardProps) {
  const { viewMember, openAddMember } = useFamilyTreeStore((state) => ({
    viewMember: state.viewMember,
    openAddMember: state.openAddMember,
  }));

  const handleCardClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    viewMember(person.id);
  };

  const handleAddChildClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    openAddMember(person.id);
  };
  
  const getInitials = (name: string) => {
    if (!name) return '';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  }

  return (
    <div className="flex items-center w-full gap-4">
      <GripVertical className="text-muted-foreground h-5 w-5" aria-hidden="true"/>
      <Card className="flex-grow shadow-md w-full">
        <CardContent className="p-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Avatar>
              <AvatarImage src={person.avatarUrl} alt={person.name} />
              <AvatarFallback>{getInitials(person.name)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-base">{person.name}</p>
              <p className="text-sm text-muted-foreground">
                {person.birthDate} {person.birthDate && person.deathDate && ' - '} {person.deathDate}
              </p>
            </div>
            {spouses.map((spouse) => (
              <div key={spouse.id} className="flex items-center gap-2 pl-4">
                 <Avatar>
                  <AvatarImage src={spouse.avatarUrl} alt={spouse.name} />
                  <AvatarFallback>{getInitials(spouse.name)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-base">{spouse.name}</p>
                   <p className="text-sm text-muted-foreground">
                    {spouse.birthDate} {spouse.birthDate && spouse.deathDate && ' - '} {spouse.deathDate}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <TooltipProvider>
            <div className="flex items-center gap-1">
              <Tooltip>
                <TooltipTrigger asChild>
                   <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleCardClick}
                      className="rounded-full"
                    >
                      <Eye className="h-5 w-5" />
                      <span className="sr-only">View Details</span>
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>View Details</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleAddChildClick}
                    className="rounded-full"
                  >
                    <Users className="h-5 w-5 text-accent" />
                    <span className="sr-only">Add child</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Add Child</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </TooltipProvider>
        </CardContent>
      </Card>
    </div>
  );
}
