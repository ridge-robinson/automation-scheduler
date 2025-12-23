# Automation & Scheduling Platform - Architecture Guide

## Overview

This platform combines automation and scheduling features into a unified system for DHCs (Digital Health Coaches) to manage client engagement, onboarding, and ongoing communication.

## Core Concepts

### Flow Types

The system supports four distinct flow types, each optimized for different use cases:

#### 1. Dynamic Flows (Relative Time)
- **Purpose:** Onboarding, transformation programs, time-based sequences
- **Timeline:** Relative to assignment date (Day 1, Day 2, Day 7...)
- **Use Case:** "New Client Onboarding" where Day 1 = assignment date
- **Key Logic:** `Event Date = Assignment Date + X days`

#### 2. Static Flows (Absolute Dates)
- **Purpose:** Calendar-specific programs, holiday challenges, cohort dates
- **Timeline:** Absolute calendar dates (Dec 1, Dec 15, Dec 24...)
- **Use Case:** "Advent Calendar Challenge" with specific dates
- **Key Logic:** Skip past dates (optional backfill)

#### 3. Recurring Flows (Weekly Loops)
- **Purpose:** Ongoing maintenance, weekly check-ins, repeating programs
- **Timeline:** Weekly cycles (1-4 weeks long)
- **Use Case:** "Weekly Maintenance Plan" that repeats every 2 weeks
- **Key Logic:** 
  - Cycle length: 1-4 weeks
  - Regeneration: Upon completion OR 1-3 weeks before end
  - Auto-regenerates to create infinite loop

#### 4. Event-Triggered Flows (IFTTT Style)
- **Purpose:** Reactive automations based on system events
- **Timeline:** Immediate or delayed from trigger
- **Use Case:** Send congratulations when client logs a PR workout
- **Key Logic:** Trigger → Delay (optional) → Execute action

## Data Architecture

### Local Storage Structure

This is a front-end only implementation using browser localStorage. Data structure:

#### Flow Storage (`automation-flows` key)

```typescript
interface StoredFlow {
  flow: Flow;           // Flow definition
  events: FlowEvent[];  // Actions within the flow
}
```

#### Flow Object
Contains flow metadata and configuration:
- `id`, `name`, `description`
- `type`: Flow type (dynamic/static/recurring/event_triggered)
- `settings`: Type-specific configuration (JSON)
- `triggerType`: How the flow gets assigned
- `createdBy`, `createdAt`, `updatedAt`
- `isPublished`, `isDeleted`

#### FlowEvent Object
Individual actions within a flow. Timing specified based on flow type:

**Timing Fields (mutually exclusive):**
- Dynamic: `relativeDay` (1, 2, 7, etc.)
- Static: `absoluteDate` (Date object)
- Recurring: `weekNumber` (1-4) + `dayOfWeek` (0-6)
- Event-Triggered: `delayMinutes` (number)

### Data Management

The `flowStore.ts` module handles all data operations:
- `loadFlows()` - Load from localStorage (with caching)
- `saveFlow()` - Save flow and events to localStorage
- `getFlowById()` - Retrieve specific flow
- `getFlowCards()` - Get dashboard card data
- `deleteFlow()` - Remove flow

### Client Assignments

Not implemented in this front-end version. Flow cards show `activeClientCount: 0` as placeholder. Flow assignment and execution would require backend integration.

## Flow Execution Logic

### Flow Creation Process

```typescript
1. User creates flow in FlowBuilder
2. Flow configuration saved (name, type, settings, trigger)
3. Events added to timeline (drag & drop)
4. Each event configured (action type, timing, content)
5. On save: flowStore.saveFlow(flow, events)
6. Data persisted to localStorage
7. Dashboard refreshes to show new/updated flow
```

### Flow Editing Process

```typescript
1. User clicks flow card in dashboard
2. flowStore.getFlowById() retrieves flow and events
3. FlowBuilder initialized with existing data
4. User modifies flow or events
5. On save: Updated data saved to localStorage
6. Dashboard refreshes
```

### Execution Logic (Not Implemented)

The core flow engine (`flowEngine.ts`) contains logic for:
- Date calculations for different flow types
- Scheduled action generation
- Recurring flow regeneration
- Template variable processing

However, actual execution (sending messages, assigning workouts, etc.) is not implemented in this front-end version. The engine logic is available for backend integration.

## UI Components Architecture

### Component Hierarchy

