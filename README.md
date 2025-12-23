# Automation & Scheduling Platform

A unified automation and scheduling platform that allows Digital Health Coaches (DHCs) to create, manage, and deploy automated flows for client engagement, onboarding, and ongoing communication.

## Features

### Flow Types

1. **Dynamic Flows (Relative Time)**
   - Onboarding sequences
   - Transformation programs
   - Timeline: Relative to assignment (Day 1, Day 2, Day 7...)

2. **Static Flows (Absolute Dates)**
   - Calendar-specific challenges
   - Holiday programs
   - Timeline: Specific dates (Dec 1, Dec 15, Dec 24...)

3. **Recurring Flows (Weekly Loops)**
   - Ongoing maintenance plans
   - Weekly check-ins
   - Auto-regenerating cycles (1-4 weeks)

4. **Event-Triggered Flows (IFTTT Style)**
   - Reactive automations
   - Triggered by system events
   - Immediate or delayed execution

### Action Types

- **Messages:** In-app messages with template variables ({{first_name}}, etc.)
- **Workouts:** Assign workout programs to clients
- **Resources:** Add documents/assets to client library
- **Tasks:** Create tasks with due dates

## Project Structure

```
automation-scheduler/
├── src/
│   ├── components/          # React UI components
│   │   ├── FlowsDashboard.tsx       # Main flows grid view
│   │   ├── FlowBuilder.tsx          # Calendar-based flow builder
│   │   ├── FlowBuilderHeader.tsx    # Flow settings header
│   │   ├── FlowBuilderToolbox.tsx   # Draggable action palette
│   │   ├── FlowBuilderCanvas.tsx    # Timeline/calendar view
│   │   ├── TimelineColumn.tsx       # Individual day/week columns
│   │   ├── ActionDetailModal.tsx    # Edit action configuration
│   │   ├── EventTriggeredFlowBuilder.tsx  # Simple trigger builder
│   │   ├── FlowEnrollmentsModal.tsx # View clients in a flow
│   │   ├── ClientAutomationsModal.tsx # View flows for a client
│   │   ├── ClientsList.tsx          # All clients view
│   │   └── ClientAssignmentModal.tsx # Assign clients to flows
│   ├── core/                # Business logic
│   │   ├── flowEngine.ts    # Flow scheduling & execution engine
│   │   └── flowAssignment.ts # Assignment logic
│   ├── data/                # Data management
│   │   ├── flowStore.ts     # Flow CRUD operations
│   │   ├── clientStore.ts   # Client data management
│   │   └── assignmentStore.ts # Flow-client assignments
│   ├── types/               # TypeScript definitions
│   │   └── flows.ts         # All type definitions
│   ├── App.tsx              # Main application component
│   ├── main.tsx             # React entry point
│   └── index.css            # Global styles (Tailwind)
├── database/
│   └── schema.sql           # Database schema (for reference)
├── DESIGN.md                # Design document
├── ARCHITECTURE.md          # Architecture guide
├── IMPLEMENTATION_SUMMARY.md # Implementation details
├── README.md                # This file
└── package.json             # Dependencies
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

### Data Storage

This application uses **localStorage** to persist flows. All data is stored locally in your browser. To clear all data, clear your browser's localStorage for this domain.

## Usage

### Creating a Flow

1. Navigate to Flows Dashboard
2. Click "Create Flow"
3. Choose flow type (Dynamic, Static, Recurring, or Event-Triggered)
4. Configure settings (trigger type, duration, start date, etc.)
5. For calendar flows: Drag actions from toolbox to timeline
6. For event-triggered flows: Select trigger and add actions
7. Configure each action (message content, timing, etc.)
8. Save flow (data persists to localStorage)

### Managing Client Assignments

**From Flow Dashboard:**
- Click the client count on any flow card to view all assigned clients
- Pause, activate, or remove clients individually or in bulk
- See unassigned clients and add them to the flow

**From Clients View:**
- Click "View Clients" button to see all clients
- Click any client to see their active automations
- Pause, activate, or remove flows per client
- See available flows and assign them

### Flow Types

- **Dynamic Flows:** Relative timing (Day 1 = assignment date, Day 2, Day 7...)
- **Static Flows:** Absolute calendar dates with custom start date and duration
- **Recurring Flows:** Weekly cycles (1-4 weeks) with auto-regeneration
- **Event-Triggered Flows:** Reactive automations (e.g., "When workout logged → send message")

### Data Persistence

- All flows, clients, and assignments are saved to browser localStorage
- Data persists across page refreshes
- To reset: Clear browser localStorage for this domain

## Design Philosophy

The UI matches a clean, modern design with:
- **Colors:** Primary blue (#0ea5e9), white backgrounds, subtle gray borders
- **Layout:** Card-based design, rounded corners, subtle shadows
- **Timeline:** Horizontal scrolling calendar view
- **Interactions:** Drag & drop, modal dialogs, responsive design

## Data Structure

The application uses a local data store (`src/data/flowStore.ts`) that manages flows in memory and localStorage. Key data structures:

- `flows` - Flow definitions with metadata
- `events` - Actions within flows (messages, workouts, resources, tasks)
- Flow assignments are simulated (client count always shows 0 in demo mode)

## Core Logic

The flow engine (`src/core/flowEngine.ts`) handles:

- Date calculations for different flow types
- Scheduled action generation
- Recurring flow regeneration
- Template variable processing

## Development

### Key Technologies

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **localStorage** - Data persistence
- **Vite** - Build tool

### Code Style

- TypeScript strict mode
- Functional components with hooks
- Tailwind utility classes
- Component-based architecture

## Features

✅ **Completed:**
- Dynamic flows (relative timing) - Day 1, Day 2, etc. relative to assignment
- Static flows (absolute dates) - Custom start date and duration with calendar view
- Recurring flows (weekly cycles) - 1-4 week cycles with auto-regeneration
- Event-triggered flows - Simple "When X happens, do Y" interface
- Calendar-based flow builder - Drag & drop actions onto timeline
- Client management - Assign/unassign clients to flows
- Flow enrollments view - See all clients in a flow with status management
- Client automations view - See all flows for a client
- Pause/Resume functionality - Control active/paused status per assignment
- Drag & drop events - Move actions between days in calendar view
- Template variables - Dynamic content replacement ({{first_name}}, etc.)
- Local data persistence - All data stored in browser localStorage

🔜 **Future Enhancements:**
- Actual flow execution (currently UI-only)
- Background job processing for scheduled actions
- Analytics and reporting
- Flow templates library
- Conditional logic in flows
- More trigger types for event-based flows

## License

[Your License Here]

## Repository

- **GitHub:** https://github.com/ridge-robinson/automation-scheduler

## Support

For questions or issues, please [open an issue](https://github.com/ridge-robinson/automation-scheduler/issues).

