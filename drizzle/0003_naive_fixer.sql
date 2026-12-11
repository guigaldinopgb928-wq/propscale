ALTER TABLE `users` ADD `phone` varchar(20);--> statement-breakpoint
ALTER TABLE `users` ADD `userType` varchar(20);--> statement-breakpoint
ALTER TABLE `users` ADD `isAdmin` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `onboardingCompleted` int DEFAULT 0 NOT NULL;