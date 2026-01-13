"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useFamilyTreeStore } from "@/hooks/use-family-tree-store";
import type { Person, FamilyTreeData } from "@/lib/types";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Pencil, Trash2, User, Bot, Loader, PlusCircle, Heart } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { suggestFamilyMemberInformation } from "@/ai/flows/suggest-family-member-information";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";

const formSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  gender: z.enum(["male", "female"]).optional(),
  birthDate: z.string().optional(),
  deathDate: z.string().optional(),
  notes: z.string().optional(),
});

function DetailsView({ person }: { person: Person }) {
  const { openEditMember, deletePerson, openAddMember } = useFamilyTreeStore();

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-semibold text-lg">{person.name}</h3>
        <p className="text-sm text-muted-foreground">
          {person.birthDate} - {person.deathDate || "Present"}
        </p>
      </div>
      {person.notes && (
        <div>
          <h4 className="font-medium">Notes</h4>
          <p className="text-muted-foreground whitespace-pre-wrap">
            {person.notes}
          </p>
        </div>
      )}
      <div className="pt-4 space-y-2">
        <h4 className="font-medium">Actions</h4>
        <div className="flex flex-wrap gap-2">
           <Button variant="outline" onClick={() => openAddMember(person.id, false)}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add Child
          </Button>
           <Button variant="outline" onClick={() => openAddMember(person.id, true)}>
            <Heart className="mr-2 h-4 w-4" /> Add Spouse
          </Button>
          <Button variant="outline" onClick={() => openEditMember(person.id)}>
            <Pencil className="mr-2 h-4 w-4" /> Edit
          </Button>
          <Button variant="destructive" onClick={() => deletePerson(person.id)}>
            <Trash2 className="mr-2 h-4 w-4" /> Delete
          </Button>
        </div>
      </div>
    </div>
  );
}

function MemberForm() {
  const { sheetMode, selectedMemberId, familyTree, addPerson, updatePerson, setSheetOpen, addingSpouse } = useFamilyTreeStore();
  const person = familyTree.people.find(p => p.id === selectedMemberId);
  const { toast } = useToast();
  
  const isEdit = sheetMode === "edit" && person;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: isEdit
      ? {
          name: person.name,
          gender: person.gender,
          birthDate: person.birthDate,
          deathDate: person.deathDate,
          notes: person.notes,
        }
      : { name: "", birthDate: "", deathDate: "", notes: "" },
  });

  useEffect(() => {
    if (isEdit) {
      form.reset({
        name: person.name,
        gender: person.gender,
        birthDate: person.birthDate,
        deathDate: person.deathDate,
        notes: person.notes,
      });
    } else {
      form.reset({ name: "", birthDate: "", deathDate: "", notes: "" });
    }
  }, [person, isEdit, form]);

  const [isSuggesting, setIsSuggesting] = useState(false);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (isEdit) {
      updatePerson({ ...person, ...values });
    } else {
      addPerson(values, selectedMemberId ?? undefined, addingSpouse);
    }
  };
  
  const handleSuggestion = async () => {
    setIsSuggesting(true);
    try {
      const nameHint = form.getValues("name");
      const suggestions = await suggestFamilyMemberInformation({ nameHint });
      if (suggestions.suggestedName) form.setValue("name", suggestions.suggestedName);
      if (suggestions.suggestedBirthDate) form.setValue("birthDate", suggestions.suggestedBirthDate);
      if (suggestions.suggestedDeathDate) form.setValue("deathDate", suggestions.suggestedDeathDate);
      toast({ title: "Suggestions applied", description: "AI has filled in some details for you." });
    } catch (e) {
      toast({ variant: 'destructive', title: "Suggestion failed", description: "Could not get AI suggestions." });
    } finally {
      setIsSuggesting(false);
    }
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="gender"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel>Gender</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex space-x-4"
                >
                  <FormItem className="flex items-center space-x-2 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="male" />
                    </FormControl>
                    <FormLabel className="font-normal">Male</FormLabel>
                  </FormItem>
                  <FormItem className="flex items-center space-x-2 space-y-0">
                    <FormControl>
                      <RadioGroupItem value="female" />
                    </FormControl>
                    <FormLabel className="font-normal">Female</FormLabel>
                  </FormItem>
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex gap-4">
          <FormField
            control={form.control}
            name="birthDate"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Birth Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="deathDate"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormLabel>Date of Death</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Textarea placeholder="Any relevant information..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <SheetFooter className="pt-4">
           <Button type="button" variant="outline" onClick={handleSuggestion} disabled={isSuggesting}>
            {isSuggesting ? <Loader className="mr-2 h-4 w-4 animate-spin"/> : <Bot className="mr-2 h-4 w-4" />}
            Suggest
          </Button>
          <div className="flex-grow"/>
          <Button type="button" variant="ghost" onClick={() => setSheetOpen(false)}>
            Cancel
          </Button>
          <Button type="submit">Save</Button>
        </SheetFooter>
      </form>
    </FormProvider>
  );
}

export function MemberEditorSheet() {
  const { sheetOpen, setSheetOpen, sheetMode, selectedMemberId, familyTree, addingSpouse } = useFamilyTreeStore();
  const person = familyTree.people.find((p) => p.id === selectedMemberId);

  const title =
    sheetMode === "add"
      ? addingSpouse ? "Add Spouse" : "Add New Member"
      : sheetMode === "edit"
      ? "Edit Family Member"
      : person?.name || "Member Details";

  const description =
    sheetMode === "add"
      ? addingSpouse ? `Enter the details for the spouse of ${familyTree.people.find(p => p.id === selectedMemberId)?.name}.` : "Enter the details of the new family member."
      : sheetMode === "edit"
      ? "Update the information for this family member."
      : `Details for ${person?.name}.`;

  return (
    <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
      <SheetContent className="w-[400px] sm:w-[540px]">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </SheetHeader>
        <Separator className="my-4" />
        <div className="py-4">
          {sheetMode === "view" && person ? (
            <DetailsView person={person} />
          ) : (
            <MemberForm />
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
