// TypeScript type definitions for the Automation & Scheduling Platform

export type FlowType = 'dynamic' | 'static' | 'recurring' | 'event_triggered';
export type ActionType = 'message' | 'workout' | 'resource' | 'task';
export type TriggerType = 'manual' | 'new_client' | 'workout_logged' | 'session_missed' | 'custom';
export type AssignmentStatus = 'active' | 'paused' | 'completed' | 'cancelled';
export type ActionStatus = 'scheduled' | 'executed' | 'failed' | 'skipped';

// Base Flow interface
export interface BaseFlow {
  id: string;
  name: string;
  description?: string;
  type: FlowType;
  triggerType: TriggerType;
  settings: Record<string, any>;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  isPublished: boolean;
  isDeleted: boolean;
}

// Dynamic Flow (relative time)
export interface DynamicFlow extends BaseFlow {
  type: 'dynamic';
  settings: {
    // No additional settings for dynamic flows beyond base
  };
}

// Static Flow (absolute dates)
export interface StaticFlow extends BaseFlow {
  type: 'static';
  settings: {
    backfillPastEvents: boolean;
    startDate?: string; // ISO date string (YYYY-MM-DD)
    durationDays?: number; // Number of days the flow spans
  };
}

// Recurring Flow (weekly loops)
export interface RecurringFlow extends BaseFlow {
  type: 'recurring';
  settings: {
    lengthWeeks: 1 | 2 | 3 | 4;
    regenerationOffsetWeeks: number; // 0-3, cannot exceed lengthWeeks - 1
  };
}

// Event-Triggered Flow (IFTTT style)
export interface EventTriggeredFlow extends BaseFlow {
  type: 'event_triggered';
  settings: {
    triggerEventType: string;
    triggerDelayMinutes: number;
  };
}

export type Flow = DynamicFlow | StaticFlow | RecurringFlow | EventTriggeredFlow;

// Flow Event (action within a flow)
export interface FlowEvent {
  id: string;
  flowId: string;
  actionType: ActionType;
  actionData: ActionData;
  
  // Timing (mutually exclusive based on flow type)
  relativeDay?: number; // For dynamic flows
  absoluteDate?: Date; // For static flows
  weekNumber?: number; // For recurring flows (1-4)
  dayOfWeek?: number; // For recurring flows (0-6, Monday = 0, Sunday = 6)
  delayMinutes?: number; // For event-triggered flows
  
  executionTime?: string; // Time of day (HH:mm format)
  sequenceOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

// Action Data types for different action types
export interface MessageActionData {
  content: string;
  templateVariables?: Record<string, string>;
  sendAtTime?: string; // Override flow-level execution time
}

export interface WorkoutActionData {
  workoutId?: string;
  programId?: string;
  workoutName?: string;
}

export interface ResourceActionData {
  resourceId: string;
  name: string;
  type?: string;
}

export interface TaskActionData {
  title: string;
  description?: string;
  dueDate?: Date;
  priority?: 'low' | 'medium' | 'high';
}

export type ActionData = 
  | MessageActionData 
  | WorkoutActionData 
  | ResourceActionData 
  | TaskActionData;

// Flow Assignment
export interface FlowAssignment {
  id: string;
  flowId: string;
  clientId: string;
  assignedBy?: string;
  startDate: Date;
  currentCycleStart?: Date; // For recurring flows
  currentCycleEnd?: Date; // For recurring flows
  nextRegenerationDate?: Date; // For recurring flows
  status: AssignmentStatus;
  triggerContext?: Record<string, any>; // For event-triggered flows
  assignedAt: Date;
  completedAt?: Date;
  cancelledAt?: Date;
}

// Scheduled Action
export interface ScheduledAction {
  id: string;
  flowAssignmentId: string;
  flowEventId: string;
  clientId: string;
  scheduledAt: Date;
  executedAt?: Date;
  status: ActionStatus;
  errorMessage?: string;
  actionData: ActionData;
  retryCount: number;
  maxRetries: number;
  createdAt: Date;
}

// Trigger Registry
export interface TriggerRegistry {
  id: string;
  name: string;
  description?: string;
  eventType: string;
  isActive: boolean;
  createdAt: Date;
}

// UI-specific types
export interface FlowCard {
  id: string;
  name: string;
  type: FlowType;
  duration: string; // e.g., "7 Days", "2 Weeks", "Ongoing"
  itemCount: number; // Total actions in flow
  activeClientCount: number;
  lastModified: Date;
}

export interface FlowBuilderState {
  flow: Partial<Flow>;
  events: FlowEvent[];
  selectedEventId?: string;
  isDirty: boolean;
}

// Template variable types
export interface TemplateVariable {
  key: string;
  label: string;
  description?: string;
  example?: string;
}

export const AVAILABLE_TEMPLATE_VARIABLES: TemplateVariable[] = [
  { key: 'first_name', label: 'First Name', example: 'John' },
  { key: 'last_name', label: 'Last Name', example: 'Doe' },
  { key: 'full_name', label: 'Full Name', example: 'John Doe' },
  { key: 'email', label: 'Email', example: 'john@example.com' },
  { key: 'coach_name', label: 'Coach Name', example: 'Jane Smith' },
];

