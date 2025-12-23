// Event-Triggered Flow Builder - Simple "When X happens, do Y" interface

import React, { useState, useCallback } from 'react';
import { Flow, FlowEvent, ActionType } from '../types/flows';
import ActionDetailModal from './ActionDetailModal';

interface EventTriggeredFlowBuilderProps {
  flow: Partial<Flow>;
  events: FlowEvent[];
  onSave: (flow: Flow, events: FlowEvent[]) => void;
  onCancel: () => void;
}

const AVAILABLE_TRIGGERS = [
  { value: 'workout_logged', label: 'Workout Logged', description: 'When a client logs a workout' },
  { value: 'session_missed', label: 'Session Missed', description: 'When a client misses a scheduled session' },
  { value: 'goal_achieved', label: 'Goal Achieved', description: 'When a client achieves a goal' },
  { value: 'milestone_reached', label: 'Milestone Reached', description: 'When a client reaches a milestone' },
  { value: 'inactivity_period', label: 'Inactivity Period', description: 'When a client is inactive for X days' },
];

const EventTriggeredFlowBuilder: React.FC<EventTriggeredFlowBuilderProps> = ({
  flow,
  events,
  onSave,
  onCancel,
}) => {
  const [flowState, setFlowState] = useState<Partial<Flow>>({
    ...flow,
    triggerType: flow.triggerType || 'workout_logged',
    settings: {
      ...flow.settings,
      triggerEventType: flow.settings?.triggerEventType || 'workout_logged',
      triggerDelayMinutes: flow.settings?.triggerDelayMinutes || 0,
    },
  });

  const [eventsState, setEventsState] = useState<FlowEvent[]>(events);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [newActionType, setNewActionType] = useState<ActionType | null>(null);

  const handleTriggerChange = useCallback((triggerType: string) => {
    setFlowState((prev) => ({
      ...prev,
      triggerType: triggerType as any,
      settings: {
        ...prev.settings,
        triggerEventType: triggerType,
      },
    }));
  }, []);

  const handleDelayChange = useCallback((delayMinutes: number) => {
    setFlowState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        triggerDelayMinutes: delayMinutes,
      },
    }));
    
    // Update all existing events with the new delay
    setEventsState((prev) =>
      prev.map((event) => ({
        ...event,
        delayMinutes,
      }))
    );
  }, []);

  const handleAddAction = useCallback((actionType: ActionType) => {
    const newEvent: FlowEvent = {
      id: `event-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      flowId: flowState.id || 'temp',
      actionType,
      actionData: getDefaultActionData(actionType),
      delayMinutes: flowState.settings?.triggerDelayMinutes || 0,
      sequenceOrder: eventsState.length,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setEventsState((prev) => [...prev, newEvent]);
    setSelectedEventId(newEvent.id);
    setNewActionType(null);
  }, [flowState.id, flowState.settings, eventsState.length]);

  const handleUpdateEvent = useCallback((updatedEvent: FlowEvent) => {
    setEventsState((prev) =>
      prev.map((e) => (e.id === updatedEvent.id ? updatedEvent : e))
    );
  }, []);

  const handleDeleteEvent = useCallback((eventId: string) => {
    setEventsState((prev) => {
      const filtered = prev.filter((e) => e.id !== eventId);
      // Reorder sequence
      return filtered.map((e, index) => ({ ...e, sequenceOrder: index }));
    });
    if (selectedEventId === eventId) {
      setSelectedEventId(null);
    }
  }, [selectedEventId]);

  const handleSave = useCallback(() => {
    if (!flowState.name) {
      alert('Please provide a flow name');
      return;
    }

    // Update events with the current delay from flow settings
    const delayMinutes = flowState.settings?.triggerDelayMinutes || 0;
    const updatedEvents = eventsState.map((event) => ({
      ...event,
      delayMinutes,
    }));

    const completeFlow: Flow = {
      id: flowState.id || `flow-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: flowState.name,
      description: flowState.description,
      type: 'event_triggered',
      triggerType: flowState.triggerType || 'workout_logged',
      settings: flowState.settings || {
        triggerEventType: 'workout_logged',
        triggerDelayMinutes: 0,
      },
      createdBy: flowState.createdBy || 'demo-user',
      createdAt: flowState.createdAt || new Date(),
      updatedAt: new Date(),
      isPublished: flowState.isPublished || false,
      isDeleted: false,
    } as Flow;

    onSave(completeFlow, updatedEvents);
  }, [flowState, eventsState, onSave]);

  const selectedEvent = eventsState.find((e) => e.id === selectedEventId);
  const selectedTrigger = AVAILABLE_TRIGGERS.find(
    (t) => t.value === flowState.settings?.triggerEventType
  );

  return (
    <div className="flex h-full bg-gray-50">
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <input
              type="text"
              value={flowState.name || ''}
              onChange={(e) => setFlowState((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Flow name..."
              className="text-xl font-semibold border-none outline-none bg-transparent text-gray-900"
            />
            <div className="flex items-center gap-3">
              <button
                onClick={onCancel}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-[#0ea5e9] text-white rounded-lg font-medium hover:bg-[#0284c7] transition-colors"
              >
                Save Flow
              </button>
            </div>
          </div>

          {/* Trigger Configuration */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">When:</label>
              <select
                value={flowState.settings?.triggerEventType || 'workout_logged'}
                onChange={(e) => handleTriggerChange(e.target.value)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
              >
                {AVAILABLE_TRIGGERS.map((trigger) => (
                  <option key={trigger.value} value={trigger.value}>
                    {trigger.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">Delay:</label>
              <input
                type="number"
                min="0"
                value={flowState.settings?.triggerDelayMinutes || 0}
                onChange={(e) => handleDelayChange(parseInt(e.target.value) || 0)}
                className="w-20 px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
              />
              <span className="text-sm text-gray-600">minutes</span>
            </div>
          </div>
        </div>

        {/* Builder Content */}
        <div className="flex-1 overflow-auto p-6">
          <div className="max-w-4xl mx-auto">
            {/* Trigger Description */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <span className="text-2xl">⚡</span>
                <div>
                  <h3 className="font-semibold text-blue-900 mb-1">
                    {selectedTrigger?.label || 'Event Trigger'}
                  </h3>
                  <p className="text-sm text-blue-700">
                    {selectedTrigger?.description || 'This flow will trigger when the selected event occurs'}
                    {flowState.settings?.triggerDelayMinutes > 0 && (
                      <span> (after {flowState.settings.triggerDelayMinutes} minute delay)</span>
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Actions Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Actions</h2>
                <div className="flex gap-2">
                  <button
                    onClick={() => setNewActionType('message')}
                    className="px-3 py-1.5 text-sm bg-blue-50 text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    + Message
                  </button>
                  <button
                    onClick={() => setNewActionType('workout')}
                    className="px-3 py-1.5 text-sm bg-purple-50 text-purple-700 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors"
                  >
                    + Workout
                  </button>
                  <button
                    onClick={() => setNewActionType('resource')}
                    className="px-3 py-1.5 text-sm bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100 transition-colors"
                  >
                    + Resource
                  </button>
                  <button
                    onClick={() => setNewActionType('task')}
                    className="px-3 py-1.5 text-sm bg-orange-50 text-orange-700 border border-orange-200 rounded-lg hover:bg-orange-100 transition-colors"
                  >
                    + Task
                  </button>
                </div>
              </div>

              {eventsState.length === 0 ? (
                <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                  <p className="text-gray-500 mb-2">No actions configured</p>
                  <p className="text-sm text-gray-400">Click the buttons above to add actions</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {eventsState
                    .sort((a, b) => a.sequenceOrder - b.sequenceOrder)
                    .map((event, index) => (
                      <div
                        key={event.id}
                        onClick={() => setSelectedEventId(event.id)}
                        className="bg-white border border-gray-200 rounded-lg p-4 cursor-pointer hover:border-[#0ea5e9] hover:shadow-md transition-all"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-medium text-gray-500 w-8">
                            {index + 1}.
                          </span>
                          <span className="text-2xl">{getActionIcon(event.actionType)}</span>
                          <div className="flex-1">
                            <h3 className="font-medium text-gray-900">
                              {getActionLabel(event.actionType)}
                            </h3>
                            <p className="text-sm text-gray-500 mt-1">
                              {getActionPreview(event)}
                            </p>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteEvent(event.id);
                            }}
                            className="text-gray-400 hover:text-red-500 transition-colors"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}

              {/* Add New Action Modal */}
              {newActionType && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
                    <h3 className="text-lg font-semibold mb-4">Add {getActionLabel(newActionType)}</h3>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setNewActionType(null)}
                        className="flex-1 px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg font-medium hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleAddAction(newActionType)}
                        className="flex-1 px-4 py-2 bg-[#0ea5e9] text-white rounded-lg font-medium hover:bg-[#0284c7]"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action Detail Modal */}
      {selectedEvent && (
        <ActionDetailModal
          event={selectedEvent}
          flowType="event_triggered"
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

function getActionIcon(actionType: ActionType): string {
  switch (actionType) {
    case 'message':
      return '💬';
    case 'workout':
      return '🏋️';
    case 'resource':
      return '📄';
    case 'task':
      return '✅';
    default:
      return '📋';
  }
}

function getActionLabel(actionType: ActionType): string {
  switch (actionType) {
    case 'message':
      return 'Send Message';
    case 'workout':
      return 'Assign Workout';
    case 'resource':
      return 'Add Resource';
    case 'task':
      return 'Create Task';
    default:
      return actionType;
  }
}

function getActionPreview(event: FlowEvent): string {
  const data = event.actionData as any;
  if (event.actionType === 'message') {
    return data.content?.substring(0, 50) || 'No content';
  } else if (event.actionType === 'workout') {
    return data.workoutName || 'No workout selected';
  } else if (event.actionType === 'resource') {
    return data.name || 'No resource selected';
  } else if (event.actionType === 'task') {
    return data.title || 'No title';
  }
  return '';
}

export default EventTriggeredFlowBuilder;

