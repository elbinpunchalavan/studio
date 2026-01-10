'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting family member information using AI.
 *
 * It includes:
 * - suggestFamilyMemberInformation: An async function that takes partial family member information and returns suggestions.
 * - SuggestFamilyMemberInformationInput: The input type for the suggestFamilyMemberInformation function.
 * - SuggestFamilyMemberInformationOutput: The output type for the suggestFamilyMemberInformation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestFamilyMemberInformationInputSchema = z.object({
  nameHint: z.string().optional().describe('A partial name to base suggestions on.'),
  familyHistory: z.string().optional().describe('Brief description of family history and origins.'),
});
export type SuggestFamilyMemberInformationInput = z.infer<
  typeof SuggestFamilyMemberInformationInputSchema
>;

const SuggestFamilyMemberInformationOutputSchema = z.object({
  suggestedName: z.string().optional().describe('A suggested full name for the family member.'),
  suggestedBirthDate: z.string().optional().describe('A suggested birth date (YYYY-MM-DD) based on family history.'),
  suggestedDeathDate: z.string().optional().describe('A suggested death date (YYYY-MM-DD) based on family history.'),
  suggestedLocations: z.array(z.string()).optional().describe('Suggested locations based on family history.'),
});

export type SuggestFamilyMemberInformationOutput = z.infer<
  typeof SuggestFamilyMemberInformationOutputSchema
>;

export async function suggestFamilyMemberInformation(
  input: SuggestFamilyMemberInformationInput
): Promise<SuggestFamilyMemberInformationOutput> {
  return suggestFamilyMemberInformationFlow(input);
}

const suggestFamilyMemberInformationPrompt = ai.definePrompt({
  name: 'suggestFamilyMemberInformationPrompt',
  input: {schema: SuggestFamilyMemberInformationInputSchema},
  output: {schema: SuggestFamilyMemberInformationOutputSchema},
  prompt: `You are an AI assistant designed to help users build their family tree by suggesting information for new family members.

  Based on the provided name hint and family history, suggest a full name, birth date, death date, and possible locations for the new family member.

  Name Hint: {{{nameHint}}}
  Family History: {{{familyHistory}}}

  Ensure the suggested birth and death dates are formatted as YYYY-MM-DD.
  Suggest locations based on the family history if provided. If the family history is about immigration to the United States, you should suggest common locations in the US for immigrants to settle in.
  Do not suggest dates or locations that are not related to family history.
  If a name hint isn't provided, return common names based on the family history, or common names in general if no history is given.
  Consider common naming conventions for the suggested name.
  Return empty values if you do not have any suggestions.
  `,
});

const suggestFamilyMemberInformationFlow = ai.defineFlow(
  {
    name: 'suggestFamilyMemberInformationFlow',
    inputSchema: SuggestFamilyMemberInformationInputSchema,
    outputSchema: SuggestFamilyMemberInformationOutputSchema,
  },
  async input => {
    const {output} = await suggestFamilyMemberInformationPrompt(input);
    return output!;
  }
);
