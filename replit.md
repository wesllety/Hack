# YouTube Comment Extractor

## Overview

This is a full-stack web application that extracts and analyzes YouTube video comments. Users can input YouTube video URLs, extract comments with advanced filtering options, and view analytics. The application provides a comprehensive comment management system with features like sorting, filtering, searching, and data export capabilities.

## Recent Changes

### August 21, 2025
- ✅ Sistema completo de extração de comentários implementado e funcionando
- ✅ Interface totalmente em português brasileiro  
- ✅ Problema de cache do React Query resolvido - comentários agora carregam automaticamente após extração
- ✅ Filtros de ordenação, busca e exportação funcionando perfeitamente
- ✅ Analytics em tempo real implementado
- ✅ Sistema testado e validado com múltiplos vídeos
- ✅ Aplicação pronta para uso em produção

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Radix UI components with shadcn/ui design system
- **Styling**: Tailwind CSS with custom YouTube-themed color scheme
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API endpoints for video extraction, comment management, and analytics
- **Storage Interface**: Abstracted storage layer with in-memory implementation (MemStorage)
- **Development**: Hot reload with Vite middleware integration

### Database Schema
- **Videos Table**: Stores YouTube video metadata including title, channel, statistics, and thumbnails
- **Comments Table**: Stores comment data with author info, text content, likes, and reply relationships
- **Extraction Jobs Table**: Tracks background comment extraction processes with status and progress

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL support
- **Database**: Configured for PostgreSQL with Neon serverless database
- **Migrations**: Database schema versioning through Drizzle Kit
- **Type Safety**: Full type safety between database schema and application code through Drizzle Zod integration

### API Endpoints Structure
- **Video Operations**: Extract video info, get video details, update video metadata
- **Comment Operations**: Paginated comment retrieval with sorting, filtering, and search capabilities
- **Job Management**: Background job tracking for comment extraction processes
- **Analytics**: Comment statistics and aggregation endpoints
- **Export**: Data export functionality in CSV and JSON formats

## External Dependencies

### YouTube API Integration
- **Service**: YouTube Data API v3 for video metadata and comment extraction
- **Authentication**: API key-based authentication
- **Rate Limiting**: Built-in handling for YouTube API quotas and limits

### Database Services
- **Primary Database**: Neon PostgreSQL serverless database
- **Connection**: @neondatabase/serverless for optimized serverless connections
- **Development**: In-memory storage fallback for development environments

### UI Component Libraries
- **Design System**: Radix UI primitives for accessible, unstyled components
- **Icons**: Lucide React for consistent iconography
- **Styling**: Tailwind CSS with PostCSS processing
- **Date Handling**: date-fns for date formatting and manipulation

### Development Tools
- **Build System**: Vite for fast development and optimized production builds
- **Type Checking**: TypeScript with strict configuration
- **Code Quality**: ESBuild for fast bundling and transpilation
- **Development Server**: Express with Vite middleware for seamless development experience

### Deployment Considerations
- **Environment Variables**: YouTube API key configuration
- **Database URL**: PostgreSQL connection string management
- **Build Process**: Separate client and server build processes
- **Asset Handling**: Vite-based asset optimization and bundling