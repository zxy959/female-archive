-- 人物地理坐标种子数据（WGS84 坐标，App 端自动转换为腾讯地图 GCJ-02）
-- 地点描述用中性、尊重的表述。重建数据库后执行本文件即可恢复地图标记。
UPDATE person SET latitude=48.8566, longitude=2.3522, location_name='法国·巴黎', location_type='主要研究与生活地' WHERE id=1;
UPDATE person SET latitude=30.0304, longitude=120.5802, location_name='浙江·绍兴', location_type='出生与就义地' WHERE id=2;
