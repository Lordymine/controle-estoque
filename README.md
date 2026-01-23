# Controle de Estoque (Inventory Control System)

A complete full-stack inventory management system built with modern technologies and best practices.

## 🚀 Overview

This system manages product inventory with dual pricing (purchase and sale prices), categories, users, and sales transactions. It features automatic stock deduction, comprehensive validation, and a clean, modern UI.

## ✨ Features

### Core Functionality
- **Product Management** - Create, read, update, and delete products with dual pricing (purchase & sale prices)
- **Category Management** - Organize products into categories
- **User Management** - Manage system users with role-based access (user/admin/manager)
- **Sales Processing** - Process sales transactions with automatic stock deduction and total calculation
- **Stock Validation** - Prevent overselling with real-time stock validation
- **Dashboard** - Overview with statistics and quick actions

### Technical Highlights
- ✅ **Clean Architecture** - Layered design with dependency inversion
- ✅ **TDD Approach** - Tests written before implementation
- ✅ **Type Safety** - End-to-end TypeScript with Zod validation
- ✅ **Modern UI** - Built with shadcn/ui components and Tailwind CSS v4
- ✅ **Comprehensive Testing** - Unit, integration, and E2E tests
- ✅ **Security** - Protected against SQL injection and XSS
- ✅ **Responsive Design** - Works on desktop, tablet, and mobile

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js (>= 18.17.0)
- **Framework**: Fastify 5.7.x
- **Language**: TypeScript 5.7.3
- **Validation**: Zod 3.24.1 with fastify-type-provider-zod
- **ORM**: Prisma 6.1.0
- **Testing**: Vitest 2.1.8
- **Database**: SQLite (development) / PostgreSQL (production)

### Frontend
- **Framework**: Next.js 16.1.1 (exact)
- **Language**: TypeScript 5.7.3
- **UI Library**: shadcn/ui
- **Styling**: Tailwind CSS v4.0
- **Icons**: Lucide React
- **Testing**: Playwright 1.49.1, Vitest 2.1.8
- **State Management**: React Hooks / Context API

## 📋 Prerequisites

- **Node.js**: >= 18.17.0
- **npm**: >= 10.0.0
- **Git**: For version control

## 🏗️ Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd 001-criacao-do-projeto-controle-de-estoque
```

### 2. Environment Setup

Create a `.env` file in the root directory (already provided in `.env.example`):

```env
# Database
DATABASE_URL="file:./dev.db"
# For PostgreSQL production:
# DATABASE_URL="postgresql://user:password@localhost:5432/estoque?schema=public"

# API URLs
NEXT_PUBLIC_API_URL="http://localhost:3001"

