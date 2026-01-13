"use client";

import React, { useEffect, useState } from "react";
import { Header } from "@/components/layout/header";
import { FamilyTreeView } from "@/components/tree/family-tree-view";
import { MemberEditorSheet } from "@/components/sidebar/member-editor-sheet";
import { GenerateTreeDialog } from "@/components/ai/generate-tree-dialog";
import { useFamilyTreeStore } from "@/hooks/use-family-tree-store";
import { sampleFamilyTree } from "@/lib/sample-data";

export default function TreePage() {
  const { isStoreInitialized, initializeStore } = useFamilyTreeStore(
    (state) => ({
      isStoreInitialized: state.isStoreInitialized,
      initializeStore: state.initializeStore,
    })
  );

  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    // Load sample data on initial mount
    if (isClient && !isStoreInitialized) {
      initializeStore(sampleFamilyTree);
    }
  }, [isClient, isStoreInitialized, initializeStore]);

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
    </div>
  );
}
