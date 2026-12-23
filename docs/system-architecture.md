# AI Code Review Assistant – System Architecture

## 1. Introduction

This document describes the system architecture of the AI Code Review Assistant.

The application follows a layered architecture using React.js, Spring Boot, PostgreSQL, and AI-powered code analysis services.

The architecture separates frontend presentation, backend business logic, static code analysis, AI integration, and database persistence.

## 2. High-Level Architecture

The application consists of the following major components:

1. Frontend Application – React.js and Tailwind CSS.
2. Backend Application – Spring Boot REST APIs.
3. Authentication Layer – Spring Security and JWT.
4. Code Processing Engine – File upload and source code processing.
5. Static Analysis Engine – Checkstyle, PMD, and SpotBugs.
6. AI Review Engine – OpenAI API integration.
7. Database Layer – PostgreSQL using Spring Data JPA and Hibernate.
8. Reporting Engine – PDF, HTML, and Markdown report generation.

## 3. System Architecture Diagram

```mermaid
flowchart TD
    U[User]

    U --> FE[React.js Frontend]
    FE --> API[Spring Boot REST API]

    API --> SEC[Spring Security + JWT]
    SEC --> AUTH[Authentication Service]

    API --> FS[File Processing Service]
    FS --> SA[Static Analysis Engine]

    SA --> CS[Checkstyle]
    SA --> PMD[PMD]
    SA --> SB[SpotBugs]

    CS --> MERGE[Analysis Result Processor]
    PMD --> MERGE
    SB --> MERGE

    MERGE --> AI[AI Review Service]
    AI --> LLM[OpenAI API]

    MERGE --> DB[(PostgreSQL)]
    AI --> DB

    DB --> DASH[Review Dashboard]
    DASH --> REPORT[Report Generator]
    REPORT --> OUT[PDF / HTML / Markdown]
```

## 4. Frontend Architecture

Technology:
- React.js
- Tailwind CSS

Frontend responsibilities:

- User registration and login.
- Dashboard management.
- Java source code submission.
- ZIP project upload.
- Code editor interface.
- Review result visualization.
- Review history management.
- Report downloads.

The frontend communicates with the backend through REST APIs using HTTP requests and JSON responses.

## 5. Backend Architecture

Technology:
- Java
- Spring Boot
- Spring Web
- Spring Data JPA
- Spring Security

The backend follows a layered architecture.

### 5.1 Controller Layer

Responsible for:
- Handling HTTP requests.
- Validating incoming requests.
- Returning API responses.

### 5.2 Service Layer

Responsible for:
- Business logic.
- File processing.
- Static code analysis.
- AI integration.
- Report generation.

### 5.3 Repository Layer

Responsible for:
- Database operations.
- Saving review information.
- Retrieving project history.
- Managing review findings.

### 5.4 Entity Layer

Contains database entities representing users, projects, reviews, and review findings.

### 5.5 DTO Layer

Handles data transfer between the frontend and backend.

## 6. Authentication Architecture

The application uses Spring Security with JWT authentication.

Authentication workflow:

1. User submits login credentials.
2. Backend validates credentials.
3. Spring Security authenticates the user.
4. JWT token is generated.
5. Frontend receives the authentication response.
6. Subsequent protected API requests include the JWT token.
7. Backend validates the token before granting access.

Passwords are stored using BCrypt hashing.

## 7. Code Processing Architecture

The code processing engine handles submitted source files and ZIP projects.

Processing workflow:

1. Receive uploaded files.
2. Validate file types and file sizes.
3. Extract ZIP project contents when applicable.
4. Identify supported source code files.
5. Ignore unsupported files and dependency/build folders.
6. Prepare source files for static analysis.
7. Forward analysis results to the AI review service.

Uploaded code will not be directly executed on the application server.

## 8. Static Code Analysis Architecture

The application integrates three static analysis tools.

### Checkstyle
Used for:
- Coding standards.
- Naming conventions.
- Formatting violations.

### PMD
Used for:
- Code smells.
- Unused variables.
- Poor coding practices.
- Potential design problems.

### SpotBugs
Used for:
- Potential programming bugs.
- Common Java coding mistakes.
- Security-related warnings.

The analysis results are normalized into a common finding structure.

## 9. AI Review Architecture

The AI Review Service integrates an external Large Language Model through the OpenAI API.

The service receives:
- Relevant source code.
- Static analysis findings.
- Project context.

The AI generates:
- Bug explanations.
- Code improvement suggestions.
- Performance recommendations.
- Security recommendations.
- Refactoring suggestions.
- Coding best practices.

AI responses are processed into structured results before being stored in PostgreSQL.

## 10. Database Architecture

PostgreSQL is used as the primary relational database.

The initial database entities include:

- Users
- Projects
- Reviews
- Review Findings

An additional Project Files entity supports multiple source files within a project.

Spring Data JPA and Hibernate manage database persistence and entity relationships.

## 11. Reporting Architecture

The reporting service combines static analysis and AI review results.

Supported report formats:

- PDF
- HTML
- Markdown

Users can view detailed findings and export review reports.

## 12. Security Considerations

The application follows these security practices:

- JWT-based authentication.
- BCrypt password hashing.
- Role-based authorization where required.
- File type and