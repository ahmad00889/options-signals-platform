CREATE TABLE `portfolioStats` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`totalCapital` int NOT NULL,
	`currentBalance` int NOT NULL,
	`totalProfitLoss` int NOT NULL,
	`winCount` int NOT NULL DEFAULT 0,
	`lossCount` int NOT NULL DEFAULT 0,
	`winRate` int NOT NULL DEFAULT 0,
	`averageWin` int NOT NULL DEFAULT 0,
	`averageLoss` int NOT NULL DEFAULT 0,
	`monthlyTarget` int NOT NULL,
	`yearlyTarget` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `portfolioStats_id` PRIMARY KEY(`id`),
	CONSTRAINT `portfolioStats_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `signals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`symbol` varchar(20) NOT NULL,
	`strategyType` enum('bull_put_spread','bear_call_spread','iron_condor','naked_put','covered_call') NOT NULL,
	`entryPrice` int NOT NULL,
	`exitPrice` int NOT NULL,
	`stopLoss` int NOT NULL,
	`strikePrice` int NOT NULL,
	`contractType` enum('call','put') NOT NULL,
	`expirationDate` timestamp NOT NULL,
	`entryDate` timestamp NOT NULL,
	`premiumReceived` int NOT NULL,
	`maxProfit` int NOT NULL,
	`maxLoss` int NOT NULL,
	`successProbability` int NOT NULL,
	`delta` int NOT NULL,
	`ivRank` int NOT NULL,
	`supportLevel` int,
	`resistanceLevel` int,
	`status` enum('active','completed','cancelled') NOT NULL DEFAULT 'active',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `signals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `trades` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`signalId` int,
	`symbol` varchar(20) NOT NULL,
	`strategyType` varchar(50) NOT NULL,
	`entryDate` timestamp NOT NULL,
	`exitDate` timestamp,
	`entryPrice` int NOT NULL,
	`exitPrice` int,
	`profitLoss` int,
	`profitLossPercentage` int,
	`status` enum('open','closed','cancelled') NOT NULL DEFAULT 'open',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `trades_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `portfolioStats` ADD CONSTRAINT `portfolioStats_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `signals` ADD CONSTRAINT `signals_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `trades` ADD CONSTRAINT `trades_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `trades` ADD CONSTRAINT `trades_signalId_signals_id_fk` FOREIGN KEY (`signalId`) REFERENCES `signals`(`id`) ON DELETE no action ON UPDATE no action;