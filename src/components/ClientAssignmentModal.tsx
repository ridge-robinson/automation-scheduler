// Client Assignment Modal - Assign/unassign clients to flows

import React, { useState, useEffect } from 'react';
import { Client, loadClients } from '../data/clientStore';
import { getClientIdsForFlow, assignFlowToClients, unassignClientFromFlow } from '../data/assignmentStore';

interface ClientAssignmentModalProps {
  flowId: string;
  onClose: () => void;
  onAssignmentsChanged?: () => void;
}

const ClientAssignmentModal: React.FC<ClientAssignmentModalProps> = ({
  flowId,
  onClose,
  onAssignmentsChanged,
}) => {
  const [allClients, setAllClients] = useState<Client[]>([]);
  const [assignedClientIds, setAssignedClientIds] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const clients = loadClients();
    setAllClients(clients);
    const assignedIds = getClientIdsForFlow(flowId);
    setAssignedClientIds(assignedIds);
  }, [flowId]);

  const handleToggleClient = (clientId: string) => {
    if (assignedClientIds.includes(clientId)) {
      // Unassign
      unassignClientFromFlow(flowId, clientId);
      setAssignedClientIds((prev) => prev.filter((id) => id !== clientId));
    } else {
      // Assign
      assignFlowToClients(flowId, [clientId]);
      setAssignedClientIds((prev) => [...prev, clientId]);
    }
    onAssignmentsChanged?.();
  };

  const handleAssignAll = () => {
    const unassignedIds = allClients
      .filter((c) => !assignedClientIds.includes(c.id))
      .map((c) => c.id);
    if (unassignedIds.length > 0) {
      assignFlowToClients(flowId, unassignedIds);
      setAssignedClientIds((prev) => [...prev, ...unassignedIds]);
      onAssignmentsChanged?.();
    }
  };

  const handleUnassignAll = () => {
    assignedClientIds.forEach((clientId) => {
      unassignClientFromFlow(flowId, clientId);
    });
    setAssignedClientIds([]);
    onAssignmentsChanged?.();
  };

  const filteredClients = allClients.filter((client) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      client.firstName.toLowerCase().includes(searchLower) ||
      client.lastName.toLowerCase().includes(searchLower) ||
      client.email.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Assign Clients to Flow</h2>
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

        {/* Search Bar */}
        <div className="px-6 py-4 border-b border-gray-200">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search clients..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
          />
        </div>

        {/* Actions */}
        <div className="px-6 py-3 border-b border-gray-200 flex items-center justify-between">
          <span className="text-sm text-gray-600">
            {assignedClientIds.length} of {allClients.length} clients assigned
          </span>
          <div className="flex gap-2">
            <button
              onClick={handleAssignAll}
              className="px-3 py-1.5 text-sm text-[#0ea5e9] hover:bg-blue-50 rounded-lg transition-colors"
            >
              Assign All
            </button>
            <button
              onClick={handleUnassignAll}
              className="px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
            >
              Unassign All
            </button>
          </div>
        </div>

        {/* Client List */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredClients.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No clients found</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredClients.map((client) => {
                const isAssigned = assignedClientIds.includes(client.id);
                return (
                  <div
                    key={client.id}
                    onClick={() => handleToggleClient(client.id)}
                    className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      isAssigned
                        ? 'border-[#0ea5e9] bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    {/* Checkbox */}
                    <div
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                        isAssigned
                          ? 'border-[#0ea5e9] bg-[#0ea5e9]'
                          : 'border-gray-300'
                      }`}
                    >
                      {isAssigned && (
                        <svg
                          className="w-3 h-3 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={3}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      )}
                    </div>

                    {/* Client Info */}
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">
                        {client.firstName} {client.lastName}
                      </div>
                      <div className="text-sm text-gray-500">{client.email}</div>
                    </div>

                    {/* Status Badge */}
                    {isAssigned && (
                      <span className="px-2 py-1 text-xs bg-[#0ea5e9] text-white rounded-full">
                        Assigned
                      </span>
                    )}
                  </div>
                );
              })}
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

export default ClientAssignmentModal;

