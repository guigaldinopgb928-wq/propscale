CREATE TABLE `generated_offers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`propertyType` enum('residential','commercial','land','mixed') NOT NULL,
	`propertyPrice` int NOT NULL,
	`propertyLocation` varchar(500) NOT NULL,
	`propertyBedrooms` int,
	`propertyBathrooms` int,
	`propertyArea` int,
	`propertyDescription` text,
	`propertyFeatures` text,
	`title` varchar(255) NOT NULL,
	`professionalDescription` text NOT NULL,
	`sellingStrategy` text NOT NULL,
	`keyDifferentials` text,
	`recommendedPrice` int NOT NULL,
	`priceJustification` text NOT NULL,
	`callToAction` varchar(500) NOT NULL,
	`targetAudience` text,
	`marketAnalysis` text,
	`nextSteps` text,
	`imageUrl` varchar(500),
	`analysisConfidence` int,
	`analysisNotes` text,
	`status` enum('draft','active','archived','deleted') NOT NULL DEFAULT 'active',
	`viewCount` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `generated_offers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `offer_comparisons` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`offerId1` int NOT NULL,
	`offerId2` int NOT NULL,
	`notes` text,
	`selectedOfferId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `offer_comparisons_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `generated_offers` ADD CONSTRAINT `generated_offers_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `offer_comparisons` ADD CONSTRAINT `offer_comparisons_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `offer_comparisons` ADD CONSTRAINT `offer_comparisons_offerId1_generated_offers_id_fk` FOREIGN KEY (`offerId1`) REFERENCES `generated_offers`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `offer_comparisons` ADD CONSTRAINT `offer_comparisons_offerId2_generated_offers_id_fk` FOREIGN KEY (`offerId2`) REFERENCES `generated_offers`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `offer_comparisons` ADD CONSTRAINT `offer_comparisons_selectedOfferId_generated_offers_id_fk` FOREIGN KEY (`selectedOfferId`) REFERENCES `generated_offers`(`id`) ON DELETE set null ON UPDATE no action;