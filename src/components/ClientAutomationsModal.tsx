// Client Automations Modal - View and manage flows assigned to a client

import React, { useState, useEffect } from 'react';
import { Client, loadClients } from '../data/clientStore';
import { getAssignmentsForClient, updateAssignmentStatus, assignFlowToClients, getActiveClientCount } from '../data/assignmentStore';
import { getFlowCards } from '../data/flowStore';
import { FlowCard } from '../types/flows';

interface ClientAutomationsModalProps {
  clientId: string;
  onClose: () => void;
  onAssignmentsChanged?: () => void;
}

const ClientAutomationsModal: React.FC<ClientAutomationsModalProps> = ({
  clientId,
  onClose,
  onAssignmentsChanged,
}) => {
  const [client, setClient] = useState<Client | null>(null);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [allFlows, setAllFlows] = useState<FlowCard[]>([]);
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'paused' | 'cancelled'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const clients = loadClients();
    const foundClient = clients.find((c: Client) => c.id === clientId);
    setClient(foundClient || null);

    const flows = getFlowCards().map((card: FlowCard) => ({
      ...card,
      activeClientCount: getActiveClientCount(card.id),
    }));
    setAllFlows(flows);
    
    refreshAssignments();
  }, [clientId]);

  const refreshAssignments = () => {
    const allAssignments = getAssignmentsForClient(clientId, true);
    setAssignments(allAssignments);
    onAssignmentsChanged?.();
  };

  const getFlowById = (flowId: string): FlowCard | undefined => {
    return allFlows.find((f) => f.id === flowId);
  };

  const handleToggleStatus = (flowId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'paused' : 'active';
    updateAssignmentStatus(flowId, clientId, newStatus);
    refreshAssignments();
  };

  const handleCancelAssignment = (flowId: string) => {
    updateAssignmentStatus(flowId, clientId, 'cancelled');
    refreshAssignments();
  };

  const getFilteredAssignments = () => {
    let filtered = assignments;

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter((a) => a.status === filterStatus);
    }

    // Filter by search term
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter((a) => {
        const flow = getFlowById(a.flowId);
        if (!flow) return false;
        return flow.name.toLowerCase().includes(searchLower);
      });
    }

    return filtered;
  };

  const filteredAssignments = getFilteredAssignments();
  const unassignedFlows = allFlows.filter(
    (flow) => !assignments.find((a) => a.flowId === flow.id && a.status !== 'cancelled')
  );

  const getStatusBadge = (status: string) => {
    const styles = {
      active: 'bg-green-100 text-green-700',
      paused: 'bg-yellow-100 text-yellow-700',
      cancelled: 'bg-gray-100 text-gray-700',
    };
    return (
      <span className={`px-2 py-1 text-xs rounded-full font-medium ${styles[status as keyof typeof styles] || styles.cancelled}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getFlowTypeIcon = (type: string): string => {
    switch (type) {
      case 'dynamic':
        return '🚀';
      case 'static':
        return '📅';
      case 'recurring':
        return '🔄';
      case 'event_triggered':
        return '⚡';
      default:
        return '📋';
    }
  };

  if (!client) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-8">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Client Automations</h2>
            <p className="text-sm text-gray-500 mt-1">
              {client.firstName} {client.lastName} • {client.email}
            </p>
          </div>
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

        {/* Filters */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center gap-4">
            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">Status:</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
              >
                <option value="all">All</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            {/* Search */}
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search flows..."
              className="px-4 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
            />
          </div>

          {/* Stats */}
          <div className="flex items-center gap-6 text-sm mt-4">
            <span className="text-gray-600">
              Total: <span className="font-medium">{filteredAssignments.length}</span>
            </span>
            <span className="text-green-600">
              Active: <span className="font-medium">{assignments.filter((a) => a.status === 'active').length}</span>
            </span>
            <span className="text-yellow-600">
              Paused: <span className="font-medium">{assignments.filter((a) => a.status === 'paused').length}</span>
            </span>
            <span className="text-gray-600">
              Available: <span className="font-medium">{unassignedFlows.length}</span>
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Active Assignments */}
          {filteredAssignments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No automations found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredAssignments.map((assignment) => {
                const flow = getFlowById(assignment.flowId);
                if (!flow) return null;

                return (
                  <div
                    key={assignment.id}
                    className="bg-white border border-gray-200 rounded-lg p-4 hover:border-[#0ea5e9] transition-all"
                  >
                    <div className="flex items-center gap-4">
                      {/* Icon */}
                      <div className="text-3xl">{getFlowTypeIcon(flow.type)}</div>

                      {/* Flow Info */}
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900">{flow.name}</div>
                        <div className="text-sm text-gray-500 mt-1">
                          {flow.type.charAt(0).toUpperCase() + flow.type.slice(1).replace('_', '-')} • {flow.duration}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          Assigned: {new Date(assignment.assignedAt).toLocaleDateString()}
                        </div>
                      </div>

                      {/* Status */}
                      {getStatusBadge(assignment.status)}

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        {assignment.status === 'active' ? (
                          <button
                            onClick={() => handleToggleStatus(assignment.flowId, assignment.status)}
                            className="px-3 py-1.5 text-sm text-yellow-700 bg-yellow-50 border border-yellow-200 rounded-lg hover:bg-yellow-100 transition-colors"
                          >
                            Pause
                          </button>
                        ) : assignment.status === 'paused' ? (
                          <button
                            onClick={() => handleToggleStatus(assignment.flowId, assignment.status)}
                            className="px-3 py-1.5 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors"
                          >
                            Activate
                          </button>
                        ) : null}
                        {assignment.status !== 'cancelled' && (
                          <button
                            onClick={() => handleCancelAssignment(assignment.flowId)}
                            className="px-3 py-1.5 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Available Flows Section */}
          {unassignedFlows.length > 0 && filterStatus === 'all' && (
            <div className="mt-8 pt-6 border-t border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-4">Available Automations</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {unassignedFlows.slice(0, 6).map((flow) => (
                  <div
                    key={flow.id}
                    className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg hover:border-[#0ea5e9] transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{getFlowTypeIcon(flow.type)}</span>
                      <div>
                        <div className="font-medium text-gray-900">{flow.name}</div>
                        <div className="text-xs text-gray-500">{flow.duration}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        assignFlowToClients(flow.id, [clientId]);
                        refreshAssignments();
                      }}
                      className="px-3 py-1.5 text-sm bg-[#0ea5e9] text-white rounded-lg hover:bg-[#0284c7] transition-colors"
                    >
                      Assign
                    </button>
                  </div>
                ))}
                {unassignedFlows.length > 6 && (
                  <div className="col-span-2 text-center text-sm text-gray-500 py-2">
                    + {unassignedFlows.length - 6} more automations available
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#0ea5e9] text-white rounded-lg font-medium hover:bg-[#0284c7] transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClientAutomationsModal;

