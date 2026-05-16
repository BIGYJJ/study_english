CREATE TABLE `speaking_scenarios` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`title` text NOT NULL,
	`description` text DEFAULT '',
	`context_prompt` text NOT NULL,
	`level` text DEFAULT 'B1',
	`created_at` text DEFAULT '(datetime(''now''))'
);
--> statement-breakpoint
CREATE TABLE `speaking_sessions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`scenario_id` integer NOT NULL,
	`score` integer DEFAULT 0,
	`feedback` text DEFAULT '',
	`created_at` text DEFAULT '(datetime(''now''))',
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`scenario_id`) REFERENCES `speaking_scenarios`(`id`) ON UPDATE no action ON DELETE no action
);
