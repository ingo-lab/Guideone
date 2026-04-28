CREATE TABLE `bookmark` (
	`card_id` text NOT NULL,
	`user_id` text DEFAULT 'demo' NOT NULL,
	`note` text,
	`created_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `card_id`)
);
--> statement-breakpoint
CREATE TABLE `pending_sync` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`action` text NOT NULL,
	`payload` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `search_history` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`query` text NOT NULL,
	`lang` text NOT NULL,
	`results_count` integer NOT NULL,
	`clicked_card_id` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `view_history` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`card_id` text NOT NULL,
	`user_id` text DEFAULT 'demo' NOT NULL,
	`viewed_at` integer NOT NULL
);
