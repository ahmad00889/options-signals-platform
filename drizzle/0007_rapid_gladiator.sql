ALTER TABLE `signals` ADD `putCallRatio` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `pcrInterpretation` varchar(100);--> statement-breakpoint
ALTER TABLE `signals` ADD `pcrScore` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `callOpenInterest` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `putOpenInterest` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `callVolume` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `putVolume` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `totalOpenInterest` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `oiVolumeRatio` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `oiScore` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `volumeScore` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `maxPain` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `maxPainDistance` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `maxPainPercentage` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `maxPainDirection` varchar(20);--> statement-breakpoint
ALTER TABLE `signals` ADD `maxPainScore` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `advancedIndicatorsScore` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `advancedIndicatorsInterpretation` text;