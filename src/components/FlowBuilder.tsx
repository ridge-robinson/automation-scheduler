// Flow Builder - Main builder interface with calendar/timeline view

import React, { useState, useCallback } from 'react';
import { Flow, FlowEvent, FlowType, ActionType } from '../types/flows';
import FlowBuilderHeader from './FlowBuilderHeader';
import FlowBuilderToolbox from './FlowBuilderToolbox';
import FlowBuilderCanvas from './FlowBuilderCanvas';
import ActionDetailModal from './ActionDetailModal';
import EventTriggeredFlowBuilder from './EventTriggeredFlowBuilder';

interface FlowBuilderProps {
  flow: Partial<Flow>;
  events: FlowEvent[];
  onSave: (flow: Flow, events: FlowEvent[]) => void;
  onCancel: () => void;
}

const FlowBuilder: React.FC<FlowBuilderProps> = ({
  flow,
  events,
  onSave,
  onCancel,
}) => {
  const [flowState, setFlowState] = useState<Partial<Flow>>(flow);
  const [eventsState, setEventsState] = useState<FlowEvent[]>(events);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [isToolboxOpen, setIsToolboxOpen] = useState(true);
  const [draggedActionType, setDraggedActionType] = useState<ActionType | null>(
    null
  );

  const handleFlowChange = useCallback(
    (updates: Partial<Flow>) => {
      setFlowState((prev) => ({ ...prev, ...updates }));
    },
    []
  );

  const handleAddEvent = useCallback(
    (
      actionType: ActionType,
      timelineSlot: {
        relativeDay?: number;
        absoluteDate?: Date;
        weekNumber?: number;
        dayOfWeek?: number;
      }
    ) => {
      const newEvent: FlowEvent = {
        id: `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        flowId: flowState.id || 'temp',
        actionType,
        actionData: getDefaultActionData(actionType),
        ...timelineSlot,
        sequenceOrder: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      setEventsState((prev) => [...prev, newEvent]);
      setSelectedEventId(newEvent.id);
      setDraggedActionType(null);
    },
    [flowState.id]
  );

  const handleUpdateEvent = useCallback((updatedEvent: FlowEvent) => {
    setEventsState((prev) =>
      prev.map((e) => (e.id === updatedEvent.id ? updatedEvent : e))
    );
  }, []);

  const handleDeleteEvent = useCallback((eventId: string) => {
    setEventsState((prev) => prev.filter((e) => e.id !== eventId));
    if (selectedEventId === eventId) {
      setSelectedEventId(null);
    }
  }, [selectedEventId]);

  const handleMoveEvent = useCallback((
    eventId: string,
    timelineSlot: {
      relativeDay?: number;
      absoluteDate?: Date;
      weekNumber?: number;
      dayOfWeek?: number;
    }
  ) => {
    setEventsState((prev) =>
      prev.map((e) => {
        if (e.id === eventId) {
          // Clear old timing properties
          const updated: FlowEvent = {
            ...e,
            relativeDay: undefined,
            absoluteDate: undefined,
            weekNumber: undefined,
            dayOfWeek: undefined,
            // Set new timing properties
            ...timelineSlot,
            updatedAt: new Date(),
          };
          return updated;
        }
        return e;
      })
    );
  }, []);

  const handleSave = useCallback(() => {
    if (!flowState.name || !flowState.type) {
      alert('Please provide a flow name and type');
      return;
    }

    const completeFlow: Flow = {
      id: flowState.id || `flow-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: flowState.name,
      description: flowState.description,
      type: flowState.type as FlowType,
      triggerType: flowState.triggerType || 'manual',
      settings: flowState.settings || getDefaultSettings(flowState.type as FlowType),
      createdBy: flowState.createdBy || 'demo-user',
      createdAt: flowState.createdAt || new Date(),
      updatedAt: new Date(),
      isPublished: flowState.isPublished || false,
      isDeleted: false,
    } as Flow;

    onSave(completeFlow, eventsState);
  }, [flowState, eventsState, onSave]);

  const selectedEvent = eventsState.find((e) => e.id === selectedEventId);

  // Use different builder for event-triggered flows
  if (flowState.type === 'event_triggered') {
    return (
      <EventTriggeredFlowBuilder
        flow={flowState}
        events={eventsState}
        onSave={(flow, events) => {
          const completeFlow: Flow = {
            ...flow,
            id: flowState.id || flow.id,
            type: 'event_triggered',
            triggerType: flowState.triggerType || 'workout_logged',
            settings: flowState.settings || flow.settings,
            createdBy: flowState.createdBy || flow.createdBy || 'demo-user',
            createdAt: flowState.createdAt || flow.createdAt || new Date(),
            updatedAt: new Date(),
            isPublished: flowState.isPublished || flow.isPublished || false,
            isDeleted: false,
          } as Flow;
          onSave(completeFlow, events);
        }}
        onCancel={onCancel}
      />
    );
  }

  return (
    <div className="flex h-full bg-gray-50">
      {/* Toolbox Sidebar */}
      {isToolboxOpen && (
        <FlowBuilderToolbox
          onActionDragStart={setDraggedActionType}
          onActionDragEnd={() => setDraggedActionType(null)}
        />
      )}

      {/* Main Canvas Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <FlowBuilderHeader
          flow={flowState}
          onFlowChange={handleFlowChange}
          onSave={handleSave}
          onCancel={onCancel}
          onToggleToolbox={() => setIsToolboxOpen(!isToolboxOpen)}
          isToolboxOpen={isToolboxOpen}
        />

        {/* Canvas */}
        <div className="flex-1 overflow-auto">
          <FlowBuilderCanvas
            flow={flowState as Partial<Flow>}
            events={eventsState}
            draggedActionType={draggedActionType}
            onAddEvent={handleAddEvent}
            onEventClick={setSelectedEventId}
            onDeleteEvent={handleDeleteEvent}
            onEventMove={handleMoveEvent}
          />
        </div>
      </div>

      {/* Action Detail Modal */}
      {selectedEvent && (
        <ActionDetailModal
          event={selectedEvent}
          flowType={flowState.type as FlowType}
          onUpdate={handleUpdateEvent}
          onClose={() => setSelectedEventId(null)}
          onDelete={() => {
            handleDeleteEvent(selectedEvent.id);
            setSelectedEventId(null);
          }}
        />
      )}
    </div>
  );
};

// Helper functions
function getDefaultActionData(actionType: ActionType): any {
  switch (actionType) {
    case 'message':
      return { content: '', templateVariables: {} };
    case 'workout':
      return { workoutName: '' };
    case 'resource':
      return { name: '', resourceId: '' };
    case 'task':
      return { title: '', description: '' };
    default:
      return {};
  }
}

function getDefaultSettings(type: FlowType): Record<string, any> {
  switch (type) {
    case 'static':
      const today = new Date();
      return { 
        backfillPastEvents: false,
        startDate: today.toISOString().split('T')[0],
        durationDays: 30,
      };
    case 'recurring':
      return { lengthWeeks: 1, regenerationOffsetWeeks: 0 };
    case 'event_triggered':
      return { triggerEventType: '', triggerDelayMinutes: 0 };
    default:
      return {};
  }
}

export default FlowBuilder;

