// Flow Enrollments Modal - View and manage clients assigned to a flow

import React, { useState, useEffect } from 'react';
import { Flow } from '../types/flows';
import { Client, loadClients } from '../data/clientStore';
import { getAssignmentsForFlow, updateAssignmentStatus, assignFlowToClients, updateMultipleAssignmentStatus } from '../data/assignmentStore';
import { getFlowById } from '../data/flowStore';

interface FlowEnrollmentsModalProps {
  flowId: string;
  onClose: () => void;
  onAssignmentsChanged?: () => void;
}

const FlowEnrollmentsModal: React.FC<FlowEnrollmentsModalProps> = ({
  flowId,
  onClose,
  onAssignmentsChanged,
}) => {
  const [allClients, setAllClients] = useState<Client[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [flow, setFlow] = useState<Flow | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'paused' | 'cancelled'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAssignments, setSelectedAssignments] = useState<string[]>([]);

  useEffect(() => {
    const clients = loadClients();
    setAllClients(clients);
    const storedFlow = getFlowById(flowId);
    if (storedFlow) {
      setFlow(storedFlow.flow);
    }
    refreshAssignments();
  }, [flowId]);

  const refreshAssignments = () => {
    const allAssignments = getAssignmentsForFlow(flowId, true);
    setAssignments(allAssignments);
    onAssignmentsChanged?.();
  };

  const getClientById = (clientId: string): Client | undefined => {
    return allClients.find((c) => c.id === clientId);
  };

  const handleToggleStatus = (clientId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'paused' : 'active';
    updateAssignmentStatus(flowId, clientId, newStatus);
    refreshAssignments();
  };

  const handleCancelAssignment = (clientId: string) => {
    updateAssignmentStatus(flowId, clientId, 'cancelled');
    refreshAssignments();
  };

  const handleBulkAction = (action: 'pause' | 'activate' | 'cancel') => {
    if (selectedAssignments.length === 0) return;

    const statusMap = {
      pause: 'paused' as const,
      activate: 'active' as const,
      cancel: 'cancelled' as const,
    };

    updateMultipleAssignmentStatus(selectedAssignments, statusMap[action]);
    setSelectedAssignments([]);
    refreshAssignments();
  };

  const handleToggleSelect = (assignmentId: string) => {
    setSelectedAssignments((prev) =>
      prev.includes(assignmentId)
        ? prev.filter((id) => id !== assignmentId)
        : [...prev, assignmentId]
    );
  };

  const handleSelectAll = () => {
    const filtered = getFilteredAssignments();
    const allIds = filtered.map((a) => a.id);
    setSelectedAssignments(allIds.length === selectedAssignments.length ? [] : allIds);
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
        const client = getClientById(a.clientId);
        if (!client) return false;
        return (
          client.firstName.toLowerCase().includes(searchLower) ||
          client.lastName.toLowerCase().includes(searchLower) ||
          client.email.toLowerCase().includes(searchLower)
        );
      });
    }

    return filtered;
  };

  const filteredAssignments = getFilteredAssignments();
  const unassignedClients = allClients.filter(
    (client) => !assignments.find((a) => a.clientId === client.id && a.status !== 'cancelled')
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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Flow Enrollments</h2>
            <p className="text-sm text-gray-500 mt-1">{flow?.name || 'Loading...'}</p>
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

        {/* Filters and Actions */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between mb-4">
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
                placeholder="Search clients..."
                className="px-4 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
              />
            </div>

            {/* Bulk Actions */}
            {selectedAssignments.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">
                  {selectedAssignments.length} selected
                </span>
                <button
                  onClick={() => handleBulkAction('activate')}
                  className="px-3 py-1.5 text-sm bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100"
                >
                  Activate
                </button>
                <button
                  onClick={() => handleBulkAction('pause')}
                  className="px-3 py-1.5 text-sm bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-lg hover:bg-yellow-100"
                >
                  Pause
                </button>
                <button
                  onClick={() => handleBulkAction('cancel')}
                  className="px-3 py-1.5 text-sm bg-red-50 text-red-700 border border-red-200 rounded-lg hover:bg-red-100"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="flex items-center gap-6 text-sm">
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
              Unassigned: <span className="font-medium">{unassignedClients.length}</span>
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredAssignments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No clients found</p>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Select All */}
              <div className="flex items-center gap-3 pb-2 border-b border-gray-200">
                <input
                  type="checkbox"
                  checked={selectedAssignments.length === filteredAssignments.length && filteredAssignments.length > 0}
                  onChange={handleSelectAll}
                  className="w-4 h-4 text-[#0ea5e9] border-gray-300 rounded focus:ring-[#0ea5e9]"
                />
                <span className="text-sm font-medium text-gray-700">Select All</span>
              </div>

              {filteredAssignments.map((assignment) => {
                const client = getClientById(assignment.clientId);
                if (!client) return null;

                return (
                  <div
                    key={assignment.id}
                    className="bg-white border border-gray-200 rounded-lg p-4 hover:border-[#0ea5e9] transition-all"
                  >
                    <div className="flex items-center gap-4">
                      {/* Checkbox */}
                      <input
                        type="checkbox"
                        checked={selectedAssignments.includes(assignment.id)}
                        onChange={() => handleToggleSelect(assignment.id)}
                        className="w-4 h-4 text-[#0ea5e9] border-gray-300 rounded focus:ring-[#0ea5e9]"
                      />

                      {/* Client Info */}
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">
                          {client.firstName} {client.lastName}
                        </div>
                        <div className="text-sm text-gray-500">{client.email}</div>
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
                            onClick={() => handleToggleStatus(assignment.clientId, assignment.status)}
                            className="px-3 py-1.5 text-sm text-yellow-700 bg-yellow-50 border border-yellow-200 rounded-lg hover:bg-yellow-100 transition-colors"
                          >
                            Pause
                          </button>
                        ) : assignment.status === 'paused' ? (
                          <button
                            onClick={() => handleToggleStatus(assignment.clientId, assignment.status)}
                            className="px-3 py-1.5 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors"
                          >
                            Activate
                          </button>
                        ) : null}
                        {assignment.status !== 'cancelled' && (
                          <button
                            onClick={() => handleCancelAssignment(assignment.clientId)}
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

          {/* Unassigned Clients Section */}
          {unassignedClients.length > 0 && filterStatus === 'all' && (
            <div className="mt-8 pt-6 border-t border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Unassigned Clients</h3>
                <button
                  onClick={() => {
                    const clientIds = unassignedClients.map((c) => c.id);
                    assignFlowToClients(flowId, clientIds);
                    refreshAssignments();
                  }}
                  className="px-3 py-1.5 text-sm bg-[#0ea5e9] text-white rounded-lg hover:bg-[#0284c7] transition-colors"
                >
                  Assign All
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {unassignedClients.slice(0, 10).map((client) => (
                  <div
                    key={client.id}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {client.firstName} {client.lastName}
                      </div>
                      <div className="text-xs text-gray-500">{client.email}</div>
                    </div>
                    <button
                      onClick={() => {
                        assignFlowToClients(flowId, [client.id]);
                        refreshAssignments();
                      }}
                      className="px-2 py-1 text-xs text-[#0ea5e9] hover:bg-blue-50 rounded"
                    >
                      Assign
                    </button>
                  </div>
                ))}
                {unassignedClients.length > 10 && (
                  <div className="col-span-2 text-center text-sm text-gray-500 py-2">
                    + {unassignedClients.length - 10} more clients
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

export default FlowEnrollmentsModal;

