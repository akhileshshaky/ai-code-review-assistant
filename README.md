# AI Code Review Assistant

An AI-powered code review platform designed to analyze source code, identify potential issues, and help developers improve code quality, readability, and maintainability.

## Project Overview

AI Code Review Assistant aims to simplify the code review process by combining static code analysis tools with AI-powered code analysis.

The platform allows users to upload source code files and provides a foundation for automated code review and intelligent feedback.

## Key Features

- User registration and authentication.
- Secure login using JWT authentication.
- Protected application endpoints.
- Source code file upload.
- File type and file size validation.
- Static code analysis integration.
- AI-powered code review (planned).
- Review history and reporting (planned).

## Technology Stack

### Backend
- Java 27
- Spring Boot 4.2.1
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

### Code Quality Tools
- Checkstyle
- PMD 7.27.0
- SpotBugs 4.10.5.0

### Development Tools
- IntelliJ IDEA
- PostgreSQL
- Postman
- Git and GitHub

## Project Structure

```text
ai-code-review-assistant/
│
├── docs/
│   ├── api-documentation.md
│   ├── code-quality-analysis.md
│   ├── database-design.md
│   ├── development-roadmap.md
│   ├── project-overview.md
│   └── system-architecture.md
│
├── config/
│   └── checkstyle/
│       └── checkstyle.xml
│
├── frontend/
│   └── React + Vite application
│
├── src/
│   ├── main/
│   │   ├── java/
│   │   └── resources/
│   └── test/
│
├── uploads/
├── pom.xml
└── README.md
```

## Getting Started

### Prerequisites

Install the following before running the application:

- Java 27
- Maven 3.10+
- PostgreSQL 17
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/akhileshshaky/ai-code-review-assistant.git

cd ai-code-review-assistant
```

### 2. Database Configuration

Create a PostgreSQL database:

```sql
CREATE DATABASE ai_code_review_db;
```

Configure the following environment variables:

```text
DB_PASSWORD=your_postgresql_password
JWT_SECRET=your_base64_encoded_jwt_secret
```

Do not commit actual credentials or secrets to GitHub.

### 3. Run the Backend

From the project root:

```bash
mvn clean install
mvn spring-boot:run
```

Backend default address:

`http://localhost:8080`

### 4. Run the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend default address:

`http://localhost:5173`

## API Endpoints

Base URL: `http://localhost:8080`

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/auth/register` | Register a user | Public |
| POST | `/api/auth/login` | Authenticate user | Public |
| GET | `/api/auth/me` | Get logged-in user profile | Required |
| POST | `/api/files/upload` | Upload source code file | Required |

## Code Quality and Static Analysis

The project integrates three static code analysis tools.

| Tool | Purpose | Result |
|---|---|---|
| Checkstyle | Enforces coding standards | Passed |
| PMD | Detects code quality issues | 0 violations |
| SpotBugs | Detects potential bugs | 0 findings |

Run individual analysis commands:

```bash
mvn checkstyle:check
mvn pmd:check
mvn spotbugs:check
```

Run the complete verification lifecycle:

```bash
mvn clean verify
```

**Latest verification:** BUILD SUCCESS

## Documentation

Detailed project documentation is available in the `docs/` directory.

- [Project Overview](docs/project-overview.md)
- [System Architecture](docs/system-architecture.md)
- [Database Design](docs/database-design.md)
- [API Documentation](docs/api-documentation.md)
- [Development Roadmap](docs/development-roadmap.md)
- [Code Quality Analysis](docs/code-quality-analysis.md)

## Development Status

The project is being developed incrementally.

| Module | Status |
|---|---|
| Project setup | Completed |
| Database integration | Completed |
| User authentication | Completed |
| JWT security | Completed |
| Frontend authentication | Completed |
| Source code upload | Completed |
| Checkstyle integration | Completed |
| PMD integration | Completed |
| SpotBugs integration | Completed |
| AI-powered code review | Planned |
| Review dashboard | Planned |
| Report generation | Planned |
| Deployment | Planned |

## Future Enhancements

- AI-based code analysis and recommendations.
- Automated bug detection and explanations.
- Code quality scoring.
- Review history and search.
- Downloadable code review reports.
- Production deployment.

## Author

**Akhilesh Shakya**

GitHub: [@akhileshshaky](https://github.com/akhileshshaky)

## License

This project is currently developed for educational and internship purposes.