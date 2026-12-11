CREATE TABLE `agent_icp` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`experience` enum('beginner','intermediate','advanced','expert') DEFAULT 'intermediate',
	`marketSegment` enum('residential','commercial','luxury','mixed') DEFAULT 'residential',
	`priceRangeMin` int,
	`priceRangeMax` int,
	`targetGeography` text,
	`communicationStyle` enum('formal','casual','professional','friendly') DEFAULT 'professional',
	`contentTone` enum('aggressive','persuasive','consultative','educational') DEFAULT 'consultative',
	`contentFormats` text,
	`contentThemes` text,
	`specializations` text,
	`uniqueSellingPoints` text,
	`competitiveAdvantages` text,
	`painPoints` text,
	`primaryGoal` text,
	`secondaryGoals` text,
	`variationLevel` enum('low','medium','high') DEFAULT 'high',
	`uniquenessThreshold` int DEFAULT 80,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `agent_icp_id` PRIMARY KEY(`id`),
	CONSTRAINT `agent_icp_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `prompt_variation_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`mode` varchar(64) NOT NULL,
	`variationPattern` text NOT NULL,
	`generatedContent` text NOT NULL,
	`userInput` text NOT NULL,
	`isCoherent` int DEFAULT 1,
	`userFeedback` enum('positive','negative','neutral'),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `prompt_variation_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `agent_icp` ADD CONSTRAINT `agent_icp_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `prompt_variation_history` ADD CONSTRAINT `prompt_variation_history_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;