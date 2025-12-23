// Flow Builder Header - Settings and flow configuration

import React from 'react';
import { Flow, FlowType, TriggerType } from '../types/flows';

interface FlowBuilderHeaderProps {
  flow: Partial<Flow>;
  onFlowChange: (updates: Partial<Flow>) => void;
  onSave: () => void;
  onCancel: () => void;
  onToggleToolbox: () => void;
  isToolboxOpen: boolean;
}

const FlowBuilderHeader: React.FC<FlowBuilderHeaderProps> = ({
  flow,
  onFlowChange,
  onSave,
  onCancel,
  onToggleToolbox,
  isToolboxOpen,
}) => {
  const handleFlowTypeChange = (type: FlowType) => {
    let settings = {};
    switch (type) {
      case 'static':
        const today = new Date();
        settings = { 
          backfillPastEvents: false,
          startDate: today.toISOString().split('T')[0], // Default to today
          durationDays: 30, // Default to 30 days
        };
        break;
      case 'recurring':
        settings = { lengthWeeks: 1, regenerationOffsetWeeks: 0 };
        break;
      case 'event_triggered':
        settings = { triggerEventType: '', triggerDelayMinutes: 0 };
        break;
      default:
        settings = {};
    }
    onFlowChange({ type, settings });
  };

  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4">
      {/* Top Row */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <button
            onClick={onToggleToolbox}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title={isToolboxOpen ? 'Hide Toolbox' : 'Show Toolbox'}
          >
            <svg
              className="w-5 h-5 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
          <input
            type="text"
            value={flow.name || ''}
            onChange={(e) => onFlowChange({ name: e.target.value })}
            placeholder="Flow name..."
            className="text-xl font-semibold border-none outline-none bg-transparent text-gray-900"
          />
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onSave}
            className="px-4 py-2 bg-[#0ea5e9] text-white rounded-lg font-medium hover:bg-[#0284c7] transition-colors"
          >
            Save Flow
          </button>
        </div>
      </div>

      {/* Settings Row */}
      <div className="flex items-center gap-6">
        {/* Flow Type */}
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">Type:</label>
          <select
            value={flow.type || ''}
            onChange={(e) => handleFlowTypeChange(e.target.value as FlowType)}
            className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
          >
            <option value="">Select type...</option>
            <option value="dynamic">Dynamic (Relative)</option>
            <option value="static">Static (Absolute Dates)</option>
            <option value="recurring">Recurring (Weekly Loop)</option>
            <option value="event_triggered">Event-Triggered</option>
          </select>
        </div>

        {/* Trigger Type */}
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">Trigger:</label>
          <select
            value={flow.triggerType || 'manual'}
            onChange={(e) =>
              onFlowChange({ triggerType: e.target.value as TriggerType })
            }
            className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
          >
            <option value="manual">Manual Assignment</option>
            <option value="new_client">New Client Added</option>
            <option value="workout_logged">Workout Logged</option>
            <option value="session_missed">Session Missed</option>
          </select>
        </div>

        {/* Flow Type Specific Settings */}
        {flow.type === 'recurring' && (
          <>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">
                Length:
              </label>
              <select
                value={flow.settings?.lengthWeeks || 1}
                onChange={(e) =>
                  onFlowChange({
                    settings: {
                      ...flow.settings,
                      lengthWeeks: parseInt(e.target.value) as 1 | 2 | 3 | 4,
                    },
                  })
                }
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
              >
                <option value={1}>1 Week</option>
                <option value={2}>2 Weeks</option>
                <option value={3}>3 Weeks</option>
                <option value={4}>4 Weeks</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">
                Regenerate:
              </label>
              <select
                value={flow.settings?.regenerationOffsetWeeks || 0}
                onChange={(e) =>
                  onFlowChange({
                    settings: {
                      ...flow.settings,
                      regenerationOffsetWeeks: parseInt(e.target.value),
                    },
                  })
                }
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
              >
                <option value={0}>Upon Completion</option>
                {flow.settings?.lengthWeeks >= 2 && (
                  <option value={1}>1 Week Before End</option>
                )}
                {flow.settings?.lengthWeeks >= 3 && (
                  <option value={2}>2 Weeks Before End</option>
                )}
                {flow.settings?.lengthWeeks >= 4 && (
                  <option value={3}>3 Weeks Before End</option>
                )}
              </select>
            </div>
          </>
        )}

        {flow.type === 'static' && (
          <>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">
                Start Date:
              </label>
              <input
                type="date"
                value={flow.settings?.startDate || new Date().toISOString().split('T')[0]}
                onChange={(e) =>
                  onFlowChange({
                    settings: {
                      ...flow.settings,
                      startDate: e.target.value,
                    },
                  })
                }
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">
                Duration:
              </label>
              <input
                type="number"
                min="1"
                max="365"
                value={flow.settings?.durationDays || 30}
                onChange={(e) =>
                  onFlowChange({
                    settings: {
                      ...flow.settings,
                      durationDays: parseInt(e.target.value) || 30,
                    },
                  })
                }
                className="w-20 px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
              />
              <span className="text-sm text-gray-600">days</span>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">
                Backfill Past Events:
              </label>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={flow.settings?.backfillPastEvents || false}
                  onChange={(e) =>
                    onFlowChange({
                      settings: {
                        ...flow.settings,
                        backfillPastEvents: e.target.checked,
                      },
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0ea5e9]"></div>
              </label>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default FlowBuilderHeader;

