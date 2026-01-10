"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useFamilyTreeStore } from "@/hooks/use-family-tree-store";
import { generateFamilyTreeFromPrompt } from "@/ai/flows/generate-family-tree-from-prompt";
import React, { useState, useEffect } from "react";
import { Loader, Wand2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function GenerateTreeDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { setTreeFromJson } = useFamilyTreeStore();
  const { toast } = useToast();

  useEffect(() => {
    const onOpen = () => setIsOpen(true);
    document.addEventListener('open-generate-dialog', onOpen);
    return () => document.removeEventListener('open-generate-dialog', onOpen);
  }, []);

  const handleGenerate = async () => {
    if (!description) {
      toast({ variant: 'destructive', title: "Description missing", description: "Please describe the family structure." });
      return;
    }
    setIsLoading(true);
    try {
      const result = await generateFamilyTreeFromPrompt({ familyDescription: description });
      // The result is a JSON representation of the family tree
      const parsed = JSON.parse(result.familyTreeJson);
      // The AI returns "nodes" and "edges", we map them to "people" and "relationships"
      const formattedForStore = {
        people: parsed.nodes,
        relationships: parsed.edges.map((edge: any) => ({
          p1: edge.source,
          p2: edge.target,
          type: edge.label,
        })),
      };
      setTreeFromJson(JSON.stringify(formattedForStore));
      toast({ title: "Family tree generated!", description: "Your family tree has been created based on your description." });
      setIsOpen(false);
      setDescription("");
    } catch (error) {
      console.error("Failed to generate family tree:", error);
      toast({ variant: 'destructive', title: "Generation Failed", description: "Could not generate tree. The AI may have returned an invalid format." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Generate Tree with AI</DialogTitle>
          <DialogDescription>
            Describe your family structure, and the AI will generate a tree for you.
            Example: "John Smith is married to Jane Doe. They have two children, Peter and Sarah."
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Textarea
            placeholder="Enter family description here..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={6}
          />
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
          <Button onClick={handleGenerate} disabled={isLoading}>
            {isLoading ? <Loader className="mr-2 h-4 w-4 animate-spin"/> : <Wand2 className="mr-2 h-4 w-4" />}
            Generate
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
