# AI Code Review Assistant – Database Design

## 1. Introduction

This document describes the relational database design of the AI Code Review Assistant.

The application uses PostgreSQL as its primary database and Spring Data JPA with Hibernate for ORM and database persistence.

The database is designed to store user information, uploaded projects, source files, code reviews, and individual review findings.

## 2. Database Technology

| Property | Value |
|---|---|
| Database | PostgreSQL |
| ORM | Hibernate |
| Persistence Framework | Spring Data JPA |
| Primary Key Strategy | Generated Identity |
| Naming Convention | snake_case |
| Character Encoding | UTF-8 |

## 3. Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ PROJECTS : owns
    PROJECTS ||--o{ PROJECT_FILES : contains
    PROJECTS ||--o{ REVIEWS : receives
    REVIEWS ||--o{ REVIEW_FINDINGS : contains

    USERS {
        BIGINT id PK
        VARCHAR name
        VARCHAR email UK
        VARCHAR password
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    PROJECTS {
        BIGINT id PK
        BIGINT user_id FK
        VARCHAR project_name
        VARCHAR upload_type
        VARCHAR status
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    PROJECT_FILES {
        BIGINT id PK
        BIGINT project_id FK
        VARCHAR file_name
        VARCHAR file_path
        VARCHAR language
        BIGINT file_size
        TIMESTAMP created_at
    }

    REVIEWS {
        BIGINT id PK
        BIGINT project_id FK
        VARCHAR status
        DECIMAL review_score
        TEXT summary
        TIMESTAMP created_at
        TIMESTAMP completed_at
    }

    REVIEW_FINDINGS {
        BIGINT id PK
        BIGINT review_id FK
        VARCHAR severity
        VARCHAR category
        VARCHAR issue
        TEXT explanation
        TEXT suggestion
        VARCHAR file_name
        INT line_number
        TIMESTAMP created_at
    }
```

## 4. Table Definitions

### 4.1 Users Table

Stores registered user account information.

| Column | Data Type | Constraints |
|---|---|---|
| id | BIGINT | Primary Key, Identity |
| name | VARCHAR(100) | NOT NULL |
| email | VARCHAR(255) | UNIQUE, NOT NULL |
| password | VARCHAR(255) | NOT NULL |
| created_at | TIMESTAMP | NOT NULL |
| updated_at | TIMESTAMP | NOT NULL |

### 4.2 Projects Table

Stores uploaded project information.

| Column | Data Type | Constraints |
|---|---|---|
| id | BIGINT | Primary Key, Identity |
| user_id | BIGINT | Foreign Key, NOT NULL |
| project_name | VARCHAR(255) | NOT NULL |
| upload_type | VARCHAR(30) | NOT NULL |
| status | VARCHAR(30) | NOT NULL |
| created_at | TIMESTAMP | NOT NULL |
| updated_at | TIMESTAMP | NOT NULL |

Relationship: One user can own multiple projects.

### 4.3 Project Files Table

Stores individual files belonging to an uploaded project.

| Column | Data Type | Constraints |
|---|---|---|
| id | BIGINT | Primary Key, Identity |
| project_id | BIGINT | Foreign Key, NOT NULL |
| file_name | VARCHAR(255) | NOT NULL |
| file_path | VARCHAR(500) | NOT NULL |
| language | VARCHAR(50) | |
| file_size | BIGINT | |
| created_at | TIMESTAMP | NOT NULL |

Relationship: One project can contain multiple files.

### 4.4 Reviews Table

Stores code review execution details and summary.

| Column | Data Type | Constraints |
|---|---|---|
| id | BIGINT | Primary Key, Identity |
| project_id | BIGINT | Foreign Key, NOT NULL |
| status | VARCHAR(30) | NOT NULL |
| review_score | DECIMAL(5,2) | |
| summary | TEXT | |
| created_at | TIMESTAMP | NOT NULL |
| completed_at | TIMESTAMP | |

Relationship: One project can have multiple reviews.

### 4.5 Review Findings Table

Stores individual code review issues and recommendations.

| Column | Data Type | Constraints |
|---|---|---|
| id | BIGINT | Primary Key, Identity |
| review_id | BIGINT | Foreign Key, NOT NULL |
| severity | VARCHAR(30) | NOT NULL |
| category | VARCHAR(50) | NOT NULL |
| issue | VARCHAR(500) | NOT NULL |
| explanation | TEXT | |
| suggestion | TEXT | |
| file_name | VARCHAR(255) | |
| line_number | INT | |
| created_at | TIMESTAMP | NOT NULL |

Relationship: One review can contain multiple findings.

## 5. Database Relationships

1. Users to Projects: One-to-Many.
2. Projects to Project Files: One-to-Many.
3. Projects to Reviews: One-to-Many.
4. Reviews to Review Findings: One-to-Many.

## 6. Important Constraints

- User email must be unique.
- Every project must belong to a valid user.
- Every project file must belong to a valid project.
- Every review must belong to a valid project.
- Every finding must belong to a valid review.
- Required fields must not contain NULL values.
- Review scores must remain within the defined application scoring range.
- Line numbers must be positive when provided.

## 7. Recommended Indexes

| Table | Column | Purpose |
|---|---|---|
| users | email | Faster login lookup |
| projects | user_id | User project listing |
| project_files | project_id | Project file retrieval |
| reviews | project_id | Review history |
| reviews | created_at | Chronological review retrieval |
| review_findings | review_id | Review finding retrieval |
| review_findings | severity | Severity filtering |

## 8. Data Management and Security

- Passwords are stored as BCrypt hashes.
- Database credentials are maintained outside source control.
- Users can access only their authorized projects and reviews.
- Foreign key constraints maintain referential integrity.
- Appropriate indexes improve query performance.
- Uploaded source files are stored separately from relational database records.

## 9. Future Database Enhancements

The database can be extended to support:

- Refresh token management.
- Multi-language project analysis.
- Team workspaces.
- Role-based administration.
- AI-generated unit test suggestions.
- Repository integration.
- Review analytics.

## 10. Conclusion

The database design provides a structured foundation for storing application users, projects, source files, code review executions, and review findings.

PostgreSQL and Spring Data JPA provide relational data management, entity relationships, and persistence support for the AI Code Review Assistant.