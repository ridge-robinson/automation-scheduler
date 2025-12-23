// Assignment Store - Manages flow assignments to clients

import { FlowAssignment } from '../types/flows';

const STORAGE_KEY = 'automation-assignments';

interface StoredAssignment extends FlowAssignment {
  // Extend if needed
}

// In-memory cache
let assignmentsCache: StoredAssignment[] | null = null;

/**
 * Load assignments from localStorage
 */
export function loadAssignments(): StoredAssignment[] {
  if (assignmentsCache) {
    return assignmentsCache;
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      assignmentsCache = JSON.parse(stored).map((item: any) => ({
        ...item,
        startDate: new Date(item.startDate),
        currentCycleStart: item.currentCycleStart ? new Date(item.currentCycleStart) : undefined,
        currentCycleEnd: item.currentCycleEnd ? new Date(item.currentCycleEnd) : undefined,
        nextRegenerationDate: item.nextRegenerationDate ? new Date(item.nextRegenerationDate) : undefined,
        assignedAt: new Date(item.assignedAt),
        completedAt: item.completedAt ? new Date(item.completedAt) : undefined,
        cancelledAt: item.cancelledAt ? new Date(item.cancelledAt) : undefined,
      }));
      return assignmentsCache!;
    }
  } catch (error) {
    console.error('Error loading assignments from localStorage:', error);
  }

  assignmentsCache = [];
  saveAssignments(assignmentsCache);
  return assignmentsCache;
}

/**
 * Save assignments to localStorage
 */
export function saveAssignments(assignments: StoredAssignment[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(assignments));
    assignmentsCache = assignments;
  } catch (error) {
    console.error('Error saving assignments to localStorage:', error);
  }
}

/**
 * Assign a flow to clients
 */
export function assignFlowToClients(
  flowId: string,
  clientIds: string[],
  assignedBy?: string
): StoredAssignment[] {
  const assignments = loadAssignments();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const newAssignments: StoredAssignment[] = clientIds.map((clientId) => {
    // Check if assignment already exists
    const existing = assignments.find(
      (a) => a.flowId === flowId && a.clientId === clientId && a.status === 'active'
    );

    if (existing) {
      return existing; // Don't create duplicate
    }

    return {
      id: `assignment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      flowId,
      clientId,
      assignedBy,
      startDate: today,
      status: 'active',
      assignedAt: new Date(),
    };
  });

  // Add new assignments
  const updatedAssignments = [...assignments, ...newAssignments.filter((a) => !assignments.find((existing) => existing.id === a.id))];
  saveAssignments(updatedAssignments);
  return newAssignments;
}

/**
 * Get assignments for a flow (all statuses or just active)
 */
export function getAssignmentsForFlow(flowId: string, includeInactive: boolean = false): StoredAssignment[] {
  const assignments = loadAssignments();
  return assignments.filter((a) => {
    if (a.flowId !== flowId) return false;
    return includeInactive || a.status === 'active';
  });
}

/**
 * Get client IDs assigned to a flow
 */
export function getClientIdsForFlow(flowId: string): string[] {
  const assignments = getAssignmentsForFlow(flowId);
  return assignments.map((a) => a.clientId);
}

/**
 * Remove assignment (unassign client from flow)
 */
export function unassignClientFromFlow(flowId: string, clientId: string): void {
  const assignments = loadAssignments();
  const updated = assignments.map((a) => {
    if (a.flowId === flowId && a.clientId === clientId) {
      return {
        ...a,
        status: 'cancelled' as const,
        cancelledAt: new Date(),
      };
    }
    return a;
  });
  saveAssignments(updated);
}

/**
 * Get active client count for a flow
 */
export function getActiveClientCount(flowId: string): number {
  return getAssignmentsForFlow(flowId, false).length;
}

/**
 * Get assignments for a client
 */
export function getAssignmentsForClient(clientId: string, includeInactive: boolean = false): StoredAssignment[] {
  const assignments = loadAssignments();
  return assignments.filter((a) => {
    if (a.clientId !== clientId) return false;
    return includeInactive || a.status === 'active';
  });
}

/**
 * Pause/unpause an assignment
 */
export function updateAssignmentStatus(
  flowId: string,
  clientId: string,
  status: 'active' | 'paused' | 'completed' | 'cancelled'
): void {
  const assignments = loadAssignments();
  const updated = assignments.map((a) => {
    if (a.flowId === flowId && a.clientId === clientId) {
      return {
        ...a,
        status,
        cancelledAt: status === 'cancelled' ? new Date() : a.cancelledAt,
      };
    }
    return a;
  });
  saveAssignments(updated);
}

/**
 * Pause/unpause multiple assignments
 */
export function updateMultipleAssignmentStatus(
  assignmentIds: string[],
  status: 'active' | 'paused' | 'completed' | 'cancelled'
): void {
  const assignments = loadAssignments();
  const updated = assignments.map((a) => {
    if (assignmentIds.includes(a.id)) {
      return {
        ...a,
        status,
        cancelledAt: status === 'cancelled' ? new Date() : a.cancelledAt,
      };
    }
    return a;
  });
  saveAssignments(updated);
}

