# Automation & Scheduling Platform - Design Document

## Overview
A unified automation and scheduling platform that allows DHCs (Digital Health Coaches) to create, manage, and deploy automated flows for client engagement, onboarding, and ongoing communication.

**Note:** This is a front-end only implementation using localStorage for data persistence. No database or API is required.

## Flow Types

### 1. Dynamic Flow (Relative Time)
- **Use Case:** Onboarding, transformation programs
- **Timeline:** Relative to assignment date (Day 1, Day 2, Day 7...)
- **Trigger:** Manual assignment or "New Client Added" event
- **Logic:** `Event Date = Assignment Date + X days`

### 2. Static Flow (Absolute Time)
- **Use Case:** Advent calendars, holiday challenges, specific cohort dates
- **Timeline:** Absolute dates (Dec 1, Dec 15, Dec 24...)
- **Trigger:** Manual assignment
- **Logic:** Skip past dates (with optional backfill toggle)

### 3. Recurring Flow (Looping)
- **Use Case:** Weekly check-ins, maintenance plans
- **Timeline:** Weekly cycles (1-4 weeks long)
- **Trigger:** Manual assignment
- **Regeneration Logic:** 
  - Upon completion, OR
  - 1-3 weeks before end (cannot exceed flow length)
  - Example: 2-week flow can regenerate "upon completion" or "1 week early"

### 4. Event-Triggered Flow (If-This-Then-That)
- **Use Case:** PR congratulations, inactivity nudges
- **Timeline:** Immediate or delayed (e.g., "1 hour after trigger")
- **Trigger:** System events (workout logged, session missed, etc.)
- **Action:** Single action or short sequence

## UI Design Philosophy

### Style Elements (Matching Reference Image)
- **Colors:** 
  - Primary Blue: `#0ea5e9` (sky-500)
  - Background: White/Light Gray
  - Borders: Light gray with subtle shadows
  - Active States: Blue highlights
- **Layout:**
  - Clean card-based design
  - Rounded corners (`border-radius: 8-12px`)
  - Subtle shadows for depth
  - Horizontal scrolling calendar grid
  - Left sidebar for navigation/tools
- **Typography:**
  - Clean, modern sans-serif
  - Clear hierarchy with sizes and weights

## Screen Architecture

### Screen 1: Flows Dashboard
- Grid view of all created flows
- Filter pills: `All` | `Onboarding` | `Recurring` | `Event Based` | `Static`
- Flow cards showing:
  - Icon (representing flow type)
  - Title
  - Metadata (duration, item count, client count)
  - Status badge

### Screen 2: Flow Builder
- **Header Section:**
  - Flow name input
  - Flow type selector
  - Trigger configuration
  - Save/Publish buttons
- **Toolbox (Left Sidebar):**
  - Draggable action types:
    - Message (chat bubble icon)
    - Workout (dumbbell icon)
    - Resource (file/PDF icon)
    - Task (checkmark icon)
- **Canvas (Main Area):**
  - Horizontal scrolling timeline
  - Column headers adapt to flow type:
    - Dynamic: "Day 1", "Day 2", etc.
    - Static: Actual dates (Dec 15, Dec 16, etc.)
    - Recurring: "Week 1 / Mon", "Week 2 / Mon", etc.
  - "+ Add" buttons in each column
  - Action cards displayed in timeline slots
- **Action Detail Modal:**
  - Opens when action is added/edited
  - Fields specific to action type
  - Dynamic variable insertion ({{first_name}}, etc.)
  - Timing configuration
  - Save/Cancel buttons

## Data Architecture

### Local Storage Structure

Flows are stored in browser localStorage under the key `automation-flows`:

```typescript
interface StoredFlow {
  flow: Flow;
  events: FlowEvent[];
}
```

### Data Flow

1. **On Load:**
   - `flowStore.loadFlows()` reads from localStorage
   - Falls back to default demo flows if empty
   - Caches in memory for performance

2. **On Save:**
   - `flowStore.saveFlow()` updates localStorage
   - Updates in-memory cache
   - Dashboard refreshes automatically

3. **On Edit:**
   - `flowStore.getFlowById()` retrieves flow and events
   - Passed to FlowBuilder component
   - Changes saved back to localStorage

### Default Data

The app includes two demo flows:
1. **New Client Welcome** - Dynamic flow with 3 events
2. **Weekly Check-In** - Recurring flow with 2 events

## Template Variable System

Supported variables:
- `{{first_name}}` - Client's first name
- `{{last_name}}` - Client's last name
- `{{full_name}}` - Client's full name
- `{{email}}` - Client's email
- `{{coach_name}}` - DHC's name

Variables are stored in message content and can be processed when the flow is executed (execution logic not implemented in this front-end version).

## Implementation Status

This is a **UI and data structure implementation** - flows can be created, edited, and saved, but actual execution would require backend integration.

## Design Decisions

### Why localStorage?
- Simple, no setup required
- Persists across page refreshes
- Perfect for prototyping and demos
- Can easily be replaced with API calls later

### Component Structure
- Modular, reusable components
- Clear separation of concerns
- TypeScript for type safety
- React hooks for state management
