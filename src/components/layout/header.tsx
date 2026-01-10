"use client";

import { Button } from "@/components/ui/button";
import { useFamilyTreeStore } from "@/hooks/use-family-tree-store";
import { PlusCircle, Bot } from "lucide-react";

export function Header() {
  const { openAddMember } = useFamilyTreeStore((state) => ({
    openAddMember: state.openAddMember,
  }));
  
  const openGenerateDialog = () => {
    // This will be handled by a global state or a direct trigger on the dialog component
    document.dispatchEvent(new CustomEvent('open-generate-dialog'));
  }

  return (
    <header className="flex items-center justify-between p-4 border-b bg-card">
      <div className="flex items-center gap-2">
         <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-foreground">
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="hsl(var(--primary))"/>
            <path d="M9 21.5C9 19.57 10.57 18 12.5 18C14.43 18 16 19.57 16 21.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12.5 18C12.5 15.17 15.17 12.5 18 12.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12.5 18C12.5 15.17 9.83 12.5 7 12.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        <h1 className="text-xl font-bold font-headline">FamilyEcho</h1>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={openGenerateDialog}>
          <Bot />
          Generate with AI
        </Button>
        <Button onClick={() => openAddMember()}>
          <PlusCircle />
          Add Member
        </Button>
      </div>
    </header>
  );
}
