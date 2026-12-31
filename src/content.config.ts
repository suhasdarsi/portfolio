import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { NOTES_DIRECTORY, noteId, noteStages, withNoteDefaults } from './notes/publishing.mjs';
import { site } from './site/site';

const dateSchema = z.coerce.date().refine((date) => !Number.isNaN(date.valueOf()), {
  message: 'Invalid date',
});

// Notes: every Markdown file in the vault. The file name is the title and the address comes from it, so a
// note needs no title, author or date typed in (see withNoteDefaults).
const noteFiles = glob({ pattern: ["**/*.md", "!**/_*/**"], base: `./${NOTES_DIRECTORY}`, generateId: ({ entry, data }) => noteId(entry, data) });
const blog = defineCollection({
  loader: {
    ...noteFiles,
    load: (context) => noteFiles.load({
      ...context,
      parseData: (entry) => context.parseData({ ...entry, data: withNoteDefaults(entry.filePath ?? entry.id, entry.data) }),
    }),
  },
  schema: z.object({
    title: z.string(),
    // Pins the note's address when the file is renamed. Without it the address comes from the file name.
    slug: z.string().optional(),
    description: z.string().default(''),
    // The description in a few words, for the notes list and linked notes. Without it, they show the description.
    line: z.string().trim().optional(),
    pubDate: dateSchema,
    updatedDate: dateSchema.optional(),
    revisions: z.array(z.object({ date: dateSchema, summary: z.string().trim().min(1) })).default([]),
    author: z.string().default(site.name),
    draft: z.boolean().default(false),
    dueDate: dateSchema.optional(),
    topics: z.array(z.enum(['AI Security', 'Building with AI'])).default([]),
    // How finished the note is: a rough idea, a working draft of the idea, or settled. Shown beside the dates.
    stage: z.enum(noteStages).optional(),
    // A name of a few words for the graph of notes, where the full title won't fit. Without it, the title is used.
    short: z.string().trim().optional(),
    // The thread of notes this one belongs to. The graph colours each series and names it in its key.
    series: z.string().trim().optional().transform((value) => value || undefined),
  }),
});

export const collections = { blog };
