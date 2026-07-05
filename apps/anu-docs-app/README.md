# AnuDocs Microservices

This project is a full-fledged document editing platform with a microservices architecture.

## Architecture

- **Frontend**: React + Vite + Tiptap (Rich Text Editor)
- **API Gateway / Frontend Server**: Node.js + Express (Proxies to Java Backend)
- **Backend Service**: Spring Boot (Java 21) + Spring Data JPA
- **Database**: PostgreSQL

## Local Development (Docker)

To run the entire stack locally, ensure you have Docker and Docker Compose installed, then run:

```bash
docker-compose up --build
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8080

## Features

- **Rich Text Editing**: Google Docs-like experience using Tiptap.
- **Auto-save**: Documents are automatically saved every 5 seconds if changes are detected.
- **Document Management**: Create, Rename, Delete, Star, and View Recent documents.
- **Microservices**: Separate frontend and backend services for scalability.
- **PostgreSQL**: Persistent storage for all document data.

## Authentication

Authentication is currently omitted as per requirements (to be implemented via Keycloak).

## Auto-save Webhooks

The frontend editor triggers a `PUT` request to `/api/documents/:id` with the updated content. The backend handles this as a persistent save operation.
