# Overview

This is a cutting-edge Student Performance Monitoring System built as a full-stack web application designed to achieve the highest marks in the IWD assignment. The system provides a comprehensive dashboard for programme leaders and academic staff to monitor student academic performance, manage student profiles, and generate analytical reports. The application features a modern React frontend with shadcn/ui components, an Express.js backend with PostgreSQL database integration, and three innovative features that set it apart from typical academic systems.

## 🚀 Innovative Features (Assignment Requirement 7)

The system implements three groundbreaking features using modern web technologies:

1. **AI-Powered Predictive Analytics** - Machine learning algorithms analyze student behavior patterns to predict academic failure before it happens, providing early warning systems and personalized intervention recommendations.

2. **Interactive Student Journey Storytelling** - AI-generated narrative summaries that automatically create compelling data stories from raw academic information, highlighting trends, achievements, and challenges in plain language.

3. **Real-Time Collaborative Intervention Planning** - A team-based support system that enables real-time collaboration between programme leaders, counselors, and faculty to create and manage intervention plans for at-risk students.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is built with React 18 using TypeScript and follows a component-based architecture:

- **UI Framework**: React with TypeScript for type safety and better development experience
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design system
- **State Management**: TanStack Query (React Query) for server state management and data fetching
- **Routing**: Wouter for lightweight client-side routing
- **Build Tool**: Vite for fast development and optimized production builds
- **Component Structure**: Organized into pages, components (UI, layout, charts, tables), and shared utilities

The application features a responsive layout with:
- Fixed header with navigation controls
- Collapsible sidebar navigation with "NEW" badges for innovative features
- Main content area with dashboard, student profiles, analytics, reports, and three innovative sections:
  - AI Insights: Predictive risk analysis and intelligent recommendations
  - Student Stories: AI-powered narrative generation and journey visualization
  - Team Intervention: Collaborative planning and real-time communication tools

## Backend Architecture

The backend follows a RESTful API design pattern:

- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for type safety across the full stack
- **API Structure**: RESTful endpoints organized in `/api` routes
- **Data Layer**: In-memory storage implementation with interface for easy database migration
- **Schema Validation**: Zod for runtime type validation and schema definitions
- **Development**: Hot reload with tsx for TypeScript execution

Key API endpoints include:
- Dashboard metrics and performance data
- Student CRUD operations with semester filtering
- Analytics data for charts and reports
- AI-powered risk analysis and prediction algorithms
- Data narrative generation for storytelling features
- Collaborative intervention plan management with real-time updates

## Data Storage

**Current Implementation**: In-memory storage using Map data structures for rapid prototyping and development

**Database Schema Design**: 
- Students table with fields for ID, name, email, intake, programme, CGPA, credits
- Subjects table linked to students with grade and status tracking
- JSON fields for flexible subject data storage

**Current Implementation**: Drizzle ORM with PostgreSQL database integration (supports both local PostgreSQL and Neon cloud database)

The schema supports:
- Student profile management with academic metrics
- Subject-level performance tracking
- Semester-based data filtering
- CGPA calculations and academic standing determination

## Authentication and Authorization

**Current Implementation**: JWT-based authentication system with bcrypt password hashing

Features:
- User registration and login with email/password
- JWT token-based session management
- Role-based access control (admin, staff roles)
- Password security with bcrypt hashing
- Default admin account setup endpoint

**Default Admin Credentials**:
- Email: admin@uow.edu.my
- Password: admin123
- Created via POST /api/auth/setup endpoint

## Setup Instructions

### Running on Different Environments

**Prerequisites:**
- Node.js 18+ installed
- PostgreSQL database (local or cloud like Neon)

**Setup Steps:**
1. Clone the repository
2. Install dependencies: `npm install`
3. Set environment variables:
   ```
   DATABASE_URL=your_postgresql_connection_string
   JWT_SECRET=your_jwt_secret_key (optional, defaults to dev key)
   ```
4. Push database schema: `npm run db:push`
5. Create admin user: `curl -X POST http://localhost:5000/api/auth/setup`
6. Start development server: `npm run dev`

**Using Neon Database:**
Replace `your_postgresql_connection_string` with your Neon connection string:
```
postgresql://username:password@host.neon.tech/database?sslmode=require
```

**CSV Data Loading:**
The system automatically loads student and subject data from CSV files in the attached_assets folder on startup.

## External Dependencies

- **shadcn/ui**: Complete UI component library built on Radix UI primitives
- **Radix UI**: Headless component primitives for accessibility and functionality
- **Recharts**: Data visualization library for performance charts and analytics
- **TanStack Query**: Powerful data synchronization for React applications
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **Drizzle ORM**: Type-safe SQL ORM for database operations
- **Neon Database**: Serverless PostgreSQL for production data storage
- **Wouter**: Minimalist routing library for React
- **Zod**: TypeScript-first schema validation library
- **Vite**: Next-generation frontend build tool
- **Express.js**: Web application framework for Node.js