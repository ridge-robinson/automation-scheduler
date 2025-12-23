// Timeline Column - Individual day/week column in the canvas

import React from 'react';
import { FlowEvent } from '../types/flows';

interface TimelineColumnProps {
  label: string;
  events: FlowEvent[];
  isHovered: boolean;
  canDrop: boolean;
  onAddClick: () => void;
  onEventClick: (eventId: string) => void;
  onEventDelete: (eventId: string) => void;
  onEventMove?: (eventId: string, timelineSlot: {
    relativeDay?: number;
    absoluteDate?: Date;
    weekNumber?: number;
    dayOfWeek?: number;
  }) => void;
  timelineSlot?: {
    relativeDay?: number;
    absoluteDate?: Date;
    weekNumber?: number;
    dayOfWeek?: number;
  };
}

const TimelineColumn: React.FC<TimelineColumnProps> = ({
  label,
  events,
  isHovered,
  canDrop,
  onAddClick,
  onEventDelete,
  onEventClick,
  onEventMove,
  timelineSlot,
}) => {
  const getActionIcon = (actionType: string): string => {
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
  };

  const getActionLabel = (actionType: string): string => {
    switch (actionType) {
      case 'message':
        return 'Message';
      case 'workout':
        return 'Workout';
      case 'resource':
        return 'Resource';
      case 'task':
        return 'Task';
      default:
        return actionType;
    }
  };

  // Don't render if label is empty (for empty placeholder slots)
  if (!label) {
    return <div className="h-full flex flex-col" />;
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-t-lg px-3 py-2 mb-2">
        <h3 className="text-sm font-semibold text-gray-900">{label}</h3>
      </div>

      {/* Add Button */}
      <button
        onClick={onAddClick}
        className={`w-full border-2 border-dashed rounded-lg py-3 mb-2 transition-all ${
          isHovered && canDrop
            ? 'border-[#0ea5e9] bg-blue-50 text-[#0ea5e9]'
            : 'border-gray-300 text-gray-400 hover:border-gray-400 hover:text-gray-500'
        }`}
      >
        <span className="text-lg">+</span>
      </button>

      {/* Events */}
      <div className="flex-1 space-y-2">
        {events.map((event) => {
          const actionData = event.actionData as any;
          const title =
            actionData.title ||
            actionData.content?.substring(0, 30) ||
            actionData.workoutName ||
            actionData.name ||
            getActionLabel(event.actionType);

          const handleDragStart = (e: React.DragEvent) => {
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('eventId', event.id);
            e.stopPropagation();
          };

          return (
            <div
              key={event.id}
              draggable
              onDragStart={handleDragStart}
              onClick={() => onEventClick(event.id)}
              className="bg-white border border-gray-200 rounded-lg p-3 cursor-move hover:border-[#0ea5e9] hover:shadow-md transition-all group"
            >
              {/* Icon and Title */}
              <div className="flex items-start gap-2 mb-1">
                <span className="text-xl">{getActionIcon(event.actionType)}</span>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-gray-900 truncate">
                    {title}
                  </h4>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {getActionLabel(event.actionType)}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEventDelete(event.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity"
                  title="Delete"
                >
                  <svg
                    className="w-4 h-4"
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

              {/* Time */}
              {event.executionTime && (
                <div className="text-xs text-gray-500 mt-2">
                  {event.executionTime}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TimelineColumn;

