ALTER TABLE `signals` ADD `impliedVolatility` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `ivRankPercentile` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `volatilitySkew` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `ivScore` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `skewScore` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `priceHistory` json;--> statement-breakpoint
ALTER TABLE `signals` ADD `volatilityHistory` json;