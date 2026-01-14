
"use client";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useFamilyTreeStore } from "@/hooks/use-family-tree-store";

export function RelationshipDialog() {
  const { pendingRelationship, confirmRelationship, cancelRelationship, familyTree } = useFamilyTreeStore();

  if (!pendingRelationship) {
    return null;
  }

  const person1 = familyTree.people.find(p => p.id === pendingRelationship.p1);
  const person2 = familyTree.people.find(p => p.id === pendingRelationship.p2);

  return (
    <AlertDialog open={!!pendingRelationship} onOpenChange={(open) => !open && cancelRelationship()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Define Relationship</AlertDialogTitle>
          <AlertDialogDescription>
            What is the relationship between {person1?.name} and {person2?.name}?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button variant="outline" onClick={() => confirmRelationship("parent")}>
            Parent
          </Button>
           <Button variant="outline" onClick={() => confirmRelationship("child")}>
            Child
          </Button>
          <Button onClick={() => confirmRelationship("spouse")}>Spouse</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
