// Core Flow Engine - Handles scheduling and execution logic

import {
  Flow,
  FlowEvent,
  FlowAssignment,
  ScheduledAction,
  ActionData,
  FlowType,
} from '../types/flows';

/**
 * Calculate scheduled date for a flow event based on flow type and assignment
 */
export function calculateEventDate(
  event: FlowEvent,
  flow: Flow,
  assignment: FlowAssignment
): Date {
  const startDate = new Date(assignment.startDate);
  
  switch (flow.type) {
    case 'dynamic':
      // Relative to assignment date
      if (event.relativeDay === undefined) {
        throw new Error('Dynamic flow event must have relativeDay');
      }
      const eventDate = new Date(startDate);
      eventDate.setDate(eventDate.getDate() + event.relativeDay);
      return combineDateAndTime(eventDate, event.executionTime);
      
    case 'static':
      // Absolute date
      if (!event.absoluteDate) {
        throw new Error('Static flow event must have absoluteDate');
      }
      // Skip if in the past (unless backfill is enabled)
      const absDate = new Date(event.absoluteDate);
      if (absDate < new Date() && !flow.settings.backfillPastEvents) {
        throw new Error('Event date is in the past and backfill is disabled');
      }
      return combineDateAndTime(absDate, event.executionTime);
      
    case 'recurring':
      // Calculate based on week number and day of week
      // dayOfWeek: 0 = Monday, 1 = Tuesday, ..., 6 = Sunday
      if (event.weekNumber === undefined || event.dayOfWeek === undefined) {
        throw new Error('Recurring flow event must have weekNumber and dayOfWeek');
      }
      if (!assignment.currentCycleStart) {
        throw new Error('Recurring flow assignment must have currentCycleStart');
      }
      const cycleStart = new Date(assignment.currentCycleStart);
      const targetDate = new Date(cycleStart);
      
      // Add weeks (weekNumber - 1) and days (dayOfWeek)
      // Assumes cycleStart is a Monday
      targetDate.setDate(targetDate.getDate() + (event.weekNumber - 1) * 7 + event.dayOfWeek);
      return combineDateAndTime(targetDate, event.executionTime);
      
    case 'event_triggered':
      // Immediate or delayed from trigger time
      const triggerTime = assignment.assignedAt;
      const delayMs = (event.delayMinutes || 0) * 60 * 1000;
      return new Date(triggerTime.getTime() + delayMs);
      
    default:
      throw new Error(`Unknown flow type: ${flow.type}`);
  }
}

/**
 * Combine a date with a time string (HH:mm format)
 */
function combineDateAndTime(date: Date, timeString?: string): Date {
  const result = new Date(date);
  if (timeString) {
    const [hours, minutes] = timeString.split(':').map(Number);
    result.setHours(hours, minutes || 0, 0, 0);
  }
  return result;
}

/**
 * Generate scheduled actions when a flow is assigned to a client
 */
export function generateScheduledActions(
  flow: Flow,
  events: FlowEvent[],
  assignment: FlowAssignment
): ScheduledAction[] {
  const scheduledActions: ScheduledAction[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  for (const event of events) {
    try {
      let scheduledAt: Date;
      
      // Skip past dates for static flows (unless backfill enabled)
      if (flow.type === 'static' && event.absoluteDate) {
        const eventDate = new Date(event.absoluteDate);
        eventDate.setHours(0, 0, 0, 0);
        if (eventDate < today && !flow.settings.backfillPastEvents) {
          continue; // Skip this event
        }
      }
      
      scheduledAt = calculateEventDate(event, flow, assignment);
      
      const action: ScheduledAction = {
        id: generateId(),
        flowAssignmentId: assignment.id,
        flowEventId: event.id,
        clientId: assignment.clientId,
        scheduledAt,
        status: 'scheduled',
        actionData: event.actionData,
        retryCount: 0,
        maxRetries: 3,
        createdAt: new Date(),
      };
      
      scheduledActions.push(action);
    } catch (error) {
      console.error(`Failed to schedule event ${event.id}:`, error);
      // Continue with other events even if one fails
    }
  }
  
  // Sort by scheduled date
  scheduledActions.sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime());
  
  return scheduledActions;
}

/**
 * Calculate next regeneration date for recurring flows
 */
export function calculateNextRegenerationDate(
  flow: RecurringFlow,
  assignment: FlowAssignment
): Date {
  if (!assignment.currentCycleEnd) {
    throw new Error('Assignment must have currentCycleEnd for regeneration calculation');
  }
  
  const cycleEnd = new Date(assignment.currentCycleEnd);
  const offsetWeeks = flow.settings.regenerationOffsetWeeks;
  
  // Subtract offset weeks from cycle end
  const regenerationDate = new Date(cycleEnd);
  regenerationDate.setDate(regenerationDate.getDate() - offsetWeeks * 7);
  
  return regenerationDate;
}

/**
 * Check if a recurring flow should regenerate
 */
export function shouldRegenerateRecurringFlow(
  flow: RecurringFlow,
  assignment: FlowAssignment
): boolean {
  if (!assignment.nextRegenerationDate) {
    return false;
  }
  
  const now = new Date();
  return now >= assignment.nextRegenerationDate;
}

/**
 * Regenerate a recurring flow cycle
 */
export function regenerateRecurringCycle(
  flow: RecurringFlow,
  assignment: FlowAssignment
): FlowAssignment {
  if (!assignment.currentCycleEnd) {
    throw new Error('Cannot regenerate: assignment missing currentCycleEnd');
  }
  
  const cycleEnd = new Date(assignment.currentCycleEnd);
  const nextCycleStart = new Date(cycleEnd);
  nextCycleStart.setDate(nextCycleStart.getDate() + 1); // Start next day
  
  const nextCycleEnd = new Date(nextCycleStart);
  nextCycleEnd.setDate(nextCycleEnd.getDate() + flow.settings.lengthWeeks * 7 - 1);
  
  const nextRegen = calculateNextRegenerationDate(flow, {
    ...assignment,
    currentCycleStart: nextCycleStart,
    currentCycleEnd: nextCycleEnd,
  });
  
  return {
    ...assignment,
    currentCycleStart: nextCycleStart,
    currentCycleEnd: nextCycleEnd,
    nextRegenerationDate: nextRegen,
  };
}

/**
 * Process template variables in message content
 */
export function processTemplateVariables(
  content: string,
  variables: Record<string, string>
): string {
  let processed = content;
  
  // Replace {{variable}} with actual values
  for (const [key, value] of Object.entries(variables)) {
    const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
    processed = processed.replace(regex, value || '');
  }
  
  // Remove any unmatched template variables (optional: could throw error instead)
  processed = processed.replace(/\{\{[^}]+\}\}/g, '');
  
  return processed;
}

/**
 * Generate a unique ID (in production, use proper UUID generation)
 */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// Import RecurringFlow type
import { RecurringFlow } from '../types/flows';

