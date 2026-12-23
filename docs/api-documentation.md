# AI Code Review Assistant – API Documentation

## 1. Introduction

This document defines the REST API endpoints for the AI Code Review Assistant.

The backend is developed using Spring Boot and exposes REST APIs consumed by the React.js frontend.

Base URL (local): `http://localhost:8080/api`

Content Type: `application/json`

Authentication: JWT Bearer Token for protected endpoints.

## 2. Authentication APIs

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | /auth/register | Register user | Public |
| POST | /auth/login | Login user | Public |
| POST | /auth/refresh | Refresh access token | Refresh token |
| POST | /auth/logout | Logout user | Required |
| POST | /auth/forgot-password | Request password reset | Public |
| POST | /auth/reset-password | Reset password | Reset token |

### Register Request

`POST /auth/register`

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "StrongPassword123"
}
```

### Login Request

`POST /auth/login`

```json
{
  "email": "john@example.com",
  "password": "StrongPassword123"
}
```

## 3. User Profile APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /users/me | Get current user |
| PUT | /users/me | Update profile |
| DELETE | /users/me | Delete account |

All endpoints require authentication.

## 4. Project Management APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /projects | Create project |
| GET | /projects | Get user's projects |
| GET | /projects/{projectId} | Get project details |
| DELETE | /projects/{projectId} | Delete project |

### Create Project Request

`POST /projects`

```json
{
  "projectName": "Student Management System",
  "uploadType": "JAVA_PROJECT"
}
```

## 5. Code Upload APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /projects/{projectId}/files | Upload source files |
| POST | /projects/upload-zip | Upload ZIP project |
| GET | /projects/{projectId}/files | List project files |
| DELETE | /projects/{projectId}/files/{fileId} | Delete project file |

Content Type: `multipart/form