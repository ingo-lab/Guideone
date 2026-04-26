/**
 * Local SQLite schema (Drizzle ORM).
 *
 * Tables:
 * - bookmark        : user's saved cards (composite PK by userId+cardId)
 * - view_history    : append-only log of card detail views (drives Home "최근 본")
 * - search_history  : append-only log of searches + result clicks
 * - pending_sync    : write queue for actions that should be sync'd to backend
 *
 * Post-exam: this schema maps almost 1:1 to the Postgres tables in
 * docs/ARCHITECTURE.md §3.1 (bookmark, search_history, plus the new
 * pending_sync queue described in §7).
 */
import { primaryKey, sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const bookmark = sqliteTable(
  'bookmark',
  {
    cardId: text('card_id').notNull(),
    userId: text('user_id').notNull().default('demo'),
    note: text('note'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.cardId] }),
  }),
);

export const viewHistory = sqliteTable('view_history', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  cardId: text('card_id').notNull(),
  userId: text('user_id').notNull().default('demo'),
  viewedAt: integer('viewed_at', { mode: 'timestamp_ms' })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const searchHistory = sqliteTable('search_history', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  query: text('query').notNull(),
  lang: text('lang').notNull(),
  resultsCount: integer('results_count').notNull(),
  clickedCardId: text('clicked_card_id'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const pendingSync = sqliteTable('pending_sync', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  action: text('action').notNull(), // e.g. 'bookmark.add' | 'bookmark.remove' | 'note.upsert'
  payload: text('payload').notNull(), // JSON string
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .$defaultFn(() => new Date()),
});

export type BookmarkRow = typeof bookmark.$inferSelect;
export type BookmarkInsert = typeof bookmark.$inferInsert;
export type ViewHistoryRow = typeof viewHistory.$inferSelect;
export type SearchHistoryRow = typeof searchHistory.$inferSelect;
export type PendingSyncRow = typeof pendingSync.$inferSelect;
