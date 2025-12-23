// Flow Builder Toolbox - Draggable action types sidebar

import React from 'react';
import { ActionType } from '../types/flows';

interface FlowBuilderToolboxProps {
  onActionDragStart: (actionType: ActionType) => void;
  onActionDragEnd: () => void;
}

interface ToolboxItem {
  type: ActionType;
  icon: string;
  label: string;
  color: string;
}

const TOOLBOX_ITEMS: ToolboxItem[] = [
  {
    type: 'message',
    icon: '💬',
    label: 'Message',
    color: 'bg-blue-50 border-blue-200 text-blue-700',
  },
  {
    type: 'workout',
    icon: '🏋️',
    label: 'Workout',
    color: 'bg-purple-50 border-purple-200 text-purple-700',
  },
  {
    type: 'resource',
    icon: '📄',
    label: 'Resource',
    color: 'bg-green-50 border-green-200 text-green-700',
  },
  {
    type: 'task',
    icon: '✅',
    label: 'Task',
    color: 'bg-orange-50 border-orange-200 text-orange-700',
  },
];

const FlowBuilderToolbox: React.FC<FlowBuilderToolboxProps> = ({
  onActionDragStart,
  onActionDragEnd,
}) => {
  const handleDragStart = (
    e: React.DragEvent,
    actionType: ActionType
  ) => {
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('actionType', actionType);
    onActionDragStart(actionType);
  };

  return (
    <div className="w-64 bg-white border-r border-gray-200 p-4 overflow-y-auto">
      <h3 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">
        Actions
      </h3>
      <div className="space-y-2">
        {TOOLBOX_ITEMS.map((item) => (
          <div
            key={item.type}
            draggable
            onDragStart={(e) => handleDragStart(e, item.type)}
            onDragEnd={onActionDragEnd}
            className={`${item.color} border-2 rounded-lg p-3 cursor-move hover:shadow-md transition-all active:opacity-70`}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Instructions */}
      <div className="mt-6 p-3 bg-gray-50 rounded-lg">
        <p className="text-xs text-gray-600">
          <strong>Tip:</strong> Drag an action type to the timeline to add it to
          your flow.
        </p>
      </div>
    </div>
  );
};

export default FlowBuilderToolbox;

