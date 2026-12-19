-- 为运动事件标注地点/国家，供 App「她们的坐标」故事墙按国家分类使用
-- 女性友好、中性表述；国际组织相关事件统一标为「国际」
ALTER TABLE movement_event ADD COLUMN country VARCHAR(100) DEFAULT NULL;

UPDATE movement_event SET country='中国'   WHERE id=1; -- 秋瑾就义
UPDATE movement_event SET country='法国'   WHERE id=2; -- 《第二性》出版
UPDATE movement_event SET country='国际'   WHERE id=3; -- 第一届世界妇女大会（联合国·墨西哥城）
UPDATE movement_event SET country='国际'   WHERE id=4; -- CEDAW（联合国大会）
UPDATE movement_event SET country='中国'   WHERE id=5; -- 中国《妇女权益保障法》颁布
UPDATE movement_event SET country='美国'   WHERE id=6; -- 《妇女、种族与阶级》出版
