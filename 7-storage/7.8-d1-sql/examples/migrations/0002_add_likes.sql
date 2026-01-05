-- Migration number: 0002 	 2024-01-02T00:00:00.000Z
-- 需求变更：给评论加一个点赞数

ALTER TABLE comments ADD COLUMN likes INTEGER DEFAULT 0;
