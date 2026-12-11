CREATE TABLE `message_feedback` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`messageId` varchar(255) NOT NULL,
	`conversationId` int,
	`mode` varchar(64) NOT NULL,
	`rating` enum('positive','negative') NOT NULL,
	`comment` text,
	`responseContent` text,
	`userMessage` text,
	`responseTime` int,
	`confidence` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `message_feedback_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `message_feedback` ADD CONSTRAINT `message_feedback_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `message_feedback` ADD CONSTRAINT `message_feedback_conversationId_conversations_id_fk` FOREIGN KEY (`conversationId`) REFERENCES `conversations`(`id`) ON DELETE cascade ON UPDATE no action;