```
App
├── FlowsDashboard (Grid view of all flows)
│   ├── FilterPills
│   └── FlowCard (Reusable cards)
│
└── FlowBuilder (Main builder interface)
    ├── FlowBuilderHeader (Settings & controls)
    ├── FlowBuilderToolbox (Draggable actions sidebar)
    ├── FlowBuilderCanvas (Timeline grid)
    │   └── TimelineColumn (Day/week columns)
    │       └── EventCard (Individual actions)
    └── ActionDetailModal (Edit action configuration)
```

### State Management

- **Flow State:** Managed in FlowBuilder component
- **Events State:** Array of FlowEvent objects
- **Selected Event:** Tracked for modal display
- **Drag & Drop:** ActionType tracked during drag operations

### Timeline Rendering

The canvas adapts its layout based on flow type:

- **Dynamic:** Shows "Day 1", "Day 2", ... "Day 30"
- **Static:** Shows actual calendar dates (current month)
- **Recurring:** Shows "Week 1 / Mon", "Week 1 / Tue", ... "Week N / Sun"

## Template Variable System

### Available Variables

- `{{first_name}}` - Client's first name
- `{{last_name}}` - Client's last name
- `{{full_name}}` - Client's full name
- `{{email}}` - Client's email
- `{{coach_name}}` - DHC's name

### Processing

1. Variables stored in message content: `"Hello {{first_name}}, welcome!"`
2. On execution, `processTemplateVariables()` replaces placeholders
3. Uses actual client data from database
4. Unmatched variables are removed (or error thrown)

## Design System

### Colors (Matching Reference Image)

- **Primary Blue:** `#0ea5e9` (sky-500)
- **Background:** White / Light Gray (`bg-gray-50`)
- **Borders:** Light Gray (`border-gray-200`)
- **Shadows:** Subtle for depth
- **Active States:** Blue highlights

### Layout Patterns

- **Cards:** Rounded corners (`rounded-lg` / `rounded-xl`), subtle borders
- **Grids:** Responsive with gap spacing
- **Sidebars:** Collapsible, fixed width
- **Modals:** Centered, backdrop overlay
- **Timeline:** Horizontal scrolling, fixed column widths

### Typography

- **Headings:** Semibold, clear hierarchy
- **Body:** Regular weight, readable sizes
- **Labels:** Medium weight, gray text
- **Metadata:** Small text, muted colors

## Implementation Phases

### Phase 1: Dynamic Flows (MVP)
- ✅ Basic flow structure
- ✅ Relative day scheduling
- ✅ Message actions with templates
- ✅ Simple assignment logic

### Phase 2: Static Flows
- ✅ Absolute date scheduling
- ✅ Past date skipping
- ✅ Backfill toggle option

### Phase 3: Recurring Flows
- ✅ Weekly cycle logic
- ✅ Regeneration system
- ✅ Offset calculations

### Phase 4: Event-Triggered Flows
- ⏳ Trigger registry
- ⏳ Event listeners
- ⏳ Delayed execution

### Phase 5: Advanced Features
- ⏳ Conditional logic (if/then)
- ⏳ Flow branching
- ⏳ Analytics & reporting
- ⏳ A/B testing

## Performance Considerations

1. **localStorage Limits:** Browser localStorage typically limited to ~5-10MB
   - Current implementation is suitable for hundreds of flows
   - For larger datasets, consider IndexedDB or backend storage

2. **Caching:** flowStore uses in-memory cache to avoid repeated localStorage reads

3. **Component Optimization:** 
   - React.useCallback for event handlers
   - Efficient re-renders with proper state management

4. **Timeline Rendering:** Currently renders all columns (consider virtualization for very long timelines)

## Limitations (Front-End Only)

This implementation focuses on the UI and data structure. The following require backend integration:

1. **Flow Execution:** Actual sending of messages, assigning workouts, etc.
2. **Client Assignments:** Assigning flows to real clients
3. **Scheduled Actions:** Background job processing
4. **Template Variable Resolution:** Requires client data from backend
5. **Multi-User Support:** Would need authentication and user-specific data stores

## Testing Strategy

1. **Unit Tests:** 
   - Flow engine logic (date calculations)
   - flowStore operations (save/load/delete)
   - Template variable processing

2. **Component Tests:**
   - FlowBuilder user interactions
   - Drag & drop functionality
   - Form validation

3. **Integration Tests:**
   - Full flow creation → save → edit flow
   - localStorage persistence
   - Dashboard filtering

4. **Edge Cases:**
   - Past date skipping in static flows
   - Recurring flow regeneration calculations
   - Template variable edge cases
   - localStorage quota exceeded

