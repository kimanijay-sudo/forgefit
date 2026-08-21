import { initTRPC } from "@trpc/server";
import { z } from "zod";

const t = initTRPC.create();

export const appRouter = t.router({
  health: t.procedure.query(() => ({ ok: true, at: Date.now() })),

  workouts: t.router({
    recent: t.procedure
      .input(z.object({ limit: z.number().min(1).max(50).default(10) }).optional())
      .query(({ input }) => ({ items: [] as unknown[], limit: input?.limit ?? 10 })),
  }),
});

export type AppRouter = typeof appRouter;
