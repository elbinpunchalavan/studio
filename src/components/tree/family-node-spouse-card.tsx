"use client";

import type { Person } from "@/lib/types";
import { FamilyNodeCard } from "./family-node-card";
import { Card } from "../ui/card";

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
    <Card className="shadow-md rounded-lg p-0 flex overflow-hidden">
      <div className="flex-1">
        <FamilyNodeCard person={person} gender={mainPersonGender} />
      </div>
      {spouses.map((spouse) => (
        <div key={spouse.id} className="flex-1 border-l">
          <FamilyNodeCard person={spouse} gender={spouseGender} />
        </div>
      ))}
    </Card>
  );
}