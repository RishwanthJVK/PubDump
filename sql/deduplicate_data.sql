-- 1. Deduplicate Usernames in APP_USER
BEGIN
    FOR r IN (
        SELECT username, ROW_NUMBER() OVER (PARTITION BY username ORDER BY user_id) as rn, user_id
        FROM app_user
        WHERE username IN (SELECT username FROM app_user GROUP BY username HAVING COUNT(*) > 1)
    ) LOOP
        IF r.rn > 1 THEN
            UPDATE app_user SET username = username || '_DUP' || (r.rn - 1) WHERE user_id = r.user_id;
        END IF;
    END LOOP;
END;
/

-- 2. Deduplicate ORCIDs in AUTHOR
BEGIN
    FOR r IN (
        SELECT orcid, ROW_NUMBER() OVER (PARTITION BY orcid ORDER BY author_id) as rn, author_id
        FROM author
        WHERE orcid IS NOT NULL AND orcid IN (SELECT orcid FROM author WHERE orcid IS NOT NULL GROUP BY orcid HAVING COUNT(*) > 1)
    ) LOOP
        IF r.rn > 1 THEN
            UPDATE author SET orcid = orcid || '-DUP' || (r.rn - 1) WHERE author_id = r.author_id;
        END IF;
    END LOOP;
END;
/

-- 3. Deduplicate DOIs in PUBLICATION
BEGIN
    FOR r IN (
        SELECT doi, ROW_NUMBER() OVER (PARTITION BY doi ORDER BY publication_id) as rn, publication_id
        FROM publication
        WHERE doi IS NOT NULL AND doi IN (SELECT doi FROM publication WHERE doi IS NOT NULL GROUP BY doi HAVING COUNT(*) > 1)
    ) LOOP
        IF r.rn > 1 THEN
            UPDATE publication SET doi = doi || '/DUP' || (r.rn - 1) WHERE publication_id = r.publication_id;
        END IF;
    END LOOP;
END;
/

COMMIT;
