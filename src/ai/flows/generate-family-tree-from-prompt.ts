'use server';
/**
 * @fileOverview Generates a family tree structure from a text prompt using Genkit.
 *
 * - generateFamilyTreeFromPrompt - A function that takes a text description of a family and returns a JSON representation of the family tree.
 * - GenerateFamilyTreeFromPromptInput - The input type for the generateFamilyTreeFromPrompt function.
 * - GenerateFamilyTreeFromPromptOutput - The return type for the generateFamilyTreeFromPrompt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateFamilyTreeFromPromptInputSchema = z.object({
  familyDescription: z
    .string()
    .describe('A text description of the family structure, including names, relationships, and other relevant details.'),
});
export type GenerateFamilyTreeFromPromptInput = z.infer<typeof GenerateFamilyTreeFromPromptInputSchema>;

const GenerateFamilyTreeFromPromptOutputSchema = z.object({
  familyTreeJson: z
    .string()
    .describe('A JSON representation of the family tree, with nodes representing individuals and links representing relationships.'),
});
export type GenerateFamilyTreeFromPromptOutput = z.infer<typeof GenerateFamilyTreeFromPromptOutputSchema>;

export async function generateFamilyTreeFromPrompt(input: GenerateFamilyTreeFromPromptInput): Promise<GenerateFamilyTreeFromPromptOutput> {
  return generateFamilyTreeFromPromptFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFamilyTreeFromPromptPrompt',
  input: {schema: GenerateFamilyTreeFromPromptInputSchema},
  output: {schema: GenerateFamilyTreeFromPromptOutputSchema},
  prompt: `You are an AI expert in family tree generation. You take a textual description of a family and output a JSON object representing the family tree.

The JSON should contain nodes representing family members and edges representing relationships.

Description: {{{familyDescription}}}

Ensure that the JSON is valid and can be parsed without errors.`,
});

const generateFamilyTreeFromPromptFlow = ai.defineFlow(
  {
    name: 'generateFamilyTreeFromPromptFlow',
    inputSchema: GenerateFamilyTreeFromPromptInputSchema,
    outputSchema: GenerateFamilyTreeFromPromptOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
