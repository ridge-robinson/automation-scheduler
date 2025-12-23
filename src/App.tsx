// Main App Component - Routes between Dashboard and Flow Builder

import { useState, useEffect } from 'react';
import FlowsDashboard from './components/FlowsDashboard';
import FlowBuilder from './components/FlowBuilder';
import FlowEnrollmentsModal from './components/FlowEnrollmentsModal';
import ClientsList from './components/ClientsList';
import { FlowCard, Flow, FlowEvent } from './types/flows';
import { saveFlow, getFlowById, getFlowCards } from './data/flowStore';
import { getActiveClientCount } from './data/assignmentStore';

function App() {
  const [currentView, setCurrentView] = useState<'dashboard' | 'builder' | 'clients'>('dashboard');
  const [editingFlowId, setEditingFlowId] = useState<string | null>(null);
  const [viewingEnrollmentsFlowId, setViewingEnrollmentsFlowId] = useState<string | null>(null);
  const [flows, setFlows] = useState<FlowCard[]>([]);

  // Load flows on mount and when assignments change
  const refreshFlows = () => {
    const flowCards = getFlowCards();
    // Update client counts
    const updatedCards = flowCards.map((card) => ({
      ...card,
      activeClientCount: getActiveClientCount(card.id),
    }));
    setFlows(updatedCards);
  };

  useEffect(() => {
    refreshFlows();
  }, [currentView]); // Reload when returning to dashboard

  const handleFlowClick = (flowId: string) => {
    setEditingFlowId(flowId);
    setCurrentView('builder');
  };

  const handleCreateFlow = () => {
    setEditingFlowId(null);
    setCurrentView('builder');
  };

  const handleSaveFlow = (flow: Flow, events: FlowEvent[]) => {
    // Save to localStorage via flowStore
    saveFlow(flow, events);
    
    // Update flows list and return to dashboard
    setFlows(getFlowCards());
    setCurrentView('dashboard');
    setEditingFlowId(null);
  };

  const handleCancel = () => {
    setCurrentView('dashboard');
    setEditingFlowId(null);
  };

  const getInitialFlow = (): Partial<Flow> => {
    if (editingFlowId) {
      const stored = getFlowById(editingFlowId);
      if (stored) {
        return stored.flow;
      }
    }
    return {
      name: '',
      type: undefined,
      triggerType: 'manual',
      settings: {},
    };
  };

  const getInitialEvents = (): FlowEvent[] => {
    if (editingFlowId) {
      const stored = getFlowById(editingFlowId);
      if (stored) {
        return stored.events;
      }
    }
    return [];
  };

  return (
    <div className="h-screen w-screen overflow-hidden">
      {currentView === 'clients' ? (
        <ClientsList onClose={() => setCurrentView('dashboard')} />
      ) : currentView === 'dashboard' ? (
        <FlowsDashboard
          flows={flows}
          onFlowClick={handleFlowClick}
          onCreateFlow={handleCreateFlow}
          onAssignClients={(flowId) => setViewingEnrollmentsFlowId(flowId)}
          onShowClients={() => setCurrentView('clients')}
        />
      ) : (
        <FlowBuilder
          flow={getInitialFlow()}
          events={getInitialEvents()}
          onSave={handleSaveFlow}
          onCancel={handleCancel}
        />
      )}

      {/* Flow Enrollments Modal (replaces simple assignment modal) */}
      {viewingEnrollmentsFlowId && (
        <FlowEnrollmentsModal
          flowId={viewingEnrollmentsFlowId}
          onClose={() => setViewingEnrollmentsFlowId(null)}
          onAssignmentsChanged={() => {
            refreshFlows();
          }}
        />
      )}
    </div>
  );
}

export default App;

