/**
 * Local SQLite schema (Drizzle ORM).
 *
 * Tables:
 * - bookmark             : user's saved cards (composite PK by userId+cardId) — legacy
 * - bookmark_v2          : F340 multi-type bookmarks (card|score|calc|insurance|guideline|note)
 * - view_history         : append-only log of card detail views (drives Home "최근 본")
 * - search_history       : append-only log of searches + result clicks
 * - pending_sync         : write queue for actions that should be sync'd to backend
 * - guideline_cache      : offline cache of the 665-entry guidelines catalog
 * - guideline_cache_meta : key/value store for cache housekeeping (lastSyncAt etc.)
 * - sr_cards             : EDU01 FSRS spaced-repetition cards (migration 0003_sr_cards.sql)
 *
 * Post-exam: this schema maps almost 1:1 to the Postgres tables in
 * docs/ARCHITECTURE.md §3.1 (bookmark, search_history, plus the new
 * pending_sync queue described in §7).
 */
import { primaryKey, sqliteTable, text, integer, real, uniqueIndex, index } from 'drizzle-orm/sqlite-core';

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

/**
 * Offline cache for the guidelines catalog.
 *
 * Each row holds one GuidelineIndexEntry serialised as JSON. Using a text
 * blob per row (rather than individual columns) keeps the schema stable when
 * GuidelineIndexEntry gains optional fields — no migration needed for additive
 * backend changes.
 *
 * cachedAt is Unix-epoch ms (integer) so arithmetic (Date.now() - cachedAt)
 * works without parsing.
 */
export const guidelineCache = sqliteTable('guideline_cache', {
  id: text('id').primaryKey(),
  data: text('data').notNull(), // JSON.stringify(GuidelineIndexEntry)
  cachedAt: integer('cached_at').notNull(), // Date.now() at insert time
});

/**
 * Housekeeping key/value store for the guideline cache.
 *
 * Known keys:
 *   'lastSyncAt' — ISO-8601 string of the last successful network sync.
 */
export const guidelineCacheMeta = sqliteTable('guideline_cache_meta', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});

/**
 * F340 — Multi-type bookmark table (migration 0002_bookmarks.sql).
 *
 * target_type: 'card' | 'score' | 'calc' | 'insurance' | 'guideline' | 'note'
 * target_id:   the content-item's own ID (e.g. 'CHA2DS2_VASC', 'STEMI-001')
 *
 * title_snapshot / category_snapshot: cached strings so the bookmarks list
 * renders without a network round-trip.
 *
 * access_count + last_accessed_at: drive the top-20 daily "외래 5분" quick list.
 */
export type BookmarkTargetType = 'card' | 'score' | 'calc' | 'insurance' | 'guideline' | 'note';

export const bookmarkV2 = sqliteTable(
  'bookmark_v2',
  {
    id: text('id').primaryKey(),
    targetType: text('target_type').notNull().$type<BookmarkTargetType>(),
    targetId: text('target_id').notNull(),
    titleSnapshot: text('title_snapshot'),
    categorySnapshot: text('category_snapshot'),
    createdAt: integer('created_at').notNull(),
    lastAccessedAt: integer('last_accessed_at').notNull(),
    accessCount: integer('access_count').notNull().default(0),
  },
  (t) => ({
    typeIdx: index('bookmark_v2_target_type_idx').on(t.targetType),
    lastAccessedIdx: index('bookmark_v2_last_accessed_idx').on(t.lastAccessedAt),
    typeIdUnique: uniqueIndex('bookmark_v2_type_id_unique').on(t.targetType, t.targetId),
  }),
);

export type BookmarkV2Row = typeof bookmarkV2.$inferSelect;
export type BookmarkV2Insert = typeof bookmarkV2.$inferInsert;

export type BookmarkRow = typeof bookmark.$inferSelect;
export type BookmarkInsert = typeof bookmark.$inferInsert;
export type ViewHistoryRow = typeof viewHistory.$inferSelect;
export type SearchHistoryRow = typeof searchHistory.$inferSelect;
export type PendingSyncRow = typeof pendingSync.$inferSelect;
export type GuidelineCacheRow = typeof guidelineCache.$inferSelect;
export type GuidelineCacheMetaRow = typeof guidelineCacheMeta.$inferSelect;

// ---------------------------------------------------------------------------
// EDU01 — Spaced Repetition Cards (migration 0003_sr_cards.sql)
// ---------------------------------------------------------------------------

/**
 * Card type: which kind of content this card is derived from.
 * 'guideline'   — a section of a Korean clinical guideline
 * 'score'       — a clinical scoring tool (e.g. CHA2DS2-VASc)
 * 'calc'        — a calculator formula
 * 'note'        — user-created custom card
 * 'score-case'  — EDU02 auto-generated case card from a calculator run
 */
export type SrCardType = 'guideline' | 'score' | 'calc' | 'note' | 'score-case';

/**
 * FSRS review state:
 * 'new'        — never reviewed
 * 'learning'   — short-interval learning phase (< 1 day)
 * 'review'     — main spaced review queue
 * 'relearning' — post-lapse relearning phase
 */
export type SrCardStateType = 'new' | 'learning' | 'review' | 'relearning';

export const srCards = sqliteTable(
  'sr_cards',
  {
    id: text('id').primaryKey(),
    cardType: text('card_type').notNull().$type<SrCardType>(),
    refId: text('ref_id').notNull(),
    front: text('front').notNull(),
    back: text('back').notNull(),
    stability: real('stability').notNull().default(3.1262),
    difficulty: real('difficulty').notNull().default(5.0),
    reps: integer('reps').notNull().default(0),
    lapses: integer('lapses').notNull().default(0),
    state: text('state').notNull().$type<SrCardStateType>().default('new'),
    lastReview: integer('last_review').notNull().default(0),
    nextReview: integer('next_review').notNull().default(0),
    createdAt: integer('created_at').notNull(),
  },
  (t) => ({
    nextReviewIdx: index('sr_cards_next_review_idx').on(t.nextReview),
    refIdIdx: index('sr_cards_ref_id_idx').on(t.refId),
    stateIdx: index('sr_cards_state_idx').on(t.state),
  }),
);

export type SrCardRow = typeof srCards.$inferSelect;
export type SrCardInsert = typeof srCards.$inferInsert;
