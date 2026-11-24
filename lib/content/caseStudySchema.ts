import { z } from 'zod';

/**
 * Admin-authored case study (stored on the project document as `caseStudy`).
 * Only `status: 'published'` is ever returned publicly (lib/server/publicDto.ts).
 * Length limits keep pages readable and payloads bounded.
 */
const text = (max: number) => z.string().trim().max(max).optional();
const list = z.array(z.string().trim().min(1).max(500)).max(10).optional();

export const CaseStudyInputSchema = z
  .object({
    status: z.enum(['draft', 'published']),
    problem: text(3000),
    role: text(200),
    timeframe: text(100),
    team: text(200),
    approach: text(3000),
    decisions: list,
    results: list,
    limitations: text(3000),
  })
  .strict();

export type CaseStudyInput = z.infer<typeof CaseStudyInputSchema>;
