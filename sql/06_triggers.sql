-- Trigger-based integrity and automation rules.

CREATE OR REPLACE TRIGGER trg_validate_affiliation_dates
    BEFORE INSERT OR UPDATE ON affiliation
    FOR EACH ROW
DECLARE
    v_overlap_count NUMBER;
BEGIN
    IF :NEW.end_date IS NOT NULL AND :NEW.end_date < :NEW.start_date THEN
        RAISE_APPLICATION_ERROR(-20001, 'Affiliation end date cannot be earlier than start date.');
    END IF;

    SELECT COUNT(*)
    INTO v_overlap_count
    FROM affiliation a
    WHERE a.author_id = :NEW.author_id
      AND a.institution_id = :NEW.institution_id
      AND a.affiliation_id <> NVL(:NEW.affiliation_id, -1)
      AND :NEW.start_date <= NVL(a.end_date, DATE '9999-12-31')
      AND NVL(:NEW.end_date, DATE '9999-12-31') >= a.start_date;

    IF v_overlap_count > 0 THEN
        RAISE_APPLICATION_ERROR(-20002, 'Overlapping affiliation periods for the same author and institution are not allowed.');
    END IF;
END;
/

CREATE OR REPLACE TRIGGER trg_prevent_self_citation
    BEFORE INSERT OR UPDATE ON citation
    FOR EACH ROW
BEGIN
    IF :NEW.citing_publication_id = :NEW.cited_publication_id THEN
        RAISE_APPLICATION_ERROR(-20003, 'A publication cannot cite itself.');
    END IF;
END;
/

CREATE OR REPLACE TRIGGER trg_sync_citation_count
    AFTER INSERT OR DELETE ON citation
    FOR EACH ROW
BEGIN
    IF INSERTING THEN
        UPDATE publication
        SET citation_count = citation_count + 1
        WHERE publication_id = :NEW.cited_publication_id;
    ELSIF DELETING THEN
        UPDATE publication
        SET citation_count = GREATEST(citation_count - 1, 0)
        WHERE publication_id = :OLD.cited_publication_id;
    END IF;
END;
/
