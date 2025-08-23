# Overview

This is a full-stack family learning and parental control web application called "myFamily by Telkom". The platform provides AI-powered educational features, content filtering, device management, and family analytics. Parents can monitor and control their children's digital activities while students can engage with educational content through quizzes and AI-powered learning recommendations.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Client-side routing with wouter for SPA functionality
- **State Management**: TanStack Query for server state and API caching
- **Styling**: Tailwind CSS with shadcn/ui component library using "new-york" style
- **UI Components**: Comprehensive Radix UI primitive collection for accessibility

## Backend Architecture
- **Framework**: Express.js with TypeScript in ESM format
- **Authentication**: Replit Auth with OpenID Connect integration and session-based authentication
- **Database ORM**: Drizzle ORM with PostgreSQL dialect and Neon serverless driver
- **API Design**: RESTful endpoints with consistent error handling and request logging
- **AI Integration**: OpenAI GPT-4o integration for quiz generation and content analysis

## Database Design
- **User Management**: Role-based system (parent, student, elderly) with family grouping
- **Content Filtering**: Rules-based system with AI-powered website analysis
- **Study Mode**: Configurable time-based restrictions with device management
- **Analytics**: Usage tracking and quiz attempt history for performance insights
- **Sessions**: PostgreSQL session store for secure authentication persistence

## Core Features
- **Family Dashboard**: Centralized control panel for parents with real-time device status
- **AI Learning Assistant**: Personalized quiz generation and educational recommendations
- **Content Filtering**: Automated website blocking with manual override capabilities
- **Study Mode**: Time-based internet restrictions during designated study hours
- **Analytics**: Detailed usage reports and learning progress tracking
- **Device Management**: Multi-device monitoring with online/offline status tracking

## Security & Data Flow
- **Authentication**: Mandatory Replit Auth integration with secure session management
- **Authorization**: Role-based access control with family-scoped data isolation
- **Data Validation**: Zod schema validation on both client and server
- **API Security**: CORS handling, request rate limiting, and comprehensive error handling

# External Dependencies

## Database & Storage
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle Kit**: Database migrations and schema management
- **connect-pg-simple**: PostgreSQL session store for Express sessions

## Authentication & AI Services
- **Replit Auth**: OAuth 2.0 / OpenID Connect authentication provider
- **OpenAI API**: GPT-4o model for educational content generation and analysis
- **Passport.js**: Authentication middleware with OpenID Connect strategy

## UI & Development Tools
- **shadcn/ui**: Pre-built accessible component library with Radix UI primitives
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Recharts**: Data visualization library for analytics dashboards
- **Vite**: Development server and build tool with hot module replacement

## Utilities & Validation
- **Zod**: Schema validation for type-safe data handling
- **date-fns**: Date manipulation and formatting utilities
- **TanStack Query**: Server state management with caching and synchronization
- **class-variance-authority**: Utility for managing component variants