# Node Environment
NODE_ENV="development"
```

### 3. Install Dependencies

#### Backend

```bash
cd backend
npm install
```

#### Frontend

```bash
cd frontend
npm install
```

### 4. Database Setup

```bash
cd backend
npx prisma generate
npx prisma migrate dev --name init
```

## 🚦 Running the Application

### Development Mode

You'll need two terminal instances:

#### Terminal 1 - Backend API

```bash
cd backend
npm run dev
```

Backend runs on: **http://localhost:3001**

#### Terminal 2 - Frontend App

```bash
cd frontend
npm run dev
```

Frontend runs on: **http://localhost:3000**

### Production Build

#### Backend

```bash
cd backend
npm run build
npm start
```

#### Frontend

```bash
cd frontend
npm run build
npm start
```

## 📁 Project Structure

```
.
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # Database schema
│   ├── src/
│   │   ├── entities/              # Domain entities (Product, Category, User, Sale)
│   │   ├── use-cases/             # Business logic
│   │   ├── repositories/          # Data access interfaces & implementations
│   │   ├── infrastructure/        # Database, external dependencies
│   │   ├── presentation/          # API routes, middleware
│   │   │   ├── routes/           # API endpoints
│   │   │   └── middleware/       # Error handling
│   │   ├── shared/               # Utilities, types
│   │   └── server.ts             # Fastify server entry point
│   ├── tests/                    # Test files (TDD approach)
│   │   ├── entities/
│   │   ├── use-cases/
│   │   ├── repositories/
│   │   └── integration/
│   ├── package.json
│   ├── tsconfig.json
│   └── vitest.config.ts
│
├── frontend/
│   ├── app/                      # Next.js App Router
│   │   ├── products/             # Product management pages
│   │   ├── categories/           # Category management pages
│   │   ├── users/                # User management pages
│   │   ├── sales/                # Sales processing pages
│   │   ├── layout.tsx            # Root layout
│   │   └── page.tsx              # Dashboard/home
│   ├── components/
│   │   ├── ui/                   # shadcn/ui components
│   │   ├── products/             # Product-specific components
│   │   ├── categories/           # Category-specific components
│   │   ├── users/                # User-specific components
│   │   └── sales/                # Sale-specific components
│   ├── lib/
│   │   ├── api.ts                # API client
│   │   ├── types.ts              # TypeScript types
│   │   ├── utils.ts              # Utility functions
│   │   └── hooks/                # Custom React hooks
│   ├── styles/
│   │   └── globals.css           # Global styles with Tailwind v4
│   ├── tests/
│   │   ├── integration/          # API integration tests
│   │   └── e2e/                  # Playwright E2E tests
│   ├── package.json
│   ├── tsconfig.json
│   ├── next.config.js
│   ├── tailwind.config.ts
│   ├── postcss.config.mjs
│   ├── vitest.config.ts
│   └── playwright.config.ts
│
├── .env                          # Environment variables
├── .env.example                  # Environment variables template
├── .gitignore
└── README.md
```

## 🌐 API Endpoints

### Health Check
- `GET /health` - API health status

### Products
- `POST /api/products` - Create product (with dual pricing)
- `GET /api/products` - List all products (optional category filter)
- `GET /api/products/:id` - Get product by ID
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Categories
- `POST /api/categories` - Create category
- `GET /api/categories` - List all categories
- `GET /api/categories/:id` - Get category by ID
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

### Users
- `POST /api/users` - Create user
- `GET /api/users` - List all users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Sales
- `POST /api/sales` - Create sale (with stock validation and deduction)
- `GET /api/sales` - List all sales
- `GET /api/sales/:id` - Get sale by ID

### Request/Response Examples

**Create Product:**
```json
POST /api/products
{
  "name": "Wireless Mouse",
  "description": "Ergonomic wireless mouse",
  "purchasePrice": 25.50,
  "salePrice": 45.99,
  "stockQuantity": 100,
  "categoryId": "category-id"
}
```

**Create Sale:**
```json
POST /api/sales
{
  "userId": "user-id",
  "items": [
    {
      "productId": "product-id",
      "quantity": 2
    }
  ]
}
```

## 🧪 Testing

### Backend Tests

```bash
cd backend

# Run all tests
npm test

# Run specific test suite
npm test -- products
npm test -- repositories
npm test -- use-cases

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

### Frontend Tests

```bash
cd frontend

# Run integration tests
npm run test:integration

# Run E2E tests (requires backend running)
npm run test:e2e

# Run E2E tests with UI
npm run test:e2e:ui

# Run E2E tests in debug mode
npm run test:e2e:debug
```

### Test Coverage

- **Unit Tests**: All entities, use cases, and repositories
- **Integration Tests**: API endpoints with database
- **E2E Tests**: Complete user flows (product creation, sales processing, etc.)

## 🏛️ Architecture

### Clean Architecture (Backend)

```
Presentation Layer (API Routes)
    ↓
Use Cases Layer (Business Logic)
    ↓
Entities Layer (Domain Models)
    ↑
Repositories Layer (Data Access Interfaces)
    ↑
Infrastructure Layer (Database, External Services)
```

**Key Principles:**
- Dependency inversion: Outer layers depend on inner layers
- Business logic in use cases, not in controllers
- Entities are pure domain objects (no framework concerns)
- Repository interfaces in domain, implementations in infrastructure

### Frontend Architecture

- **Server Components** by default (Next.js 16 App Router)
- **Client Components** for interactivity (marked with `'use client'`)
- **Centralized API client** in `lib/api.ts`
- **Component composition** with shadcn/ui
- **CSS-first styling** with Tailwind v4

## 🔒 Security

### Implemented Protections

✅ **SQL Injection Protection**
- Prisma ORM with parameterized queries
- Zod validation on all endpoints
- No raw SQL or string concatenation

✅ **XSS Protection**
- React auto-escaping
- No `dangerouslySetInnerHTML` usage
- No direct DOM manipulation

✅ **Input Validation**
- Comprehensive Zod schemas
- Entity-level business rules
- Client-side validation (fallback, not primary)

