-- Automation & Scheduling Platform Database Schema

-- Flow Types Enum
CREATE TYPE flow_type AS ENUM ('dynamic', 'static', 'recurring', 'event_triggered');
CREATE TYPE action_type AS ENUM ('message', 'workout', 'resource', 'task');
CREATE TYPE trigger_type AS ENUM ('manual', 'new_client', 'workout_logged', 'session_missed', 'custom');
CREATE TYPE assignment_status AS ENUM ('active', 'paused', 'completed', 'cancelled');
CREATE TYPE action_status AS ENUM ('scheduled', 'executed', 'failed', 'skipped');

-- Main Flows Table
CREATE TABLE flows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    type flow_type NOT NULL,
    trigger_type trigger_type NOT NULL DEFAULT 'manual',
    
    -- Settings JSONB for flow-type-specific configuration
    settings JSONB DEFAULT '{}',
    
    -- Recurring flow specific settings
    recurring_length_weeks INTEGER CHECK (recurring_length_weeks >= 1 AND recurring_length_weeks <= 4),
    regeneration_offset_weeks INTEGER CHECK (regeneration_offset_weeks >= 0 AND regeneration_offset_weeks <= 3),
    
    -- Static flow specific settings
    backfill_past_events BOOLEAN DEFAULT false,
    
    -- Event triggered flow specific settings
    trigger_event_type VARCHAR(100),
    trigger_delay_minutes INTEGER DEFAULT 0,
    
    -- Metadata
    created_by UUID NOT NULL, -- DHC user ID
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_published BOOLEAN DEFAULT false,
    is_deleted BOOLEAN DEFAULT false
);

-- Flow Events (actions within a flow)
CREATE TABLE flow_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    flow_id UUID NOT NULL REFERENCES flows(id) ON DELETE CASCADE,
    action_type action_type NOT NULL,
    
    -- Action data stored as JSONB
    -- For messages: {content: string, template_variables: object, send_at_time: string}
    -- For workouts: {workout_id: UUID, program_id: UUID}
    -- For resources: {resource_id: UUID, name: string}
    -- For tasks: {title: string, description: string, due_date: date}
    action_data JSONB NOT NULL DEFAULT '{}',
    
    -- Timing configuration based on flow type
    -- For dynamic flows: relative_day (1, 2, 7, etc.)
    -- For static flows: absolute_date (date)
    -- For recurring flows: week_number (1-4) and day_of_week (0-6, Sunday = 0)
    -- For event-triggered: delay_minutes after trigger
    relative_day INTEGER, -- Days from assignment (for dynamic)
    absolute_date DATE, -- Specific date (for static)
    week_number INTEGER CHECK (week_number >= 1 AND week_number <= 4), -- For recurring
    day_of_week INTEGER CHECK (day_of_week >= 0 AND day_of_week <= 6), -- For recurring
    delay_minutes INTEGER, -- For event-triggered (delay after trigger)
    
    -- Time of day for execution (e.g., "09:00", "18:30")
    execution_time TIME,
    
    -- Ordering within the same day/week
    sequence_order INTEGER DEFAULT 0,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Flow Assignments (linking flows to clients)
CREATE TABLE flow_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    flow_id UUID NOT NULL REFERENCES flows(id) ON DELETE CASCADE,
    client_id UUID NOT NULL, -- References client/user table
    assigned_by UUID, -- DHC user ID (null if auto-assigned)
    
    -- Calculated start date (assignment date for dynamic, actual start for static/recurring)
    start_date DATE NOT NULL,
    
    -- For recurring flows: track current cycle
    current_cycle_start DATE,
    current_cycle_end DATE,
    next_regeneration_date DATE,
    
    status assignment_status NOT NULL DEFAULT 'active',
    
    -- Trigger context (for event-triggered flows)
    trigger_context JSONB, -- Stores event data that triggered this assignment
    
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    cancelled_at TIMESTAMP
);

-- Scheduled Actions (generated from flow_events when flow is assigned)
CREATE TABLE scheduled_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    flow_assignment_id UUID NOT NULL REFERENCES flow_assignments(id) ON DELETE CASCADE,
    flow_event_id UUID NOT NULL REFERENCES flow_events(id) ON DELETE CASCADE,
    client_id UUID NOT NULL,
    
    -- Calculated execution time
    scheduled_at TIMESTAMP NOT NULL,
    
    -- Execution tracking
    executed_at TIMESTAMP,
    status action_status NOT NULL DEFAULT 'scheduled',
    error_message TEXT,
    
    -- Action data snapshot (copied from flow_event for historical accuracy)
    action_data JSONB NOT NULL,
    
    -- Retry logic
    retry_count INTEGER DEFAULT 0,
    max_retries INTEGER DEFAULT 3,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Trigger Registry (for event-triggered flows)
CREATE TABLE trigger_registry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    event_type VARCHAR(100) NOT NULL UNIQUE, -- e.g., 'workout_logged', 'session_missed'
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_flows_type ON flows(type);
CREATE INDEX idx_flows_created_by ON flows(created_by);
CREATE INDEX idx_flow_events_flow_id ON flow_events(flow_id);
CREATE INDEX idx_flow_assignments_flow_id ON flow_assignments(flow_id);
CREATE INDEX idx_flow_assignments_client_id ON flow_assignments(client_id);
CREATE INDEX idx_flow_assignments_status ON flow_assignments(status);
CREATE INDEX idx_scheduled_actions_scheduled_at ON scheduled_actions(scheduled_at);
CREATE INDEX idx_scheduled_actions_status ON scheduled_actions(status);
CREATE INDEX idx_scheduled_actions_client_id ON scheduled_actions(client_id);
CREATE INDEX idx_scheduled_actions_flow_assignment_id ON scheduled_actions(flow_assignment_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers to auto-update updated_at
CREATE TRIGGER update_flows_updated_at BEFORE UPDATE ON flows
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_flow_events_updated_at BEFORE UPDATE ON flow_events
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

