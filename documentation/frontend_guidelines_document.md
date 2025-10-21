# Frontend Guideline Document

This document outlines the frontend setup for **maklon-erp-suite**, a Next.js–based ERP starter kit tailored for cosmetic contract manufacturing. It covers architecture, design principles, styling, component patterns, state management, routing, performance tricks, testing strategies, and a high-level summary.

## 1. Frontend Architecture

### 1.1 Frameworks and Libraries
- **Next.js (App Router)**: Provides file-based routing, server-side rendering (SSR), static generation, and API routes in one package.  
- **React**: The UI library driving all interactive components and layout.  
- **TypeScript**: Adds static typing to both server and client code, ensuring data integrity from database models (Drizzle ORM) to UI props.  
- **Tailwind CSS**: A utility-first CSS framework for rapid, consistent styling.  
- **shadcn/ui**: A collection of accessible, theme-able React components (forms, tables, date pickers) built on top of Tailwind.  

### 1.2 Folder Structure
```
/app           # Page routes, layouts, and API route endpoints
/components    # Reusable UI elements (buttons, tables, forms)
/lib           # Shared utilities and configuration (auth, business logic)
/db            # Database schema files (Drizzle ORM) and migrations
/public        # Static assets (images, icons)
```

### 1.3 Scalability, Maintainability, Performance
- **Scalable**: App Router’s nested folder structure lets you add modules (`/app/sales`, `/app/inventory`, etc.) without changing global config.  
- **Maintainable**: Component-based design and TypeScript types prevent drift and make refactoring safe.  
- **Performant**: Next.js SSR/ISR, image optimization (`next/image`), and Tailwind’s purge feature keep bundle sizes small and pages fast.

## 2. Design Principles

### 2.1 Key Principles
- **Usability**: Clear layouts, consistent iconography, and intuitive forms based on `shadcn/ui` patterns.  
- **Accessibility**: All components follow WAI-ARIA guidelines. Keyboard navigation, focus management, and proper color contrast are enforced.  
- **Responsiveness**: Mobile-first design with Tailwind’s responsive utilities ensures the app adapts to any screen size.  
- **Consistency**: Shared styles and a single source of design tokens (colors, fonts, spacing) deliver a unified experience.  
- **Performance Awareness**: Lazy loading, minimal DOM updates, and optimized assets ensure a smooth interface even when data tables grow large.

### 2.2 Applying Principles in UI
- Form controls (inputs, selects, date pickers) use consistent spacing, labels, and validation states.  
- Data tables provide sortable columns, filters, and pagination to handle large data sets without overwhelming the user.  
- Dashboard widgets use cards with clear headings, icons, and CTAs to surface KPIs at a glance.

## 3. Styling and Theming

### 3.1 Styling Approach
- **Utility-First**: Tailwind CSS classes applied directly in JSX for layout, spacing, typography, and colors.  
- **No Global CSS**: Styles live alongside components; unused styles are purged at build time.  
- **Component Library**: `shadcn/ui` supplies pre-styled, accessible components that integrate seamlessly with Tailwind.

### 3.2 Theming
- **Tailwind Configuration**: All color and font definitions reside in `tailwind.config.js`.  
- **Dark/Light Mode**: Optional color mode support via Tailwind’s `dark` variant.  
- **CSS Variables**: Used sparingly for dynamic theming (e.g., runtime color overrides) when needed.

### 3.3 Visual Style and Tokens
- **Style**: Modern flat design—clean surfaces, minimal shadows, clear typography.  
- **Font**: Inter (system-fallback) for a neutral, readable text appearance.  
- **Color Palette**:
  - Primary: #6F3A96 (deep purple)
  - Secondary: #F7C6CC (soft pink)
  - Accent: #FBBF24 (warm yellow)
  - Neutral Light: #F3F4F6 (off-white)
  - Neutral Dark: #1F2937 (dark gray)

## 4. Component Structure

### 4.1 Organization
- **Atomic Directory**: `/components/atoms` (buttons, inputs, labels)
- **Molecules**: `/components/molecules` (form groups, modal dialogs)
- **Organisms**: `/components/organisms` (data tables with filters, sidebar navigation)
- **Pages/Layouts**: `/app/layout.tsx`, `/app/dashboard/page.tsx`, etc.

### 4.2 Reusability and Maintainability
- Each component has a single responsibility and is documented with prop types.  
- Use of Tailwind class reuse patterns and shared style utilities to avoid duplication.  
- Storybook (optional) can showcase components in isolation and support visual regression testing.

## 5. State Management

### 5.1 Local State
- **useState** and **useReducer** for form state, UI toggles, and ephemeral component data.  

### 5.2 Global State
- **React Context** for authentication state and user roles (provided by `better-auth`).  
- **Server State**: Next.js built-in data fetching (async components) or optional integration with React Query / SWR for caching, background refetch, and mutation handling.

### 5.3 Best Practices
- Keep server state and local UI state separate.  
- Minimize prop drilling by grouping related state in contexts or custom hooks.  

## 6. Routing and Navigation

### 6.1 App Router
- File-based routes under `/app`.  
- Nested layouts (`layout.tsx`) for shared UI (sidebar, header).  
- Dynamic routes for entity pages: e.g., `/app/inventory/[lotId]/page.tsx`.

### 6.2 Navigation Structure
- **Sidebar** with links to: Dashboard, Sales, Inventory, Manufacturing, Finance.  
- **Top Bar** with user menu, notifications, and global search.  
- **Breadcrumbs** generated from route segments to help users backtrack.

## 7. Performance Optimization

- **Code Splitting & Lazy Loading**: Use `next/dynamic` for large modules or rarely used components.  
- **Image Optimization**: `next/image` automatically resizes and serves modern formats (WebP/AVIF).  
- **CSS Purge**: Tailwind removes unused classes in production builds.  
- **HTTP Caching**: Leverage Next.js ISR and proper caching headers in API routes.  
- **Bundle Analysis**: Regularly run `next build --profile` or use `@next/bundle-analyzer` to spot oversized dependencies.

## 8. Testing and Quality Assurance

### 8.1 Unit and Integration Tests
- **Jest** with **@testing-library/react** for component and hook tests.  
- Mock Drizzle ORM interactions and Next.js server functions for isolated logic testing.

### 8.2 End-to-End (E2E) Tests
- **Playwright** or **Cypress** to simulate real user flows: logging in, creating purchase orders, issuing materials.

### 8.3 Linting and Formatting
- **ESLint** with Next.js and TypeScript plugins.  
- **Prettier** for consistent code formatting.  
- **Husky** + **lint-staged** to run checks on pre-commits.

### 8.4 Accessibility Testing
- **axe-core** integrations or **@testing-library/jest-dom**’s `toHaveNoViolations()` matcher.  

## 9. Conclusion and Overall Frontend Summary

The maklon-erp-suite frontend combines Next.js, React, TypeScript, and Tailwind CSS into a modular, scalable, and performant foundation. Adhering to our design principles—usability, accessibility, responsiveness, and consistency—ensures that every module (Sales, Inventory, Manufacturing, Finance) delivers a seamless user experience. The component-based structure, coupled with strong type safety (Drizzle ORM models to UI), keeps the code maintainable and reliable. Performance optimizations and a solid testing strategy guarantee a robust, production-ready interface that can grow with your ERP requirements.