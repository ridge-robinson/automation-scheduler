// Flow Assignment Service - Handles flow assignment logic

import {
  Flow,
  FlowEvent,
  FlowAssignment,
  ScheduledAction,
} from '../types/flows';
import {
  generateScheduledActions,
  calculateNextRegenerationDate,
  shouldRegenerateRecurringFlow,
  regenerateRecurringCycle,
} from './flowEngine';

/**
 * Assign a flow to a client
 */
export function assignFlowToClient(
  flow: Flow,
  events: FlowEvent[],
  clientId: string,
  assignedBy?: string,
  triggerContext?: Record<string, any>
): FlowAssignment {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let startDate = new Date(today);
  let currentCycleStart: Date | undefined;
  let currentCycleEnd: Date | undefined;
  let nextRegenerationDate: Date | undefined;

  // Calculate cycle dates for recurring flows
  if (flow.type === 'recurring') {
    currentCycleStart = new Date(today);
    const lengthWeeks = flow.settings.lengthWeeks || 1;
    currentCycleEnd = new Date(today);
    currentCycleEnd.setDate(
      currentCycleEnd.getDate() + lengthWeeks * 7 - 1
    );
    nextRegenerationDate = calculateNextRegenerationDate(
      flow as any,
      {
        id: 'temp',
        flowId: flow.id,
        clientId,
        startDate,
        currentCycleStart,
        currentCycleEnd,
        status: 'active',
        assignedAt: new Date(),
      }
    );
  }

  const assignment: FlowAssignment = {
    id: generateId(),
    flowId: flow.id,
    clientId,
    assignedBy,
    startDate,
    currentCycleStart,
    currentCycleEnd,
    nextRegenerationDate,
    status: 'active',
    triggerContext,
    assignedAt: new Date(),
  };

  return assignment;
}

/**
 * Generate scheduled actions when assigning a flow
 */
export function createScheduledActionsForAssignment(
  flow: Flow,
  events: FlowEvent[],
  assignment: FlowAssignment
): ScheduledAction[] {
  return generateScheduledActions(flow, events, assignment);
}

/**
 * Check and regenerate recurring flows if needed
 */
export function processRecurringFlowRegeneration(
  flow: Flow,
  assignment: FlowAssignment
): {
  shouldRegenerate: boolean;
  updatedAssignment?: FlowAssignment;
  newScheduledActions?: ScheduledAction[];
} {
  if (flow.type !== 'recurring') {
    return { shouldRegenerate: false };
  }

  if (shouldRegenerateRecurringFlow(flow as any, assignment)) {
    const updatedAssignment = regenerateRecurringCycle(flow as any, assignment);
    
    // In a real implementation, you would fetch the flow events here
    // For now, returning empty array - would be populated from DB
    return {
      shouldRegenerate: true,
      updatedAssignment,
      newScheduledActions: [],
    };
  }

  return { shouldRegenerate: false };
}

/**
 * Get flows that should be auto-assigned based on triggers
 */
export function getFlowsForAutoAssignment(
  triggerType: string,
  clientId: string,
  triggerContext?: Record<string, any>
): Array<{ flow: Flow; events: FlowEvent[] }> {
  // In real implementation, query database for flows with matching trigger_type
  // For now, return empty array
  return [];
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

