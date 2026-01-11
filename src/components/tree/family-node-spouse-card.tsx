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
    <div className="flex items-center gap-2 bg-card p-2 rounded-xl shadow-sm border">
      <FamilyNodeCard person={person} gender={mainPersonGender} />
      {spouses.length > 0 && (
        <>
          <Heart className="text-pink-400 shrink-0" />
          {spouses.map((spouse) => (
            <FamilyNodeCard key={spouse.id} person={spouse} gender={spouseGender} />
          ))}
        </>
      )}
    </div>
  );
}
