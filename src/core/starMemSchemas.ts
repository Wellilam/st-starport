// Only needed when running a memory review or importing WikiCore.
import { z } from 'zod';
import { scheduleClosures } from './starMemSchedule';

const changeSchema = z.object({
  key: z.string().trim().min(1), after: z.string().trim().default(''), reason: z.string().trim().min(1),
  duplicateOf: z.string().trim().min(1).optional(),
  evidence: z.number().int().nonnegative(), quote: z.string().trim().min(1),
});

export const replySchema = z.object({
  changes: z.array(changeSchema).default([]),
  search: z.array(z.string().trim().min(1)).default([]),
  floors: z.array(z.number().int().nonnegative()).default([]),
});

// 只在按原文修复时接受结构化操作，普通维护会话仍只写文字。
export const repairReplySchema = replySchema.extend({
  changes: z.array(changeSchema.extend({
    action: z.enum([...scheduleClosures,'改期','改为']).optional(),
    date: z.string().trim().min(1).optional(),
    status: z.enum(['active','resolved','done','cancelled','failed','dormant','expired']).optional(),
    certainty: z.enum(['确知','推测','误解']).optional(),
    source: z.string().trim().min(1).optional(),
    detach: z.array(z.enum(['event','memory'])).optional(),
    withdraw: z.boolean().optional(),
  })).default([]),
});
export type RepairProposal = z.infer<typeof repairReplySchema>['changes'][number];

export const callsSchema=z.array(z.object({
  id:z.string().min(1),type:z.literal('function'),function:z.object({
    name:z.enum(['search_history','read_floors']),arguments:z.string(),
  }),
})).min(1);
export type ReviewCalls = z.infer<typeof callsSchema>;

export const wikiHeader=z.object({
  schema:z.literal('st-wikicore-export-v1'),mode:z.enum(['full','wiki-only']),
  vaultId:z.string(),compiledThrough:z.number().int().nonnegative(),
  rawCount:z.number().int().nonnegative(),wikiCount:z.number().int().positive(),
});

export const loops=z.object({items:z.array(z.object({
  id:z.string().min(1),text:z.string().min(1),progressNote:z.string().optional(),pinned:z.boolean().optional(),
  kind:z.enum(['promise','foreshadow']),status:z.enum(['open','progressed','resolved','expired','dormant']),
  scope:z.enum(['immediate','arc','long_term']),
}))});
