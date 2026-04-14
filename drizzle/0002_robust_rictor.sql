ALTER TABLE `signals` ADD `successReason` text;--> statement-breakpoint
ALTER TABLE `signals` ADD `riskRewardRatio` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `profitProbability` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `timeDecayBenefit` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `volatilityScore` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `technicalScore` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `fundamentalScore` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `marketCondition` varchar(50);