SELECT username, COUNT(*) 
FROM app_user 
GROUP BY username 
HAVING COUNT(*) > 1;

SELECT orcid, COUNT(*) 
FROM author 
WHERE orcid IS NOT NULL
GROUP BY orcid 
HAVING COUNT(*) > 1;

SELECT doi, COUNT(*) 
FROM publication 
WHERE doi IS NOT NULL
GROUP BY doi 
HAVING COUNT(*) > 1;
