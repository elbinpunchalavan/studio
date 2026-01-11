"use client";

import type { Person } from "@/lib/types";
import { FamilyNodeCard } from "./family-node-card";

interface FamilyNodeSpouseCardProps {
  person: Person;
  spouses: Person[];
}

export function FamilyNodeSpouseCard({ person, spouses }: FamilyNodeSpouseCardProps) {
  // Assuming the main person is male and the first spouse is female for visual purposes.
  // This can be made dynamic if gender information is available.
  const mainPersonGender = 'male'; 
  const spouseGender = 'female';

  return (
    <div className="flex items-center gap-6">
      <FamilyNodeCard person={person} gender={mainPersonGender} />
      {spouses.map((spouse) => (
        <FamilyNodeCard key={spouse.id} person={spouse} gender={spouseGender} />
      ))}
    </div>
  );
}
