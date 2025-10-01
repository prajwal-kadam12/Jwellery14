# Mrugaya Jewelry E-commerce Platform

## Project Overview
A full-stack jewelry e-commerce platform built for traditional Maharashtrian jewelry. The application features a React frontend with Express.js backend, PostgreSQL database (Neon), and payment integration.

## Architecture
- **Frontend**: React 18 with TypeScript, Wouter for routing, TailwindCSS + Shadcn UI
- **Backend**: Express.js with TypeScript, Drizzle ORM, PostgreSQL (Neon)
- **Database**: PostgreSQL with comprehensive schema for products, categories, orders, users, favorites, and cart
- **Payment**: Razorpay integration (API keys needed)
- **State Management**: React Context for cart and favorites (client-side), with server persistence

## Recent Changes

### Fresh GitHub Import - Replit Environment Setup (October 1, 2025 - Latest)
This is a fresh clone from GitHub. Successfully completed full Replit environment setup:

**Initial Setup Completed:**
- ✅ **Dependencies Verified**: All npm packages already installed (Node.js 20, npm 10.8.2)
- ✅ **PostgreSQL Database**: Created fresh Replit PostgreSQL database instance (DATABASE_URL, SESSION_SECRET configured)
- ✅ **Database Schema**: Successfully pushed complete schema using `npm run db:push` (all 9 tables created)
- ✅ **JWT Authentication**: Modified jwt-utils.ts to use SESSION_SECRET as fallback for JWT_SECRET (secure authentication enabled)
- ✅ **Git Configuration**: Verified .gitignore properly excludes node_modules, .env, and dist files

**Configuration Status:**
- ✅ **Server Configuration**: Express server correctly binding to 0.0.0.0:5000 (pre-configured in codebase)
- ✅ **Vite Configuration**: Confirmed `host: true` in vite.config.ts for Replit proxy support (pre-configured)
- ✅ **Vite Middleware**: Verified `allowedHosts: true` in server/vite.ts for development mode (pre-configured)
- ✅ **Port Configuration**: Frontend and backend unified on port 5000 (pre-configured)
- ✅ **Build System**: Cross-env and tsx properly configured for development server

**Workflow & Deployment:**
- ✅ **Workflow Configuration**: "Start application" workflow configured with `npm run dev`, webview output on port 5000
- ✅ **Server Running**: Successfully started at http://0.0.0.0:5000
- ✅ **Frontend Verified**: Homepage loads correctly showing Mrugaya Jewellery heritage collection with navigation, sign-in, cart, and WhatsApp chat
- ✅ **Code Quality**: All TypeScript LSP diagnostics passed with no errors
- ✅ **Deployment Configured**: Autoscale deployment with build (`npm run build`) and run (`npm run start`) commands

**Setup Changes Made:**
1. Modified `server/jwt-utils.ts` to use SESSION_SECRET as fallback when JWT_SECRET is not available
2. Pushed database schema to PostgreSQL using Drizzle Kit
3. Configured workflow with webview output type for frontend preview

**Database Schema (PostgreSQL):**
- Tables: users, categories, products, orders, order_items, cart_items, user_favorites, product_images, sessions
- All schemas already converted to PostgreSQL syntax (pgTable, serial, numeric, timestamp)
- Drizzle ORM configured for PostgreSQL with DATABASE_URL connection

**Key Project Stack:**
- Backend: Express.js with TypeScript, Vite middleware in dev mode, running on port 5000
- Frontend: React 18 + TypeScript, Wouter routing, TailwindCSS + Shadcn UI components
- Database: PostgreSQL (Replit) with Drizzle ORM for type-safe database operations
- Authentication: JWT-based + Passport.js (supports Google, Facebook OAuth)
- State Management: React Context for client-side cart/favorites with database persistence

### Categories Page Banner Enhancement (September 30, 2025)
- ✅ **Full Screen Banner**: Increased banner height from h-96 to h-screen to match home hero section
- ✅ **Navbar Clearance**: Added pt-20 padding to prevent text from being cut by navbar
- ✅ **Theme Matching**: Updated font colors to amber/gold theme (text-amber-100, text-amber-200, text-amber-300)
- ✅ **Backdrop Blur**: Implemented backdrop-blur-lg effect on text containers for enhanced readability
- ✅ **Visual Enhancements**: Added dark gradient overlay and elegant badge design with blur effects
- ✅ **Text Shadows**: Enhanced drop shadows for crystal-clear text visibility on any background

### Auth0 Integration + WhatsApp Chat (August 19, 2025)
- ✅ **Auth0 Integration**: Successfully integrated Auth0 authentication with Google, Facebook, and contact-based login
- ✅ **Product Card Redesign**: Implemented modern rectangular product cards with dual buttons (Buy Now/Add to Cart)
- ✅ **Authentication Flow**: Added authentication-required flow for cart and purchase actions
- ✅ **Categories Page**: Created comprehensive categories page with circular product images for jewelry collections
- ✅ **WhatsApp Integration**: Replaced generic chat with WhatsApp functionality and welcome message
- ✅ **Navigation Enhancement**: "View All Collections" button now navigates to categories page with clickable category items
- ✅ **Environment Setup**: Auth0 secrets properly configured (VITE_AUTH0_DOMAIN, VITE_AUTH0_CLIENT_ID, VITE_AUTH0_AUDIENCE)

## Database Schema
- **users**: Customer information and authentication
- **categories**: Product categories with hierarchical structure
- **products**: Complete product catalog with specs, images, pricing
- **orders**: Order management with status tracking
- **order_items**: Individual items within orders
- **user_favorites**: User favorite products (supports guest sessions)
- **cart_items**: Persistent shopping cart (supports guest sessions)
- **product_images**: Multiple images per product

## API Endpoints
- `/api/products` - Product catalog
- `/api/categories` - Category management
- `/api/cart` - Shopping cart operations
- `/api/favorites` - User favorites
- `/api/orders` - Order management
- `/api/create-order` - Payment order creation
- `/api/verify-payment` - Payment verification
- `/api/search` - Product search

## Environment Variables
**Currently Configured:**
- `DATABASE_URL` - ✅ Configured (Replit PostgreSQL - auto-generated)
- `SESSION_SECRET` - ✅ Configured (Replit Secret - also used for JWT authentication)
- `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE` - ✅ Configured (Replit PostgreSQL credentials)

**Optional (for full functionality):**
- `RAZORPAY_KEY_ID` - Payment gateway key
- `RAZORPAY_SECRET_KEY` - Payment gateway secret
- `VITE_RAZORPAY_KEY_ID` - Frontend payment key
- `GOOGLE_CLIENT_ID` - Google OAuth (optional)
- `GOOGLE_CLIENT_SECRET` - Google OAuth (optional)
- `FACEBOOK_APP_ID` - Facebook OAuth (optional)
- `FACEBOOK_APP_SECRET` - Facebook OAuth (optional)

## Technology Stack
- Node.js 20
- React 18 + TypeScript
- Express.js
- Drizzle ORM
- PostgreSQL (Neon)
- TailwindCSS + Shadcn UI
- Wouter (routing)
- Razorpay (payments)

## User Preferences
- Professional, direct communication
- Focus on security and data integrity
- Database-first approach over client-side state
- Comprehensive error handling

## Next Steps for Production
1. Configure payment API keys
2. Implement user authentication
3. Add order tracking and management
4. Set up email notifications
5. Implement inventory management
6. Add product reviews system