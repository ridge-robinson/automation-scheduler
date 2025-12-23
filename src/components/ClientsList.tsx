// Clients List - View all clients and their automations

import React, { useState, useEffect } from 'react';
import { Client, loadClients } from '../data/clientStore';
import { getAssignmentsForClient } from '../data/assignmentStore';
import ClientAutomationsModal from './ClientAutomationsModal';

interface ClientsListProps {
  onClose?: () => void;
}

const ClientsList: React.FC<ClientsListProps> = ({ onClose }) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const allClients = loadClients();
    setClients(allClients);
  }, []);

  const filteredClients = clients.filter((client) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      client.firstName.toLowerCase().includes(searchLower) ||
      client.lastName.toLowerCase().includes(searchLower) ||
      client.email.toLowerCase().includes(searchLower)
    );
  });

  const getActiveFlowCount = (clientId: string): number => {
    const assignments = getAssignmentsForClient(clientId, false);
    return assignments.filter((a) => a.status === 'active').length;
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-gray-900">Clients</h1>
          {onClose && (
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Close
            </button>
          )}
        </div>

        {/* Search */}
        <div className="mt-4">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search clients..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0ea5e9]"
          />
        </div>
      </div>

      {/* Client List */}
      <div className="flex-1 overflow-auto p-6">
        {filteredClients.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <div className="text-6xl mb-4">👥</div>
            <p className="text-lg mb-2">No clients found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredClients.map((client) => {
              const activeFlowCount = getActiveFlowCount(client.id);

              return (
                <div
                  key={client.id}
                  className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-lg hover:border-[#0ea5e9] transition-all cursor-pointer"
                  onClick={() => setSelectedClientId(client.id)}
                >
                  {/* Client Info */}
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-12 h-12 bg-[#0ea5e9] rounded-full flex items-center justify-center text-white font-semibold text-lg">
                      {client.firstName.charAt(0)}{client.lastName.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {client.firstName} {client.lastName}
                      </h3>
                      <p className="text-sm text-gray-500">{client.email}</p>
                    </div>
                  </div>

                  {/* Automation Stats */}
                  <div className="pt-3 border-t border-gray-100">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Active Automations:</span>
                      <span className="text-sm font-semibold text-[#0ea5e9]">
                        {activeFlowCount}
                      </span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedClientId(client.id);
                      }}
                      className="w-full mt-2 px-3 py-2 text-sm text-[#0ea5e9] border border-[#0ea5e9] rounded-lg hover:bg-blue-50 transition-colors"
                    >
                      Manage Automations
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Client Automations Modal */}
      {selectedClientId && (
        <ClientAutomationsModal
          clientId={selectedClientId}
          onClose={() => setSelectedClientId(null)}
        />
      )}
    </div>
  );
};

export default ClientsList;

