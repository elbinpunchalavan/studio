"use client";

import type { Person } from "@/lib/types";
import { FamilyNodeCard } from "./family-node-card";

interface FamilyNodeSpouseCardProps {
  person: Person;
  spouses: Person[];
}

export function FamilyNodeSpouseCard({ person, spouses }: FamilyNodeSpouseCardProps) {
  const mainPersonGender = 'male'; 
  const spouseGender = 'female';

  return (
    <div className="flex items-center gap-2">
      <FamilyNodeCard person={person} gender={mainPersonGender} />
      <div className="text-2xl font-light text-muted-foreground">&</div>
      {spouses.map((spouse) => (
        <FamilyNodeCard key={spouse.id} person={spouse} gender={spouseGender} />
      ))}
    </div>
  );
}
