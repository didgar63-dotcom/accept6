import { z } from 'zod'

export const ProgramSchema = z.object({
  name: z.string().min(2),
  level: z.string().min(1),
  language: z.string().min(1),
  country: z.string().min(2),
  tuition_estimate: z.string().optional().nullable(),
  application_deadline: z.string().optional().nullable(),
  apply_url: z.string().url().optional().nullable(),
  conditional_flag: z.coerce.boolean().optional().default(false),
  conditional_details: z.string().optional().nullable(),
  min_language_requirements: z.any().optional().nullable(),
  min_gpa: z.string().optional().nullable(),
  evidence_url: z.string().url().optional().nullable(),
  confidence_score: z.coerce.number().min(0).max(1).optional().default(0.7)
})
export type ProgramInput = z.infer<typeof ProgramSchema>
