"use client";

import React, { useEffect, useState } from "react";
import { Header } from "@/components/layout/header";
import { FamilyTreeView } from "@/components/tree/family-tree-view";
import { MemberEditorSheet } from "@/components/sidebar/member-editor-sheet";
import { GenerateTreeDialog } from "@/components/ai/generate-tree-dialog";
import { RelationshipDialog } from "@/components/tree/relationship-dialog";

export default function TreePage() {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return null; // Or a loading spinner
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      <Header />
      <main className="flex-1 overflow-hidden p-4 md:p-8">
        <FamilyTreeView />
      </main>
      <MemberEditorSheet />
      <GenerateTreeDialog />
      <RelationshipDialog />
    </div>
  );
}
