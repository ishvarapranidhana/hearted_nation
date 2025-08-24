# Hearted Nation - AI-Driven Emotional Content Platform

## Overview

Hearted Nation is an emotional journey application that guides users through a reflective experience using AI-driven content curation. The platform presents users with three personalized questions, then creates customized content lanes based on their responses. Users interact with generated art, public imagery, and curated news content before engaging in an AI-powered emotional chat assistant.

The application follows a sequential user journey: answering reflective questions → viewing personalized content lanes → steering content direction → unlocking emotional chat for deeper reflection and synthesis.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development
- **UI Components**: Radix UI primitives with shadcn/ui component library
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack Query for server state, React hooks for local state
- **Routing**: Wouter for lightweight client-side routing
- **Build System**: Vite with path aliases for clean imports

### Backend Architecture
- **Server**: Express.js with TypeScript
- **API Design**: RESTful endpoints with JSON communication
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Storage Strategy**: In-memory storage implementation with interface for easy database migration
- **Session Management**: UUID-based sessions with structured data persistence

### Data Models
- **Sessions**: Store user answers, extracted themes, mood, entities, and UI state
- **Content Items**: Lane-specific content with type classification (nightcafe, public_feed, news)
- **Chat Messages**: Conversational history between user and AI assistant
- **Sphere of Content**: Central JSON structure containing user intent and lane configurations

### AI Integration
- **OpenAI GPT-4**: Powers content analysis, lane generation, and chat responses
- **Content Processing**: Extracts themes, mood, and entities from user responses
- **Dynamic Content**: Generates art prompts, image queries, and news summaries
- **Contextual Chat**: Provides emotionally-aware conversation after content interaction

### Content Lane System
- **Lane A**: NightCafe AI-generated art based on extracted prompts
- **Lane B**: Public imagery from Unsplash/Flickr APIs using derived entities
- **Lane C**: Curated news content with AI-generated fact cards and summaries
- **Steering Mechanism**: Allows users to redirect content based on new input
- **Progressive Unlock**: Chat becomes available after all lanes are viewed

### UI/UX Design Patterns
- **Modal Flow**: Sequential question presentation with progressive reveal
- **Dynamic Backgrounds**: HSL color generation based on user input sentiment
- **Responsive Design**: Mobile-first approach with Tailwind breakpoints
- **Real-time Feedback**: Toast notifications and loading states for user actions

## External Dependencies

### AI Services
- **OpenAI API**: GPT-4 for content analysis, generation, and chat functionality
- **Content Analysis**: Theme extraction, mood detection, entity recognition

### Content APIs
- **NightCafe Studio**: AI art platform integration (creator.nightcafe.studio/u/cetacean)
- **Unsplash API**: High-quality stock photography with licensing compliance
- **Flickr API**: Alternative public image source with tag-based searching
- **NewsAPI/RSS**: Real-time news content for fact card generation

### Database & Infrastructure
- **Neon Database**: PostgreSQL hosting with connection pooling
- **Drizzle Kit**: Database migrations and schema management
- **Environment Variables**: DATABASE_URL and OPENAI_API_KEY configuration

### Development Tools
- **Replit Integration**: Development environment with cartographer plugin
- **TypeScript**: Full-stack type safety with shared schema definitions
- **ESBuild**: Production bundling for server-side code
- **PostCSS**: CSS processing with autoprefixer support