# AI-Powered Job Application Assistant

A full-stack SaaS application that helps job seekers optimize their applications using AI.

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: NestJS, TypeScript, TypeORM, PostgreSQL
- **AI Service**: Python, FastAPI, CrewAI, OpenAI
- **Infrastructure**: Docker, RabbitMQ, Redis

## Project Structure

```
ia-job-seekers/
├── backend-api/          # NestJS backend API
├── frontend/             # Next.js frontend
├── ai-service/          # Python AI service with CrewAI
├── docker-compose.yml   # Docker services configuration
└── .env                 # Environment variables
```

## Getting Started

### Prerequisites

- Node.js 20+ and npm
- Python 3.11+
- Docker and Docker Compose
- OpenAI API key

### Setup

1. **Clone the repository and navigate to the project directory**

2. **Create environment file**
   ```bash
   cp .env.example .env
   ```

3. **Update the .env file**
   - Add your OpenAI API key
   - Update JWT secrets (for production)

4. **Start infrastructure services**
   ```bash
   docker-compose up -d postgres rabbitmq redis
   ```

5. **Install backend dependencies**
   ```bash
   cd backend-api
   npm install
   ```

6. **Run database migrations**
   ```bash
   npm run migration:run
   ```

7. **Start the backend**
   ```bash
   npm run start:dev
   ```
   The backend will be available at http://localhost:4000

8. **Install frontend dependencies** (in a new terminal)
   ```bash
   cd frontend
   npm install
   ```

9. **Start the frontend**
   ```bash
   npm run dev
   ```
   The frontend will be available at http://localhost:3000

10. **Set up Python AI service** (in a new terminal)
    ```bash
    cd ai-service
    python -m venv venv
    source venv/bin/activate  # On Windows: venv\Scripts\activate
    pip install -r requirements.txt
    ```

11. **Start the AI service**
    ```bash
    python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
    ```
    The AI service will be available at http://localhost:8000

## Using Docker Compose (All Services)

To run all services with Docker:

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down
```

**Note**: You'll need to install dependencies first before running with Docker.

## API Documentation

- Backend API: http://localhost:4000/api
- Backend Health: http://localhost:4000/api/health
- AI Service: http://localhost:8000
- RabbitMQ Management: http://localhost:15672 (admin/admin)

## Phase 1: Completed Features

✅ Project infrastructure with Docker Compose
✅ PostgreSQL, RabbitMQ, Redis setup
✅ NestJS backend with TypeORM
✅ User authentication (JWT + Refresh Tokens)
✅ Next.js frontend with Tailwind CSS
✅ Login and Register pages
✅ Protected dashboard with sidebar navigation
✅ Python AI service foundation

## Next Steps (Phase 2)

- CV upload and management
- PDF/DOCX parsing
- AI-powered CV analysis
- Real-time notifications with WebSockets

## Development Commands

### Backend (NestJS)
```bash
npm run start:dev     # Start development server
npm run build         # Build for production
npm run test          # Run tests
npm run lint          # Lint code
```

### Frontend (Next.js)
```bash
npm run dev           # Start development server
npm run build         # Build for production
npm run start         # Start production server
npm run lint          # Lint code
```

### AI Service (Python)
```bash
uvicorn app.main:app --reload  # Start development server
```

## License

MIT
