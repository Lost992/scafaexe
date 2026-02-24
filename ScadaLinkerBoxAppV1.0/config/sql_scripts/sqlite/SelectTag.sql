SELECT * FROM tags WHERE is_active = 1  ORDER BY tag_no ASC;

DELETE FROM tags;

SELECT tag_no, tag_name FROM tags WHERE is_active = 1 ORDER BY tag_no ASC


SELECT tag_no, tag_name 
FROM tags 
WHERE is_active = 1 
ORDER BY CAST(tag_no AS INTEGER) ASC;