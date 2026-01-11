"use client";

import type { Person } from "@/lib/types";
import { FamilyNodeCard } from "./family-node-card";
import { Heart } from "lucide-react";

interface FamilyNodeSpouseCardProps {
  person: Person;
  spouses: Person[];
}

export function FamilyNodeSpouseCard({ person, spouses }: FamilyNodeSpouseCardProps) {
  const mainPersonGender = 'male'; 
  const spouseGender = 'female';

  return (
    <div className="flex items-center gap-4">
      <FamilyNodeCard person={person} gender={mainPersonGender} />
      <Heart className="text-pink-400" />
      {spouses.map((spouse) => (
        <FamilyNodeCard key={spouse.id} person={spouse} gender={spouseGender} />
      ))}
    </div>
  );
}
