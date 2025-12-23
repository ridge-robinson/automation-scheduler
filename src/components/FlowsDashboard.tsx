// Flows Dashboard - Main view showing all created flows

import React, { useState } from 'react';
import { FlowCard, FlowType } from '../types/flows';

interface FlowsDashboardProps {
  flows: FlowCard[];
  onFlowClick: (flowId: string) => void;
  onCreateFlow: () => void;
  onAssignClients?: (flowId: string) => void;
  onShowClients?: () => void;
}

type FilterType = 'all' | 'onboarding' | 'recurring' | 'event_based' | 'static';

const FlowsDashboard: React.FC<FlowsDashboardProps> = ({
  flows,
  onFlowClick,
  onCreateFlow,
  onAssignClients,
  onShowClients,
}) => {
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  const filteredFlows = flows.filter((flow) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'onboarding') return flow.type === 'dynamic';
    return flow.type === activeFilter;
  });

  const getFlowTypeIcon = (type: FlowType): string => {
    switch (type) {
      case 'dynamic':
        return '🚀'; // Rocket for onboarding/dynamic
      case 'static':
        return '📅'; // Calendar for static dates
      case 'recurring':
        return '🔄'; // Loop for recurring
      case 'event_triggered':
        return '⚡'; // Lightning for event-triggered
      default:
        return '📋';
    }
  };

  const getFlowTypeLabel = (type: FlowType): string => {
    switch (type) {
      case 'dynamic':
        return 'Onboarding';
      case 'static':
        return 'Static';
      case 'recurring':
        return 'Recurring';
      case 'event_triggered':
        return 'Event-Based';
      default:
        return type;
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-gray-900">
            Automation Flows
          </h1>
          <div className="flex items-center gap-3">
            {onShowClients && (
              <button
                onClick={onShowClients}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                View Clients
              </button>
            )}
            <button
              onClick={onCreateFlow}
              className="px-4 py-2 bg-[#0ea5e9] text-white rounded-lg font-medium hover:bg-[#0284c7] transition-colors"
            >
              + Create Flow
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex gap-2 mt-4">
          {(
            [
              { key: 'all', label: 'All' },
              { key: 'onboarding', label: 'Onboarding' },
              { key: 'recurring', label: 'Recurring' },
              { key: 'event_based', label: 'Event Based' },
              { key: 'static', label: 'Static' },
            ] as { key: FilterType; label: string }[]
          ).map((filter) => (
            <button
              key={filter.key}
              onClick={() => setActiveFilter(filter.key)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                activeFilter === filter.key
                  ? 'bg-[#0ea5e9] text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {/* Flow Grid */}
      <div className="flex-1 overflow-auto p-6">
        {filteredFlows.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <div className="text-6xl mb-4">📋</div>
            <p className="text-lg mb-2">No flows found</p>
            <p className="text-sm">
              {activeFilter === 'all'
                ? 'Create your first automation flow to get started'
                : `No ${activeFilter} flows found`}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredFlows.map((flow) => (
              <div
                key={flow.id}
                onClick={() => onFlowClick(flow.id)}
                className="bg-white rounded-xl border border-gray-200 p-4 cursor-pointer hover:shadow-lg hover:border-[#0ea5e9] transition-all"
              >
                {/* Icon */}
                <div className="text-4xl mb-3">{getFlowTypeIcon(flow.type)}</div>

                {/* Title */}
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {flow.name}
                </h3>

                {/* Metadata */}
                <div className="space-y-1 mb-3">
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">{flow.duration}</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    {flow.itemCount} {flow.itemCount === 1 ? 'item' : 'items'}
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAssignClients?.(flow.id);
                    }}
                    className="text-xs text-[#0ea5e9] hover:underline"
                    title="View and manage client assignments"
                  >
                    {flow.activeClientCount} client
                    {flow.activeClientCount !== 1 ? 's' : ''} assigned
                  </button>
                  <span className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded-full">
                    {getFlowTypeLabel(flow.type)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FlowsDashboard;

