ALTER TABLE `signals` ADD `theta` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `gamma` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `vega` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `rho` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `thetaScore` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `gammaScore` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `vegaScore` int;--> statement-breakpoint
ALTER TABLE `signals` ADD `greeksInterpretation` text;--> statement-breakpoint
ALTER TABLE `signals` ADD `greeksHistory` json;