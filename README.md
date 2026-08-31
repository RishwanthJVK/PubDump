# 📚 PubDump: Research Publication Management & Analytics System

[![Oracle](https://img.shields.io/badge/Oracle_Database-21c_XE-F80000?style=for-the-badge&logo=oracle&logoColor=white)](https://www.oracle.com/database/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.3.5-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Java](https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://www.oracle.com/java/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/CSS-Modern_UI-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

**PubDump** is a full-stack, enterprise-grade academic DBMS application designed to manage, analyze, and visualize scholarly research publication ecosystems. Built around a strictly normalized **3NF Oracle Relational Database**, the system features live **PL/SQL packages, stored procedures, automated integrity triggers, analytical views**, and a reactive **Spring Boot + React** web interface.

---

## 📑 Table of Contents

- [Key Objectives](#-key-objectives)
- [System Architecture](#-system-architecture)
- [Database Design & Normalization (3NF)](#-database-design--normalization-3nf)
  - [Relational Schema](#relational-schema)
  - [Entity Relationship (ER) Diagram](#entity-relationship-er-diagram)
  - [Normalization Breakdown](#normalization-breakdown)
- [Advanced Oracle DBMS Features](#-advanced-oracle-dbms-features)
  - [PL/SQL Package & Stored Procedures](#plsql-package--stored-procedures)
  - [Automated Triggers](#automated-triggers)
  - [Analytical Database Views](#analytical-database-views)
- [Application Walkthrough & Features](#-application-walkthrough--features)
  - [1. Author Portal](#1-author-portal)
  - [2. Research Publication & Co-Author Workflow](#2-research-publication--co-author-workflow)
  - [3. Interactive Analytics & Scientometrics Dashboard](#3-interactive-analytics--scientometrics-dashboard)
  - [4. System Administrator Portal](#4-system-administrator-portal)
- [Project Directory Structure](#-project-directory-structure)
- [Getting Started & Installation Guide](#-getting-started--installation-guide)
  - [Prerequisites](#prerequisites)
  - [1. Oracle Database Setup](#1-oracle-database-setup)
  - [2. Backend Setup & Startup](#2-backend-setup--startup)
  - [3. Frontend Setup & Startup](#3-frontend-setup--startup)
- [Default Login Credentials](#-default-login-credentials)
- [SQL Script Inventory](#-sql-script-inventory)

---

## 🎯 Key Objectives

1. **Strict Relational Normalization:** Achieve complete 3NF normalization across complex academic relationships (recursive citations, multi-author affiliations, keyword associations).
2. **Robust Database Integrity:** Enforce data validation at the database level using primary/foreign keys, unique constraints, check constraints, and PL/SQL triggers.
3. **Database-Level Analytics:** Offload compute-intensive metrics (citation paths, h-index approximations, institutional collaboration networks, yearly keyword trends) directly to Oracle views and stored procedures.
4. **Clean Decoupled Architecture:** Spring Boot backend with direct `JdbcTemplate` / `CallableStatement` Oracle connectivity paired with a modern, responsive React single-page application.

---

## 🏗️ System Architecture

```
┌──────────────────────────────────────────────────────────┐
│                   React 18 Single-Page App               │
│      (Vite + React Router + Recharts + Supabase Storage) │
└────────────────────────────┬─────────────────────────────┘
                             │ REST API (JSON / HTTP)
                             ▼
┌──────────────────────────────────────────────────────────┐
│                 Spring Boot 3.3.5 Backend                │
│     (Spring Web + JdbcTemplate + BCrypt Security)        │
└────────────────────────────┬─────────────────────────────┘
                             │ Oracle JDBC Driver (ojdbc11)
                             ▼
┌──────────────────────────────────────────────────────────┐
│               Oracle Database 21c Express Edition        │
│  ├─ 3NF Tables & Sequences                               │
│  ├─ PL/SQL Packages & Stored Procedures (publication_pkg)│
│  ├─ Automated Triggers (trg_sync_citation_count, etc.)   │
│  └─ Analytical Views (vw_top_cited, vw_impact, etc.)     │
└──────────────────────────────────────────────────────────┘
```

---

## 🗄️ Database Design & Normalization (3NF)

### Relational Schema

- **`AUTHOR`** (`author_id` **PK**, `first_name`, `last_name`, `email` **UK**, `orcid` **UK**, `country_code`, `created_at`)
- **`INSTITUTION`** (`institution_id` **PK**, `institution_name`, `institution_type`, `country_code`, `city`, `website_url`, `created_at`)
- **`PUBLICATION`** (`publication_id` **PK**, `title`, `abstract`, `publication_year`, `publication_date`, `publication_type`, `venue_name`, `doi` **UK**, `isbn` **UK**, `language_code`, `citation_count`, `link`, `created_at`)
- **`AUTHORSHIP`** (`publication_id` **PK/FK**, `author_id` **PK/FK**, `author_order`, `corresponding_author`, `contribution_note`, `status`, `created_at`)
- **`AFFILIATION`** (`affiliation_id` **PK**, `author_id` **FK**, `institution_id` **FK**, `start_date`, `end_date`, `role_title`, `is_primary_affiliation`, `created_at`)
- **`KEYWORD`** (`keyword_id` **PK**, `keyword_name`, `normalized_keyword` **UK**, `created_at`)
- **`PUBLICATION_KEYWORD`** (`publication_id` **PK/FK**, `keyword_id` **PK/FK**, `relevance_score`, `created_at`)
- **`CITATION`** (`citing_publication_id` **PK/FK**, `cited_publication_id` **PK/FK**, `citation_context`, `created_at`)
- **`APP_USER`** (`user_id` **PK**, `username` **UK**, `password_hash`, `role`, `author_id` **FK**, `created_at`)

### Entity Relationship (ER) Diagram

```mermaid
erDiagram
    AUTHOR ||--o{ AUTHORSHIP : writes
    PUBLICATION ||--o{ AUTHORSHIP : has
    AUTHOR ||--o{ AFFILIATION : holds
    INSTITUTION ||--o{ AFFILIATION : hosts
    PUBLICATION ||--o{ PUBLICATION_KEYWORD : tagged_with
    KEYWORD ||--o{ PUBLICATION_KEYWORD : describes
    PUBLICATION ||--o{ CITATION : cites_from
    PUBLICATION ||--o{ CITATION : cites_to
    AUTHOR ||--o| APP_USER : authenticates_as

    AUTHOR {
        number author_id PK
        varchar first_name
        varchar last_name
        varchar email UK
        varchar orcid UK
        char country_code
    }

    INSTITUTION {
        number institution_id PK
        varchar institution_name
        varchar institution_type
        char country_code
        varchar city
        varchar website_url
    }

    PUBLICATION {
        number publication_id PK
        varchar title
        clob abstract
        number publication_year
        date publication_date
        varchar publication_type
        varchar venue_name
        varchar doi UK
        number citation_count
        varchar link
    }

    AUTHORSHIP {
        number publication_id PK, FK
        number author_id PK, FK
        number author_order
        char corresponding_author
        varchar contribution_note
        varchar status
    }

    AFFILIATION {
        number affiliation_id PK
        number author_id FK
        number institution_id FK
        date start_date
        date end_date
        varchar role_title
        char is_primary_affiliation
    }

    KEYWORD {
        number keyword_id PK
        varchar keyword_name
        varchar normalized_keyword UK
    }

    PUBLICATION_KEYWORD {
        number publication_id PK, FK
        number keyword_id PK, FK
        number relevance_score
    }

    CITATION {
        number citing_publication_id PK, FK
        number cited_publication_id PK, FK
        varchar citation_context
    }

    APP_USER {
        number user_id PK
        varchar username UK
        varchar password_hash
        varchar role
        number author_id FK
    }
```

### Normalization Breakdown

- **First Normal Form (1NF):** Multi-valued and repeating groups (such as multiple authors per paper, multiple keywords, recursive citations, and chronological affiliations) are extracted into distinct relational entities. All column attributes contain atomic values.
- **Second Normal Form (2NF):** Composite bridge entities (`AUTHORSHIP`, `PUBLICATION_KEYWORD`, `CITATION`) contain exclusively attributes functionally dependent on the entire composite primary key.
- **Third Normal Form (3NF):** All transitive dependencies are eliminated. Non-key attributes depend only on their respective primary keys. Derived attributes like `citation_count` are synchronized through automated database triggers.

---

## ⚡ Advanced Oracle DBMS Features

### PL/SQL Package & Stored Procedures

Defined inside [`sql/05_procedures.sql`](sql/05_procedures.sql), the package `publication_analytics_pkg` provides reusable routines called by backend services:

1. **`get_publication_citation_count(p_publication_id, p_citation_count OUT)`**: Queries indexed citation mappings and returns the real-time citation total for a specific paper.
2. **`get_top_authors_by_publication_count(p_limit, p_result OUT SYS_REFCURSOR)`**: Returns a ranked cursor of authors sorted by volume of publications and total citation impact.
3. **`get_coauthor_network(p_author_id, p_result OUT SYS_REFCURSOR)`**: Computes distinct collaboration counts and aggregate shared publications for a target researcher.

### Automated Triggers

Defined inside [`sql/06_triggers.sql`](sql/06_triggers.sql) to guarantee database integrity:

- **`trg_sync_citation_count`**: Executes on `AFTER INSERT OR DELETE ON citation` to automatically increment or decrement `publication.citation_count`.
- **`trg_validate_affiliation_dates`**: Validates date chronological order (`end_date >= start_date`) and prevents conflicting, overlapping date ranges for the same author and institution.
- **`trg_prevent_self_citation`**: Raises exception `-20003` to prevent recursive self-citations (`citing_publication_id = cited_publication_id`).

### Analytical Database Views

Defined inside [`sql/04_views.sql`](sql/04_views.sql):

- **`vw_top_cited_publications`**: Ranks scholarly papers using `DENSE_RANK() OVER (ORDER BY citation_count DESC, publication_year DESC)`.
- **`vw_author_impact_metrics`**: Aggregates total citations, publication count, and calculates author **H-Index** approximations using SQL window functions (`ROW_NUMBER()`).
- **`vw_institution_collaboration_stats`**: Evaluates cross-institutional research by joining publication authors with active date-bound affiliations.
- **`vw_keyword_research_trends`**: Tracks keyword popularity, average relevance score, and publication volume by year.

---

## 🖥️ Application Walkthrough & Features

### 1. Author Portal

Researchers can register with their academic identity (ORCID, email, country, affiliation) and securely log into their personalized profile.

| Author Registration | Author Login |
| :---: | :---: |
| ![Author Sign Up](docs/screenshots/01-author-signup.png) | ![Author Login](docs/screenshots/02-author-login.png) |

| Author Profile & Timeline | Editing Researcher Details |
| :---: | :---: |
| ![Author Profile](docs/screenshots/03-author-profile.png) | ![Edit Details](docs/screenshots/04-author-edit-details.png) |

---

### 2. Research Publication & Co-Author Workflow

Authors can publish papers with DOI validation, multiple author ordering, corresponding author tags, citations, and attached links/PDFs. Co-authors receive interactive pending requests that they can accept to attach the publication to their profile.

| Publication Metadata Entry | Authors Mapping & Order |
| :---: | :---: |
| ![Metadata](docs/screenshots/05-add-publication-meta.png) | ![Authors](docs/screenshots/06-add-publication-authors.png) |

| Citation Mapping & Submission | Pending Co-Author Requests |
| :---: | :---: |
| ![Citations](docs/screenshots/07-add-publication-citations.png) | ![Pending Requests](docs/screenshots/08-pending-coauthor-requests.png) |

| Publication Explorer & Search |
| :---: |
| ![All Publications](docs/screenshots/09-all-publications.png) |

---

### 3. Interactive Analytics & Scientometrics Dashboard

Real-time scientific intelligence dashboard powered directly by Oracle Views and PL/SQL Stored Procedures.

| Top-Cited Publications Ranking | Impact Metrics & Annual Distribution |
| :---: | :---: |
| ![Top Cited](docs/screenshots/10-analytics-top-cited.png) | ![Impact Charts](docs/screenshots/11-analytics-impact-charts.png) |

| Institutional Collaboration Network | Keyword Research Trends |
| :---: | :---: |
| ![Collaboration Network](docs/screenshots/12-analytics-institution-collaboration.png) | ![Keyword Trends](docs/screenshots/13-analytics-keyword-trends.png) |

---

### 4. System Administrator Portal

Administrators have elevated privileges to oversee all publications, perform global deletions, manage user accounts, reset credentials, and inspect author-specific collaboration networks.

| Admin Secure Access | Global Publication Management |
| :---: | :---: |
| ![Admin Login](docs/screenshots/14-admin-login.png) | ![Manage Publications](docs/screenshots/15-admin-manage-publications.png) |

| User Account & Password Management | Author Analytics & Co-author Graphs |
| :---: | :---: |
| ![User Management](docs/screenshots/16-admin-user-management.png) | ![Author Analytics](docs/screenshots/17-admin-author-analytics.png) |

| Admin Dashboard Overview |
| :---: |
| ![Admin Dashboard](docs/screenshots/18-admin-analytics-dashboard.png) |

---

## 📁 Project Directory Structure

```
DBMS_proj/
├── backend/                              # Spring Boot Java Application
│   ├── pom.xml                           # Maven Dependencies & Configuration
│   └── src/
│       └── main/
│           ├── java/com/rpmas/
│           │   ├── ResearchPublicationManagementApplication.java
│           │   ├── DataInitializer.java  # Schema validation & sequence syncer
│           │   ├── config/               # CORS & security configuration
│           │   ├── controller/           # REST endpoints (Analytics, Auth, etc.)
│           │   ├── dto/                  # Request & Response records
│           │   ├── model/                # Application models (AppUser)
│           │   ├── repository/           # JdbcTemplate repositories
│           │   └── service/              # Business logic & PL/SQL runners
│           └── resources/
│               └── application.properties# Oracle DB connection configurations
├── frontend/                             # React 18 Single-Page Application
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── api/                          # REST API Client (Fetch wrappers)
│       ├── components/                   # UI Components (Charts, Grids, Modals)
│       ├── context/                      # AuthContext (Token authentication)
│       ├── pages/                        # Views (Dashboard, Analytics, Profile)
│       └── styles/                       # Global theme styles
├── sql/                                  # Oracle SQL Database Scripts
│   ├── 00_run_all.sql                    # Master schema & seed executor
│   ├── 01_schema.sql                     # Table schemas, constraints, sequences
│   ├── 02_indexes.sql                    # Performance B-Tree indexes
│   ├── 03_seed_data.sql                  # Comprehensive sample dataset
│   ├── 04_views.sql                      # Analytical views
│   ├── 05_procedures.sql                 # PL/SQL package & procedures
│   ├── 06_triggers.sql                   # Integrity triggers
│   ├── 07_analytics_queries.sql          # Test SQL queries
│   ├── 08_auth_schema.sql                # Authentication table & admin user
│   ├── 09_rbac_schema.sql                # User-Author linkage & status
│   └── drop_app.sql                      # Teardown script for clean reset
├── docs/                                 # Documentation & Reports
│   ├── REPORT.md                         # Detailed project report
│   ├── RUNBOOK.md                        # Quick setup & evaluation runbook
│   ├── ER_DIAGRAM.md                     # Entity-relationship documentation
│   └── screenshots/                      # UI screenshots used in the report
└── README.md                             # Project overview & documentation
```

---

## 🚀 Getting Started & Installation Guide

### Prerequisites

- **Java Development Kit (JDK):** Version 21 or higher
- **Apache Maven:** Version 3.8+
- **Node.js:** Version 18+ and `npm`
- **Oracle Database:** 21c XE (Express Edition) or Enterprise Edition

---

### 1. Oracle Database Setup

1. Open your terminal or SQL client (SQL*Plus, SQL Developer, DBeaver) and connect as your Oracle database administrator:
   ```bash
   sqlplus system/dbs123@localhost:1521/XEPDB1
   ```
2. Navigate to the `sql/` directory and execute the master initialization script:
   ```bash
   cd sql
   sqlplus system/dbs123@localhost:1521/XEPDB1 "@00_run_all.sql"
   ```
   *(This builds all tables, sequences, indexes, views, PL/SQL packages, triggers, and populates the sample seed dataset).*

---

### 2. Backend Setup & Startup

1. Open [`backend/src/main/resources/application.properties`](backend/src/main/resources/application.properties) and verify your Oracle credentials:
   ```properties
   spring.datasource.url=jdbc:oracle:thin:@localhost:1521/XEPDB1
   spring.datasource.username=system
   spring.datasource.password=dbs123
   server.port=8080
   ```
2. Navigate to the `backend/` directory and run the Spring Boot application:
   ```bash
   cd backend
   mvn spring-boot:run
   ```
3. Verify the backend is up and running by visiting `http://localhost:8080/api/analytics/summary`.

---

### 3. Frontend Setup & Startup

1. Navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open the application in your browser at **`http://localhost:5173/`**.

---

## 🔑 Default Login Credentials

| Role | Username | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **System Administrator** | `admin` | `admin123` | Full access: User management, account deletion, global publication oversight, and system analytics. |
| **Sample Author** | *(Register via Signup)* | *(Chosen during signup)* | Author dashboard, add publications, profile updates, co-author approvals. |

---

## 📜 SQL Script Inventory

| Script | Purpose |
| :--- | :--- |
| [`sql/00_run_all.sql`](sql/00_run_all.sql) | Master execution script that runs all schema, indexing, procedure, trigger, and seed scripts. |
| [`sql/01_schema.sql`](sql/01_schema.sql) | Creates all normalized tables, check constraints, foreign keys, and primary key sequences. |
| [`sql/02_indexes.sql`](sql/02_indexes.sql) | Creates performance B-Tree indexes for fast foreign key lookups and sorting. |
| [`sql/03_seed_data.sql`](sql/03_seed_data.sql) | Inserts sample institutions, authors, affiliations, publications, keywords, and citations. |
| [`sql/04_views.sql`](sql/04_views.sql) | Defines analytical views (`vw_top_cited_publications`, `vw_author_impact_metrics`, etc.). |
| [`sql/05_procedures.sql`](sql/05_procedures.sql) | Creates the `publication_analytics_pkg` PL/SQL package and cursor-based procedures. |
| [`sql/06_triggers.sql`](sql/06_triggers.sql) | Defines integrity triggers for citation count sync, affiliation date validation, and self-citation prevention. |
| [`sql/07_analytics_queries.sql`](sql/07_analytics_queries.sql) | Standalone verification queries for analytics testing in SQL*Plus. |
| [`sql/08_auth_schema.sql`](sql/08_auth_schema.sql) | Creates the `APP_USER` table and registers the default admin account. |
| [`sql/09_rbac_schema.sql`](sql/09_rbac_schema.sql) | Links user accounts to author identities and adds the authorship approval status column. |
| [`sql/drop_app.sql`](sql/drop_app.sql) | Cleans and resets the entire schema by dropping all application tables, views, and sequences. |

---

## 👨‍💻 Author & Academic Information

- **Student Name:** Rishwanth J V K
- **Registration Number:** 240905712
- **Course:** CSE - Database Systems Laboratory (DBSL)
- **Repository:** [https://github.com/RishwanthJVK/PubDump.git](https://github.com/RishwanthJVK/PubDump.git)
