ALTER TABLE `signals` ADD `longStrikePrice` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `livePrice` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `premiumPaid` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `spreadWidth` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `netCredit` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `daysToExpiration` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `timezone` varchar(50) DEFAULT 'UTC';