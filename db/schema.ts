import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core'

export const projects = pgTable('projects', {
  id: serial().primaryKey(),
  title: text().notNull(),
  description: text().notNull().default(''),
  url: text().notNull(),
  tags: text().array().notNull().default([]),
  imageKey: text('image_key'),
  position: integer().notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export type Project = typeof projects.$inferSelect
export type NewProject = typeof projects.$inferInsert