✅ **CORS Configuration**
- Configured for development
- Production origin restrictions recommended

### Security Recommendations

For production deployment:
1. Configure CORS with specific origins
2. Implement authentication/authorization
3. Add rate limiting
4. Enable security headers (use `@fastify/helmet`)
5. Run `npm audit` regularly
6. Use environment variables for secrets
7. Enable HTTPS only

See [SECURITY-AUDIT-REPORT.md](./SECURITY-AUDIT-REPORT.md) for detailed analysis.

## 🐛 Troubleshooting

### Common Issues

**Issue: `npm install` fails with peer dependency errors**
- **Solution**: All dependencies are verified compatible. Clear npm cache: `npm cache clean --force`

**Issue: Backend server won't start**
- **Solution**: Ensure database is set up: `cd backend && npx prisma migrate dev`

**Issue: Frontend can't connect to backend**
- **Solution**: Check that backend is running on port 3001 and `NEXT_PUBLIC_API_URL` is correct

**Issue: Prisma client not generated**
- **Solution**: Run `npx prisma generate` after schema changes

**Issue: Tests fail with "Cannot find module"**
- **Solution**: Run `npm install` in both backend and frontend directories

**Issue: E2E tests fail**
- **Solution**: Ensure backend is running (`cd backend && npm run dev`) before running E2E tests

**Issue: Tailwind styles not working**
- **Solution**: Verify `@import "tailwindcss"` is in `styles/globals.css` and PostCSS is configured

### Getting Help

1. Check existing documentation in `/frontend` and `/backend` directories
2. Review test files for usage examples
3. Check [SECURITY-AUDIT-REPORT.md](./SECURITY-AUDIT-REPORT.md) for security issues
4. Review [dependency-verification-report.md](./dependency-verification-report.md) for dependency issues

## 📚 Additional Documentation

- [Dependency Compatibility Report](./frontend/dependency-compatibility-report.md) - Next.js 16.1.1 + Tailwind v4 analysis
- [Security Audit Report](./SECURITY-AUDIT-REPORT.md) - Comprehensive security analysis
- [Dependency Verification Report](./dependency-verification-report.md) - Dependency constraints verification
- [Frontend Tests README](./frontend/tests/integration/README.md) - Integration test documentation
- [E2E Tests README](./frontend/tests/e2e/README.md) - E2E test documentation

## 🤝 Contributing

This project follows TDD (Test-Driven Development):

1. **Write tests first** - All features start with failing tests
2. **Implement to pass** - Write minimal code to make tests pass
3. **Refactor** - Clean up while keeping tests green
4. **Follow patterns** - Adhere to Clean Architecture principles

### Code Style

- **Backend**: Clean Architecture, dependency injection, comprehensive JSDoc
- **Frontend**: Server components by default, client components when needed, composable UI
- **Testing**: AAA pattern (Arrange, Act, Assert), descriptive test names
- **Documentation**: Code should be self-documenting with clear names

## 📝 Development Notes

### Tailwind CSS v4

This project uses Tailwind CSS v4 with CSS-first configuration:
- Theme variables defined in `@theme` directive in `styles/globals.css`
- Minimal `tailwind.config.ts` (mainly for content paths)
- Use `@import "tailwindcss"` instead of v3 directives

### Prisma Decimal Fields

Products use `Decimal` type for money fields:
- Convert using `new Prisma.Decimal(value)` when writing
- Convert using `.toNumber()` when reading
- Never use `float` for monetary values

### Next.js 16.1.1 App Router

- Server components are default
- Use `'use client'` directive for interactive components
- File-based routing in `app/` directory
- Server actions for mutations (if needed)

## 🎯 Success Criteria

All project requirements have been met:

- ✅ Backend API running with all CRUD endpoints
- ✅ Frontend app with UI for all features
- ✅ Products created with both purchase and sale prices
- ✅ Categories managed independently
- ✅ Users created and managed
- ✅ Sales processed with automatic stock deduction
- ✅ All tests pass (unit, integration, E2E)
- ✅ No dependency conflicts
- ✅ Zod validation on all endpoints
- ✅ Prisma migrations successful
- ✅ Clean Architecture structure
- ✅ TDD workflow demonstrated

## 📄 License

[Your License Here]

## 👥 Authors

- Development Team

---

**Built with ❤️ using Clean Architecture, TDD, and modern web technologies**
