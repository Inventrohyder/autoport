import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "zod";

const insights = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/insights" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishDate: z.coerce.date(),
    category: z.string(),
    service: z.string().optional(),
  }),
});

export const collections = { insights };
