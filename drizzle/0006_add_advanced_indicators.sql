-- إضافة أعمدة المؤشرات المتقدمة إلى جدول signals

-- 1. Put/Call Ratio (PCR) - نسبة الشراء إلى البيع
ALTER TABLE `signals` ADD COLUMN `putCallRatio` int DEFAULT NULL;
ALTER TABLE `signals` ADD COLUMN `pcrInterpretation` varchar(100) DEFAULT NULL;
ALTER TABLE `signals` ADD COLUMN `pcrScore` int DEFAULT NULL;

-- 2. Open Interest & Volume - الفائدة المفتوحة وحجم التداول
ALTER TABLE `signals` ADD COLUMN `callOpenInterest` int DEFAULT NULL;
ALTER TABLE `signals` ADD COLUMN `putOpenInterest` int DEFAULT NULL;
ALTER TABLE `signals` ADD COLUMN `callVolume` int DEFAULT NULL;
ALTER TABLE `signals` ADD COLUMN `putVolume` int DEFAULT NULL;
ALTER TABLE `signals` ADD COLUMN `totalOpenInterest` int DEFAULT NULL;
ALTER TABLE `signals` ADD COLUMN `oiVolumeRatio` int DEFAULT NULL;
ALTER TABLE `signals` ADD COLUMN `oiScore` int DEFAULT NULL;
ALTER TABLE `signals` ADD COLUMN `volumeScore` int DEFAULT NULL;

-- 3. Max Pain - نظرية الألم الأقصى
ALTER TABLE `signals` ADD COLUMN `maxPain` int DEFAULT NULL;
ALTER TABLE `signals` ADD COLUMN `maxPainDistance` int DEFAULT NULL;
ALTER TABLE `signals` ADD COLUMN `maxPainPercentage` int DEFAULT NULL;
ALTER TABLE `signals` ADD COLUMN `maxPainDirection` varchar(20) DEFAULT NULL;
ALTER TABLE `signals` ADD COLUMN `maxPainScore` int DEFAULT NULL;

-- درجات مركبة
ALTER TABLE `signals` ADD COLUMN `advancedIndicatorsScore` int DEFAULT NULL;
ALTER TABLE `signals` ADD COLUMN `advancedIndicatorsInterpretation` text DEFAULT NULL;
