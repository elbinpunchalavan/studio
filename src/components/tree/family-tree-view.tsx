"use client";

import { useFamilyTreeStore } from "@/hooks/use-family-tree-store";
import { buildHierarchy } from "@/lib/family-tree-processor";
import type { TreeNode } from "@/lib/types";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FamilyNodeCard } from "./family-node-card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { GripVertical } from "lucide-react";

function Node({ node }: { node: TreeNode }) {
  const hasChildren = node.children && node.children.length > 0;

  return (
    <AccordionItem value={node.id} className="border-b-0">
      <div className="flex items-center w-full gap-4">
        <AccordionTrigger
            className="hover:no-underline py-2 rounded-lg hover:bg-primary/20 [&[data-state=open]]:bg-primary/20 flex-grow"
            showChevron={hasChildren}
          >
            <div className="flex items-center gap-2 w-full">
              <GripVertical className="text-muted-foreground h-5 w-5" aria-hidden="true"/>
              <FamilyNodeCard person={node} spouses={node.spouses} />
            </div>
        </AccordionTrigger>
      </div>

      {hasChildren && (
        <AccordionContent className="pl-6 border-l-2 border-primary/50 ml-6">
          <div className="pt-2">
            <Accordion type="multiple" className="w-full flex flex-col gap-2">
              {node.children.map((child) => (
                <Node key={child.id} node={child} />
              ))}
            </Accordion>
          </div>
        </AccordionContent>
      )}
    </AccordionItem>
  );
}

export function FamilyTreeView() {
  const familyTree = useFamilyTreeStore((state) => state.familyTree);
  const roots = buildHierarchy(familyTree);

  if (roots.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        <p>Your family tree is empty. Add a member to get started.</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <Accordion type="multiple" className="w-full flex flex-col gap-2">
        {roots.map((root) => (
          <Node key={root.id} node={root} />
        ))}
      </Accordion>
    </ScrollArea>
  );
}
