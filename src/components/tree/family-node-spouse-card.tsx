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
    <div className="flex bg-card shadow-md rounded-lg overflow-hidden">
      <div className="flex-1">
        <FamilyNodeCard person={person} gender={mainPersonGender} isSpouseNode={false} />
      </div>
      {spouses.map((spouse) => (
        <div key={spouse.id} className="flex-1 border-l">
          <FamilyNodeCard person={spouse} gender={spouseGender} isSpouseNode={true} />
        </div>
      ))}
    </div>
  );
}
