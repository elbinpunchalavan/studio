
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
            {person1?.name} is a Parent of {person2?.name}
          </Button>
           <Button variant="outline" onClick={() => {
            // We need a way to specify direction for parent relationship.
            // For now, let's add a second button. A better UI would be a dropdown.
            confirmRelationship('parent'); 
            const store = useFamilyTreeStore.getState();
            store.addRelationship({ p1: pendingRelationship.p2, p2: pendingRelationship.p1, type: 'parent'});
            store.cancelRelationship();
           }}>
            {person2?.name} is a Parent of {person1?.name}
          </Button>
          <Button onClick={() => confirmRelationship("spouse")}>They are Spouses</Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
