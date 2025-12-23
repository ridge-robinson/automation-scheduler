// Flow Builder Canvas - Timeline/calendar view for building flows

import React, { useRef, useState } from 'react';
import { Flow, FlowEvent, FlowType, ActionType } from '../types/flows';
import TimelineColumn from './TimelineColumn';

interface FlowBuilderCanvasProps {
  flow: Partial<Flow>;
  events: FlowEvent[];
  draggedActionType: ActionType | null;
  onAddEvent: (
    actionType: ActionType,
    timelineSlot: {
      relativeDay?: number;
      absoluteDate?: Date;
      weekNumber?: number;
      dayOfWeek?: number;
    }
  ) => void;
  onEventClick: (eventId: string) => void;
  onDeleteEvent: (eventId: string) => void;
  onEventMove?: (
    eventId: string,
    timelineSlot: {
      relativeDay?: number;
      absoluteDate?: Date;
      weekNumber?: number;
      dayOfWeek?: number;
    }
  ) => void;
}

const FlowBuilderCanvas: React.FC<FlowBuilderCanvasProps> = ({
  flow,
  events,
  draggedActionType,
  onAddEvent,
  onEventClick,
  onDeleteEvent,
  onEventMove,
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [hoveredSlot, setHoveredSlot] = useState<string | null>(null);

  // Generate timeline columns based on flow type
  // All weeks are Monday (0) through Sunday (6)
  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const generateTimelineColumns = () => {
    if (!flow.type) return [];

    switch (flow.type) {
      case 'dynamic':
        // Show Day 1-30 for dynamic flows (no day of week since Day 1 is relative to assignment)
        return Array.from({ length: 30 }, (_, i) => {
          const dayNumber = i + 1;
          return {
            id: `day-${dayNumber}`,
            label: `Day ${dayNumber}`,
            relativeDay: dayNumber,
            date: null,
            weekNumber: undefined,
            dayOfWeek: undefined,
          };
        });

      case 'static':
        // Use start date and duration from settings, or default to current month
        const startDateStr = flow.settings?.startDate;
        const durationDays = flow.settings?.durationDays || 30;
        
        let startDate: Date;
        if (startDateStr) {
          startDate = new Date(startDateStr);
          startDate.setHours(0, 0, 0, 0);
        } else {
          const today = new Date();
          startDate = new Date(today.getFullYear(), today.getMonth(), 1);
        }
        
        // Get the first day of the week that contains the start date (Monday)
        const startDayOfWeek = startDate.getDay();
        const mondayOffset = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;
        
        const columns: any[] = [];
        
        // Add empty slots for days before the start date (to align with Monday)
        for (let i = 0; i < mondayOffset; i++) {
          columns.push({
            id: `empty-${i}`,
            label: '',
            relativeDay: undefined,
            date: null,
            weekNumber: undefined,
            dayOfWeek: undefined,
            isEmpty: true,
          });
        }
        
        // Add actual calendar days based on start date and duration
        for (let i = 0; i < durationDays; i++) {
          const date = new Date(startDate);
          date.setDate(date.getDate() + i);
          const dayOfWeek = date.getDay();
          const mondayDayOfWeek = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
          
          columns.push({
            id: `date-${date.toISOString().split('T')[0]}`,
            label: date.toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              weekday: 'short',
            }),
            relativeDay: undefined,
            date,
            weekNumber: undefined,
            dayOfWeek: mondayDayOfWeek,
            isEmpty: false,
          });
        }
        
        return columns;

      case 'recurring':
        // Show weeks based on flow length (Monday = 0, Sunday = 6)
        const lengthWeeks = flow.settings?.lengthWeeks || 1;
        const recurringColumns: any[] = [];
        for (let week = 1; week <= lengthWeeks; week++) {
          for (let day = 0; day < 7; day++) {
            recurringColumns.push({
              id: `week-${week}-day-${day}`,
              label: `Week ${week} / ${weekDays[day]}`,
              relativeDay: undefined,
              date: null,
              weekNumber: week,
              dayOfWeek: day,
            });
          }
        }
        return recurringColumns;

      default:
        return [];
    }
  };

  const columns = generateTimelineColumns();

  const handleDrop = (
    e: React.DragEvent,
    slot: {
      relativeDay?: number;
      absoluteDate?: Date;
      weekNumber?: number;
      dayOfWeek?: number;
    }
  ) => {
    e.preventDefault();
    const actionType = e.dataTransfer.getData('actionType') as ActionType;
    const eventId = e.dataTransfer.getData('eventId');
    
    // If dragging an existing event, move it
    if (eventId && onEventMove) {
      onEventMove(eventId, slot);
    }
    // Otherwise, if dragging a new action type, add new event
    else if (actionType && draggedActionType) {
      onAddEvent(actionType, slot);
    }
    setHoveredSlot(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    // Check if dragging an event or a new action
    const eventId = e.dataTransfer.types.includes('text/plain') ? 
      (e.dataTransfer.getData('eventId') || '') : '';
    e.dataTransfer.dropEffect = eventId ? 'move' : 'copy';
  };

  // Group events by timeline slot
  const getEventsForSlot = (slotId: string) => {
    return events.filter((event) => {
      if (flow.type === 'dynamic') {
        return event.relativeDay?.toString() === slotId.replace('day-', '');
      } else if (flow.type === 'static') {
        const slotDate = columns.find((c) => c.id === slotId)?.date;
        if (!slotDate || !event.absoluteDate) return false;
        return (
          slotDate.toISOString().split('T')[0] ===
          event.absoluteDate.toISOString().split('T')[0]
        );
      } else if (flow.type === 'recurring') {
        const match = slotId.match(/week-(\d+)-day-(\d+)/);
        if (match) {
          const [, week, day] = match;
          return (
            event.weekNumber?.toString() === week &&
            event.dayOfWeek?.toString() === day
          );
        }
      }
      return false;
    });
  };

  const getActionIcon = (actionType: ActionType): string => {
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

  // Group columns into weeks (7 columns per row)
  const groupIntoWeeks = (cols: typeof columns) => {
    const weeks: typeof columns[] = [];
    for (let i = 0; i < cols.length; i += 7) {
      weeks.push(cols.slice(i, i + 7));
    }
    return weeks;
  };

  const weeks = groupIntoWeeks(columns);

  return (
    <div
      ref={canvasRef}
      className="flex-1 overflow-y-auto bg-gray-50 p-6"
    >
      {/* Loop Point Indicator for Recurring Flows */}
      {flow.type === 'recurring' && (
        <div className="mb-4 flex items-center gap-2 text-sm text-gray-600">
          <div className="flex-1 h-px bg-dashed border-t-2 border-dashed border-gray-300"></div>
          <div className="px-3 py-1 bg-blue-50 border border-blue-200 rounded-lg">
            <span className="font-medium text-blue-700">
              Loop Point: Flow will regenerate automatically
            </span>
          </div>
          <div className="flex-1 h-px bg-dashed border-t-2 border-dashed border-gray-300"></div>
        </div>
      )}

      {/* Timeline Grid - Weeks stacked vertically */}
      <div className="flex flex-col gap-6">
        {weeks.map((weekColumns, weekIndex) => (
          <div key={weekIndex} className="flex gap-3 w-full">
            {weekColumns.map((column: any) => {
              // Skip rendering empty placeholder columns
              if (column.isEmpty && !column.date) {
                return (
                  <div key={column.id || `empty-${weekIndex}-${column.dayOfWeek}`} className="flex-1" />
                );
              }

              const slotEvents = getEventsForSlot(column.id);
              const isHovered = hoveredSlot === column.id;

              const columnSlot = {
                relativeDay: column.relativeDay,
                absoluteDate: column.date,
                weekNumber: column.weekNumber,
                dayOfWeek: column.dayOfWeek,
              };

              return (
                <div
                  key={column.id}
                  className="flex-1 min-w-0"
                  onDrop={(e) => handleDrop(e, columnSlot)}
                  onDragOver={handleDragOver}
                  onDragEnter={() => setHoveredSlot(column.id)}
                  onDragLeave={() => setHoveredSlot(null)}
                >
                  <TimelineColumn
                    label={column.label}
                    events={slotEvents}
                    isHovered={isHovered && (!!draggedActionType || true)}
                    canDrop={!!draggedActionType || true}
                    onAddClick={() => {
                      if (draggedActionType && !column.isEmpty) {
                        onAddEvent(draggedActionType, columnSlot);
                      }
                    }}
                    onEventClick={onEventClick}
                    onEventDelete={onDeleteEvent}
                    onEventMove={onEventMove}
                    timelineSlot={columnSlot}
                  />
                </div>
              );
            })}
            {/* Fill remaining slots to maintain 7 columns per row */}
            {weekColumns.length < 7 &&
              Array.from({ length: 7 - weekColumns.length }).map((_, i) => (
                <div key={`empty-fill-${weekIndex}-${i}`} className="flex-1" />
              ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default FlowBuilderCanvas;

