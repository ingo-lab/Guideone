-- F340: multi-type bookmarks table
-- Separate from the legacy `bookmark` table (card-only, composite PK)
-- This table supports: card | score | calc | insurance | guideline | note
CREATE TABLE `bookmark_v2` (
	`id` text PRIMARY KEY NOT NULL,
	`target_type` text NOT NULL,
	`target_id` text NOT NULL,
	`title_snapshot` text,
	`category_snapshot` text,
	`created_at` integer NOT NULL,
	`last_accessed_at` integer NOT NULL,
	`access_count` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE INDEX `bookmark_v2_target_type_idx` ON `bookmark_v2` (`target_type`);
--> statement-breakpoint
CREATE INDEX `bookmark_v2_last_accessed_idx` ON `bookmark_v2` (`last_accessed_at`);
--> statement-breakpoint
CREATE UNIQUE INDEX `bookmark_v2_type_id_unique` ON `bookmark_v2` (`target_type`, `target_id`);
