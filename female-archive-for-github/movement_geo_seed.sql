-- 为运动事件补充地点国家与经纬度（WGS84），供 App 可拖拽地图打点使用
-- 女性友好、中性表述；联合国相关事件国家标为「国际」
ALTER TABLE movement_event ADD COLUMN country VARCHAR(100) DEFAULT NULL;
ALTER TABLE movement_event ADD COLUMN latitude DOUBLE DEFAULT NULL;
ALTER TABLE movement_event ADD COLUMN longitude DOUBLE DEFAULT NULL;

-- 国家
UPDATE movement_event SET country='中国' WHERE id=1;
UPDATE movement_event SET country='法国' WHERE id=2;
UPDATE movement_event SET country='国际' WHERE id=3;
UPDATE movement_event SET country='国际' WHERE id=4;
UPDATE movement_event SET country='中国' WHERE id=5;
UPDATE movement_event SET country='美国' WHERE id=6;

-- 经纬度（WGS84）
UPDATE movement_event SET latitude=30.0304,  longitude=120.5802  WHERE id=1; -- 绍兴
UPDATE movement_event SET latitude=48.8566,  longitude=2.3522    WHERE id=2; -- 巴黎
UPDATE movement_event SET latitude=19.4326,  longitude=-99.1332  WHERE id=3; -- 墨西哥城
UPDATE movement_event SET latitude=40.7128,  longitude=-74.0060  WHERE id=4; -- 纽约
UPDATE movement_event SET latitude=39.9042,  longitude=116.4074  WHERE id=5; -- 北京
UPDATE movement_event SET latitude=38.2527,  longitude=-85.7585  WHERE id=6; -- 肯塔基
