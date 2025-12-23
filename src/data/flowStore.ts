// Local Flow Store - Manages flows in memory and localStorage

import { Flow, FlowEvent, FlowCard } from '../types/flows';

const STORAGE_KEY = 'automation-flows';

interface StoredFlow {
  flow: Flow;
  events: FlowEvent[];
}

// In-memory cache
let flowsCache: StoredFlow[] | null = null;

/**
 * Load flows from localStorage
 */
export function loadFlows(): StoredFlow[] {
  if (flowsCache) {
    return flowsCache;
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      flowsCache = JSON.parse(stored).map((item: any) => ({
        flow: {
          ...item.flow,
          createdAt: new Date(item.flow.createdAt),
          updatedAt: new Date(item.flow.updatedAt),
        },
        events: item.events.map((e: any) => ({
          ...e,
          createdAt: new Date(e.createdAt),
          updatedAt: new Date(e.updatedAt),
          absoluteDate: e.absoluteDate ? new Date(e.absoluteDate) : undefined,
        })),
      }));
      return flowsCache!;
    }
  } catch (error) {
    console.error('Error loading flows from localStorage:', error);
  }

  // Return default flows for demo
  flowsCache = getDefaultFlows();
  saveFlows(flowsCache);
  return flowsCache;
}

/**
 * Save flows to localStorage
 */
export function saveFlows(flows: StoredFlow[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(flows));
    flowsCache = flows;
  } catch (error) {
    console.error('Error saving flows to localStorage:', error);
  }
}

/**
 * Get flow by ID
 */
export function getFlowById(flowId: string): StoredFlow | undefined {
  const flows = loadFlows();
  return flows.find((f) => f.flow.id === flowId);
}

/**
 * Save a single flow
 */
export function saveFlow(flow: Flow, events: FlowEvent[]): void {
  const flows = loadFlows();
  const existingIndex = flows.findIndex((f) => f.flow.id === flow.id);

  const storedFlow: StoredFlow = {
    flow: {
      ...flow,
      updatedAt: new Date(),
    },
    events,
  };

  if (existingIndex >= 0) {
    flows[existingIndex] = storedFlow;
  } else {
    flows.push(storedFlow);
  }

  saveFlows(flows);
}

/**
 * Delete a flow
 */
export function deleteFlow(flowId: string): void {
  const flows = loadFlows();
  const filtered = flows.filter((f) => f.flow.id !== flowId);
  saveFlows(filtered);
}

/**
 * Get flow cards for dashboard
 */
export function getFlowCards(): FlowCard[] {
  const flows = loadFlows();
  return flows.map((stored) => {
    const { flow, events } = stored;
    return {
      id: flow.id,
      name: flow.name,
      type: flow.type,
      duration: calculateDuration(flow, events),
      itemCount: events.length,
      activeClientCount: 0, // Will be updated by caller using assignmentStore
      lastModified: flow.updatedAt,
    };
  });
}

/**
 * Calculate duration string for a flow
 */
function calculateDuration(flow: Flow, events: FlowEvent[]): string {
  switch (flow.type) {
    case 'dynamic':
      const maxDay = Math.max(...events.map((e) => e.relativeDay || 0), 0);
      return maxDay > 0 ? `${maxDay} Days` : 'Not configured';
    case 'static':
      return 'Custom Dates';
    case 'recurring':
      return `${flow.settings.lengthWeeks || 1} Week${(flow.settings.lengthWeeks || 1) > 1 ? 's' : ''}`;
    case 'event_triggered':
      return 'Event-Based';
    default:
      return 'Unknown';
  }
}

/**
 * Get default flows for demo
 */
function getDefaultFlows(): StoredFlow[] {
  const now = new Date();
  const flow1Id = 'flow-1';
  const flow2Id = 'flow-2';

  return [
    {
      flow: {
        id: flow1Id,
        name: 'New Client Welcome',
        description: 'Welcome new clients with onboarding messages',
        type: 'dynamic',
        triggerType: 'new_client',
        settings: {},
        createdBy: 'demo-user',
        createdAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        updatedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        isPublished: true,
        isDeleted: false,
      },
      events: [
        {
          id: 'event-1-1',
          flowId: flow1Id,
          actionType: 'message',
          actionData: {
            content: 'Welcome {{first_name}}! We\'re excited to have you on this journey.',
          },
          relativeDay: 1,
          executionTime: '09:00',
          sequenceOrder: 0,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 'event-1-2',
          flowId: flow1Id,
          actionType: 'message',
          actionData: {
            content: 'Here are some resources to get you started, {{first_name}}!',
          },
          relativeDay: 3,
          executionTime: '10:00',
          sequenceOrder: 0,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 'event-1-3',
          flowId: flow1Id,
          actionType: 'task',
          actionData: {
            title: 'Complete your profile',
            description: 'Add your goals and preferences',
          },
          relativeDay: 7,
          executionTime: '09:00',
          sequenceOrder: 0,
          createdAt: now,
          updatedAt: now,
        },
      ],
    },
    {
      flow: {
        id: flow2Id,
        name: 'Weekly Check-In',
        description: 'Weekly maintenance and motivation',
        type: 'recurring',
        triggerType: 'manual',
        settings: {
          lengthWeeks: 2,
          regenerationOffsetWeeks: 1,
        },
        createdBy: 'demo-user',
        createdAt: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000), // 14 days ago
        updatedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        isPublished: true,
        isDeleted: false,
      },
      events: [
        {
          id: 'event-2-1',
          flowId: flow2Id,
          actionType: 'message',
          actionData: {
            content: 'Happy Monday, {{first_name}}! Let\'s make this week great!',
          },
          weekNumber: 1,
          dayOfWeek: 0, // Monday (0 = Monday, 6 = Sunday)
          executionTime: '08:00',
          sequenceOrder: 0,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 'event-2-2',
          flowId: flow2Id,
          actionType: 'workout',
          actionData: {
            workoutName: 'Weekly Strength Training',
          },
          weekNumber: 1,
          dayOfWeek: 1, // Tuesday (0 = Monday, 6 = Sunday)
          executionTime: '09:00',
          sequenceOrder: 0,
          createdAt: now,
          updatedAt: now,
        },
      ],
    },
  ];
}

