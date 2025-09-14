# Overview

This is a comprehensive beverage management system built in TypeScript using modern full-stack technologies. The application is designed for managing drink inventory, customer relationships, supplier information, orders, and point-of-sale (POS) operations. It serves as a complete business management solution for beverage distribution companies, supporting both wholesale and retail operations with export capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is built using React with TypeScript and follows a modern component-based architecture:

- **Framework**: React 18 with TypeScript for type safety
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **UI Components**: Radix UI primitives with custom styling via shadcn/ui

The frontend is organized into distinct modules:
- Pages for different business functions (Dashboard, Products, Inventory, Customers, etc.)
- Reusable components with proper separation of concerns
- Form components with validation schemas
- Layout components for consistent navigation

## Backend Architecture

The backend follows a RESTful API design using Express.js:

- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM for type-safe database operations
- **API Design**: RESTful endpoints organized by business domain
- **Storage Layer**: Abstracted storage interface for clean separation of concerns
- **Validation**: Zod schemas shared between frontend and backend

The backend is structured with:
- Route handlers organized by business domain
- Storage layer abstraction for database operations
- Shared schema definitions for type consistency

## Database Design

The system uses PostgreSQL with a comprehensive schema designed for beverage management:

- **Products**: Detailed product information including type, brand, volume, barcodes, and supplier relationships
- **Inventory**: Real-time stock tracking with movements and alerts
- **Customers**: Support for both individual (PF) and business (PJ) customers with fiscal data
- **Suppliers**: Complete supplier management with payment terms
- **Orders**: Multi-channel order management (wholesale, retail, export)
- **Users**: Basic user management structure
- **Pricing**: Flexible pricing system for different customer channels

Key design decisions:
- PostgreSQL enums for standardized categorical data
- JSONB fields for flexible address and fiscal data storage
- UUID primary keys for scalability
- Proper foreign key relationships for data integrity

## Development and Build System

- **Build Tool**: Vite for fast development and optimized production builds
- **Development**: Hot module replacement and development server
- **TypeScript**: Strict type checking across the entire codebase
- **Package Management**: npm with lockfile for dependency consistency

## External Dependencies

- **Database**: Neon PostgreSQL (serverless PostgreSQL platform)
- **Database Driver**: @neondatabase/serverless for connection pooling and serverless compatibility
- **UI Framework**: Extensive Radix UI component library for accessible UI primitives
- **Validation**: Zod for runtime type validation and schema definition
- **Styling**: Tailwind CSS for utility-first styling approach
- **Icons**: Lucide React for consistent iconography
- **Development Tools**: Replit-specific plugins for development environment integration

The architecture prioritizes type safety, developer experience, and scalability while maintaining clean separation of concerns between frontend, backend, and database layers. The system is designed to handle complex beverage distribution workflows including inventory management, multi-channel sales, and regulatory compliance features.