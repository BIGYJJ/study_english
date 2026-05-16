CREATE TABLE `word_deep_dives` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`word_id` integer NOT NULL,
	`payload` text NOT NULL,
	`generated_at` text DEFAULT '(datetime(''now''))',
	FOREIGN KEY (`word_id`) REFERENCES `words`(`id`) ON UPDATE no action ON DELETE cascade
);
