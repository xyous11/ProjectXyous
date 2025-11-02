# Xyous Service Hub

## Overview

Xyous Service Hub is a real-time service platform connecting clients with two expert admins (Xyous and ZVX). The application features a glassmorphism design inspired by iOS 26, with real-time WebSocket communication, browser notifications, and session-based admin authentication. Clients can submit service requests and receive instant updates, while admins manage requests through a dedicated dashboard.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript using Vite as the build tool
- Client-side routing implemented with Wouter (lightweight alternative to React Router)
- Path aliases configured for clean imports: `@/` for client code, `@shared/` for shared schemas

**UI Component System**
- Radix UI primitives for accessible, unstyled components
- Shadcn/ui component library with "new-york" style variant
- Custom glassmorphism design system with CSS variables for theming
- Tailwind CSS for utility-first styling with custom design tokens

**State Management**
- TanStack Query (React Query) for server state management, caching, and real-time data synchronization
- React Context API for global state (language preferences, admin authentication)
- Session storage for persisting admin authentication tokens

**Real-Time Communication**
- WebSocket connection for bidirectional real-time updates
- Custom hooks (`useWebSocket`, `useAdminWebSocket`) encapsulate connection logic
- Automatic reconnection handling with exponential backoff
- Browser Notification API integration for push notifications

**Internationalization**
- Custom i18n system supporting English and Arabic
- Language context provider with persistent storage in localStorage
- RTL (right-to-left) support for Arabic language
- Translation keys structured by feature area

### Backend Architecture

**Server Framework**
- Express.js with TypeScript running on Node.js
- ESM (ECMAScript Modules) throughout the codebase
- Custom Vite middleware integration for development hot-reload

**WebSocket Server**
- WS library for WebSocket implementation alongside HTTP server
- Event-driven architecture with message types: `admin_login`, `heartbeat`, `new_request`, `request_updated`
- Broadcast system for real-time updates to all connected clients
- Admin session tracking with heartbeat mechanism

**Authentication & Session Management**
- Token-based admin authentication using cryptographically secure random tokens (32-byte hex)
- Session storage with expiration timestamps
- Middleware-based route protection (`requireAdmin`)
- Session tokens transmitted via custom `X-Admin-Session` header

**API Design**
- RESTful endpoints for CRUD operations on service requests
- Dedicated admin endpoints (`/api/admin/login`, `/api/admin/status`)
- Request validation using Zod schemas
- Structured JSON responses with success/error patterns

### Data Storage Solutions

**Database**
- PostgreSQL via Neon serverless driver (`@neondatabase/serverless`)
- Drizzle ORM for type-safe database queries and migrations
- Schema-first approach with TypeScript types generated from database schema

**Schema Design**
- `service_requests`: Client service requests with status tracking, pricing, and admin responses
- `admin_sessions`: Online/offline status and heartbeat timestamps for admins

**In-Memory Fallback**
- `MemStorage` class implements same interface as database storage
- Used for development/testing without database dependency
- Maintains state in JavaScript Maps with identical API surface

**Data Validation**
- Drizzle-Zod integration generates Zod schemas from database tables
- Client and server share validation schemas via `@shared/schema.ts`
- Runtime type checking on API boundaries

### Design System

**Glassmorphism Theme**
- Dark grey gradient backgrounds (#1a1a1f to #0f0f14)
- Light blue galaxy accents (#4a90ff to #6db3ff gradients)
- Frosted glass effects using backdrop-blur with transparent backgrounds
- Custom CSS classes: `glass`, `glass-hover`, `hover-elevate`, `active-elevate-2`

**Animation System**
- Custom animations: `pulse-glow`, `fade-in`, `slide-up`, `scale-in`
- Smooth transitions on interactive elements
- CSS-based animations with configurable delays for staggered effects

**Typography**
- Primary fonts: SF Pro Display with fallbacks to Inter/Poppins (Google Fonts)
- Arabic support: Tajawal and Cairo fonts
- Hierarchical font sizes from 14px labels to 72px hero headlines

## External Dependencies

### Third-Party Services
- **Neon Database**: Serverless PostgreSQL hosting
- **Google Fonts**: Web font delivery (Inter, Poppins, Cairo, Tajawal)

### Key NPM Packages

**React Ecosystem**
- `react` & `react-dom`: Core UI framework
- `@tanstack/react-query`: Server state management
- `react-hook-form`: Form state and validation
- `wouter`: Lightweight client-side routing

**UI Components**
- `@radix-ui/*`: 20+ accessible component primitives (dialogs, dropdowns, popovers, etc.)
- `cmdk`: Command palette component
- `embla-carousel-react`: Touch-friendly carousels
- `lucide-react`: Icon library

**Database & Validation**
- `drizzle-orm`: Type-safe ORM
- `drizzle-kit`: Migration toolkit
- `drizzle-zod`: Schema-to-Zod converter
- `zod`: Runtime type validation
- `@neondatabase/serverless`: PostgreSQL driver

**Backend**
- `express`: Web server framework
- `ws`: WebSocket implementation
- `connect-pg-simple`: PostgreSQL session store

**Development Tools**
- `vite`: Build tool and dev server
- `@vitejs/plugin-react`: React Fast Refresh
- `typescript`: Type system
- `tailwindcss`: Utility CSS framework
- `postcss` & `autoprefixer`: CSS processing
- `tsx`: TypeScript execution for Node.js

**Utilities**
- `class-variance-authority`: Variant-based className builder
- `clsx` & `tailwind-merge`: Conditional className utilities
- `date-fns`: Date formatting and manipulation
- `nanoid`: Unique ID generation