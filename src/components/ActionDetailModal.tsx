// Action Detail Modal - Edit action configuration

import React, { useState, useEffect } from 'react';
import { FlowEvent, FlowType, ActionType } from '../types/flows';
import { AVAILABLE_TEMPLATE_VARIABLES } from '../types/flows';

interface ActionDetailModalProps {
  event: FlowEvent;
  flowType: FlowType;
  onUpdate: (event: FlowEvent) => void;
  onClose: () => void;
  onDelete: () => void;
}

const ActionDetailModal: React.FC<ActionDetailModalProps> = ({
  event,
  flowType,
  onUpdate,
  onClose,
  onDelete,
}) => {
  const [actionData, setActionData] = useState<any>(event.actionData);
  const [executionTime, setExecutionTime] = useState(
    event.executionTime || '09:00'
  );

  useEffect(() => {
    setActionData(event.actionData);
    setExecutionTime(event.executionTime || '09:00');
  }, [event]);

  const handleSave = () => {
    const updatedEvent: FlowEvent = {
      ...event,
      actionData,
      // Only set executionTime for non-event-triggered flows
      executionTime: flowType === 'event_triggered' ? undefined : executionTime,
      updatedAt: new Date(),
    };
    onUpdate(updatedEvent);
    onClose();
  };

  const insertVariable = (variable: string) => {
    const currentContent = actionData.content || '';
    const newContent = currentContent + `{{${variable}}}`;
    setActionData({ ...actionData, content: newContent });
  };

  const renderActionFields = () => {
    switch (event.actionType) {
      case 'message':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message Content
              </label>
              <textarea
                value={actionData.content || ''}
                onChange={(e) =>
                  setActionData({ ...actionData, content: e.target.value })
                }
                rows={6}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
                placeholder="Enter your message here..."
              />
              <div className="mt-2">
                <p className="text-xs text-gray-600 mb-2">
                  Insert variables:
                </p>
                <div className="flex flex-wrap gap-2">
                  {AVAILABLE_TEMPLATE_VARIABLES.map((variable) => (
                    <button
                      key={variable.key}
                      onClick={() => insertVariable(variable.key)}
                      className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded border border-gray-300 text-gray-700"
                      title={variable.description}
                    >
                      {`{{${variable.key}}}`}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'workout':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Workout Name
              </label>
              <input
                type="text"
                value={actionData.workoutName || ''}
                onChange={(e) =>
                  setActionData({ ...actionData, workoutName: e.target.value })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
                placeholder="Enter workout name..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Workout ID (Optional)
              </label>
              <input
                type="text"
                value={actionData.workoutId || ''}
                onChange={(e) =>
                  setActionData({ ...actionData, workoutId: e.target.value })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
                placeholder="Workout ID..."
              />
            </div>
          </div>
        );

      case 'resource':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Resource Name
              </label>
              <input
                type="text"
                value={actionData.name || ''}
                onChange={(e) =>
                  setActionData({ ...actionData, name: e.target.value })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
                placeholder="Enter resource name..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Resource ID
              </label>
              <input
                type="text"
                value={actionData.resourceId || ''}
                onChange={(e) =>
                  setActionData({ ...actionData, resourceId: e.target.value })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
                placeholder="Resource ID..."
              />
            </div>
          </div>
        );

      case 'task':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Task Title
              </label>
              <input
                type="text"
                value={actionData.title || ''}
                onChange={(e) =>
                  setActionData({ ...actionData, title: e.target.value })
                }
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
                placeholder="Enter task title..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={actionData.description || ''}
                onChange={(e) =>
                  setActionData({ ...actionData, description: e.target.value })
                }
                rows={4}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
                placeholder="Enter task description..."
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">
            Edit {event.actionType.charAt(0).toUpperCase() + event.actionType.slice(1)} Action
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {renderActionFields()}

          {/* Execution Time - Only show for calendar-based flows */}
          {flowType !== 'event_triggered' && (
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Send/Execute At
              </label>
              <input
                type="time"
                value={executionTime}
                onChange={(e) => setExecutionTime(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <button
            onClick={onDelete}
            className="px-4 py-2 text-red-600 border border-red-300 rounded-lg font-medium hover:bg-red-50 transition-colors"
          >
            Delete
          </button>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-[#0ea5e9] text-white rounded-lg font-medium hover:bg-[#0284c7] transition-colors"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActionDetailModal;

