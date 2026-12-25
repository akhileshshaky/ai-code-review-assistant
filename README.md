# AI Code Review Assistant

An AI-powered Java Code Review Platform that combines static code analysis and Large Language Models (LLMs) to identify bugs, security vulnerabilities, performance issues, and code quality problems.

The platform helps developers improve Java code quality through automated analysis, intelligent recommendations, and actionable feedback.

## Project Overview

AI Code Review Assistant is designed to simplify Java code review by combining traditional static analysis tools with AI-powered code intelligence.

It uses Checkstyle, PMD, and SpotBugs for static analysis and Ollama with Qwen2.5-Coder for AI-powered code review.

## Key Features

### Implemented Features

- User registration and authentication.
- JWT-based secure authentication.
- Protected REST APIs.
- PostgreSQL database integration.
- Source code file upload with file type and file size validation
- Checkstyle integration.
- PMD integration.
- SpotBugs integration.
- Ollama local LLM integration.
- AI-powered code review API.
- Structured JSON review responses.
- Bug and runtime error identification.
- Basic security and performance analysis.
- Corrected code recommendations.

### Planned Enhancements

- Java-only file validation and ZIP project upload.
- Complete Java project and multi-file analysis.
- Combined static and AI analysis dashboard.
- Code smell detection and advanced refactoring.
- Function explanations and documentation generation.
- Review history and search.
- PDF code review reports.
- Online Java code editor.
- Production deployment.

## Technology Stack

### Backend
- Java 27
- Spring Boot 4.2.1
- Spring MVC
- Spring Security
- Spring Data JPA
- Hibernate
- Maven
- JWT Authentication

### Frontend
- React.js
- Vite
- Tailwind CSS
- React Router

### Database
- PostgreSQL 17

### AI Integration
- Ollama
- Qwen2.5-Coder 7B
- Ollama REST API
- Structured JSON responses

### Static Code Analysis
- Checkstyle 3.6.0
- PMD 7.27.0
- SpotBugs 4.10.5.0

### Development and Testing
- IntelliJ IDEA
- Postman
- Git
- GitHub

## Project Architecture

```text
ai-code-review-assistant/
│
├── config/
│   └── checkstyle/
│       └── checkstyle.xml
│
├── docs/
│   ├── api-documentation.md
│   ├── code-quality-analysis.md
│   ├── database-design.md
│   ├── development-roadmap.md
│   ├── project-overview.md
│   └── system-architecture.md
│
├── frontend/
│   └── React + Vite application
│
├── src/
│   ├── main/
│   │   ├── java/com/aicodereview/
│   │   │   ├── ai/
│   │   │   │   ├── controller/
│   │   │   │   ├── dto/
│   │   │   │   └── OllamaService.java
│   │   │   ├── config/
│   │   │   ├── security/
│   │   │   ├── entity/
│   │   │   ├── repository/
│   │   │   ├── service/
│   │   │   └── upload/
│   │   └── resources/
│   │       └── application.properties
│   │
│   └── test/
│
├── uploads/
├── pom.xml
└── README.md
```

## Getting Started

### Prerequisites

- Java 27
- Maven 3.10+
- PostgreSQL 17
- Node.js and npm
- Ollama

### 1. Clone Repository

```bash
git clone https://github.com/akhileshshaky/ai-code-review-assistant.git

cd ai-code-review-assistant
```

### 2. Database Setup

Create the PostgreSQL database:

```sql
CREATE DATABASE ai_code_review_db;
```

Configure environment variables:

```text
DB_PASSWORD=your_postgresql_password
JWT_SECRET=your_base64_encoded_jwt_secret
```

Never commit credentials or secrets to GitHub.

### 3. Start Ollama

Install Ollama and download the model:

```bash
ollama pull qwen2.5-coder:7b
```

Ensure Ollama is running at:

```text
http://localhost:11434
```

### 4. Run Backend

```bash
mvn clean install
mvn spring-boot:run
```

Backend URL:

```text
http://localhost:8080
```

### 5. Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## API Endpoints

Base URL: `http://localhost:8080`

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a user |
| POST | /api/auth/login | Authenticate user |
| GET | /api/auth/me | Get current user |
| POST | /api/files/upload | Upload source code |
| POST | /api/reviews/analyze | Analyze source code using AI |

Authentication is required for protected endpoints.

## Static Code Analysis

The project integrates three static analysis tools.

| Tool | Purpose |
|---|---|
| Checkstyle | Enforces Java coding standards |
| PMD | Detects code quality issues |
| SpotBugs | Identifies potential bugs |

Run analysis:

```bash
mvn checkstyle:check
mvn pmd:check
mvn spotbugs:check
```

Run complete verification:

```bash
mvn clean verify
```

## AI Code Review

The application uses Ollama with Qwen2.5-Coder 7B to review submitted source code.

The AI review currently provides:

- Bug and runtime error identification.
- Basic security analysis.
- Performance analysis.
- Code quality recommendations.
- Severity classification.
- Suggested fixes.
- Corrected code.
- Structured JSON output.

## Development Roadmap

| Module | Status |
|---|---|
| Project setup | Completed |
| Database integration | Completed |
| Authentication and JWT | Completed |
| Frontend foundation | Completed |
| Source code upload | Completed |
| Checkstyle | Completed |
| PMD | Completed |
| SpotBugs | Completed |
| Ollama integration | Completed |
| Structured AI review API | Completed |
| Java ZIP project processing | Planned |
| Combined analysis dashboard | Planned |
| Review history | Planned |
| PDF report generation | Planned |
| Online Java editor | Planned |
| Deployment | Planned |

## Future Enhancements

- Complete Java project analysis.
- Advanced AI-powered code review.
- Automated refactoring recommendations.
- Function-level explanations.
- Documentation generation.
- Review history and analytics.
- Downloadable PDF reports.
- Production deployment.

## Author

**Akhilesh Shakya**

GitHub: https://github.com/akhileshshaky

## License

This project is developed for educational and internship purposes.
