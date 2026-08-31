SET PAGESIZE 100
SET LINESIZE 200
COL AUTHOR_ID FORMAT 999
COL FIRST_NAME FORMAT A20
COL LAST_NAME FORMAT A20
COL EMAIL FORMAT A35
COL USERNAME FORMAT A20

SELECT a.author_id, a.first_name, a.last_name, a.email, NVL(u.username, 'NO_ACCOUNT') AS username
FROM author a LEFT JOIN app_user u ON u.author_id = a.author_id
ORDER BY a.author_id;

EXIT;
