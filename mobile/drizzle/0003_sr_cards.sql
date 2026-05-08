-- EDU01: Spaced Repetition Cards table
-- Stores FSRS state for each flashcard owned by the user.
-- card_type: 'guideline' | 'score' | 'calc' | 'note'
-- ref_id:    source content ID (e.g. 'C01' for hypertension guideline)
-- front:     question / section title shown before reveal
-- back:      answer key point + attribution + URL (copyright-safe: keys only, not full text)
-- stability, difficulty: FSRS parameters (real)
-- state:     'new' | 'learning' | 'review' | 'relearning'
-- last_review, next_review: unix ms timestamps (0 = never)
CREATE TABLE `sr_cards` (
	`id` text PRIMARY KEY NOT NULL,
	`card_type` text NOT NULL,
	`ref_id` text NOT NULL,
	`front` text NOT NULL,
	`back` text NOT NULL,
	`stability` real NOT NULL DEFAULT 3.1262,
	`difficulty` real NOT NULL DEFAULT 5.0,
	`reps` integer NOT NULL DEFAULT 0,
	`lapses` integer NOT NULL DEFAULT 0,
	`state` text NOT NULL DEFAULT 'new',
	`last_review` integer NOT NULL DEFAULT 0,
	`next_review` integer NOT NULL DEFAULT 0,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `sr_cards_next_review_idx` ON `sr_cards` (`next_review`);
--> statement-breakpoint
CREATE INDEX `sr_cards_ref_id_idx` ON `sr_cards` (`ref_id`);
--> statement-breakpoint
CREATE INDEX `sr_cards_state_idx` ON `sr_cards` (`state`);
