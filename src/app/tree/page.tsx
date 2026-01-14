
"use client";

import React from "react";
import { Header } from "@/components/layout/header";
import { FamilyTreeView } from "@/components/tree/family-tree-view";
import { MemberEditorSheet } from "@/components/sidebar/member-editor-sheet";
import { GenerateTreeDialog } from "@/components/ai/generate-tree-dialog";
import { RelationshipDialog } from "@/components/tree/relationship-dialog";
import { useFamilyTreeSync } from "@/hooks/use-family-tree-sync";
import { useUser } from "@/firebase";
import { Loader } from "lucide-react";

export default function TreePage() {
  const { user, isUserLoading } = useUser();
  const { dataLoaded } = useFamilyTreeSync(user?.uid);
  
  const isReady = dataLoaded && !isUserLoading;

  return (
    <div className="flex flex-col h-screen bg-background">
      <Header />
      <main className="flex-1 overflow-hidden p-4 md:p-8">
        {isReady ? (
          <FamilyTreeView />
        ) : (
          <div className="flex items-center justify-center h-full">
            <Loader className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}
      </main>
      <MemberEditorSheet />
      <GenerateTreeDialog />
      <RelationshipDialog />
    </div>
  );
}
