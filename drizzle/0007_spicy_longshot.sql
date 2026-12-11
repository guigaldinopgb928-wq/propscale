CREATE TABLE `usage_limits` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`plan` enum('free','pro','enterprise') NOT NULL DEFAULT 'free',
	`monthlyLimit` int NOT NULL DEFAULT 5,
	`usageCount` int NOT NULL DEFAULT 0,
	`resetDate` timestamp NOT NULL,
	`lastUsedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `usage_limits_id` PRIMARY KEY(`id`),
	CONSTRAINT `usage_limits_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
ALTER TABLE `usage_limits` ADD CONSTRAINT `usage_limits_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;