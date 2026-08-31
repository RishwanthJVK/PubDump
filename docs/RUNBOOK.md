# Runbook

## Oracle Setup

1. Create or unlock an Oracle user with permission to create tables, sequences, views, procedures, and triggers.
2. Run [00_run_all.sql](/C:/Users/Rishwanth%20J%20V%20K/Documents/New%20project/sql/00_run_all.sql) in SQL*Plus or SQL Developer.
3. Run [07_analytics_queries.sql](/C:/Users/Rishwanth%20J%20V%20K/Documents/New%20project/sql/07_analytics_queries.sql) to validate analytics and procedure output.

## Backend

1. Set environment variables or edit [application.properties](/C:/Users/Rishwanth%20J%20V%20K/Documents/New%20project/backend/src/main/resources/application.properties).
2. Recommended variables:
   - `DB_URL`
   - `DB_USERNAME`
   - `DB_PASSWORD`
   - `SERVER_PORT`
3. Start with `mvn spring-boot:run` from `/backend`.

## Frontend

1. Set `VITE_API_BASE_URL` in [frontend/.env.example](/C:/Users/Rishwanth%20J%20V%20K/Documents/New%20project/frontend/.env.example) if needed.
2. Start with `npm run dev` from `/frontend`.
3. Open the Vite URL shown in the terminal.

## Demo Checklist

1. Add author.
2. Add publication.
3. View publications.
4. Show citation trigger behavior.
5. Show PL/SQL procedure-backed analytics endpoint.
6. Show SQL query output directly from Oracle.
