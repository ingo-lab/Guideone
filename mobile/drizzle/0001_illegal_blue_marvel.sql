CREATE TABLE `guideline_cache` (
	`id` text PRIMARY KEY NOT NULL,
	`data` text NOT NULL,
	`cached_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `guideline_cache_meta` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
