// Client Store - Manages client data (mock data for demo)

export interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  profilePicture?: string;
}

const STORAGE_KEY = 'automation-clients';

// Default demo clients
const DEFAULT_CLIENTS: Client[] = [
  {
    id: 'client-1',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
  },
  {
    id: 'client-2',
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane.smith@example.com',
  },
  {
    id: 'client-3',
    firstName: 'Mike',
    lastName: 'Johnson',
    email: 'mike.johnson@example.com',
  },
  {
    id: 'client-4',
    firstName: 'Sarah',
    lastName: 'Williams',
    email: 'sarah.williams@example.com',
  },
  {
    id: 'client-5',
    firstName: 'David',
    lastName: 'Brown',
    email: 'david.brown@example.com',
  },
];

// In-memory cache
let clientsCache: Client[] | null = null;

/**
 * Load clients from localStorage
 */
export function loadClients(): Client[] {
  if (clientsCache) {
    return clientsCache;
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      clientsCache = JSON.parse(stored);
      return clientsCache!;
    }
  } catch (error) {
    console.error('Error loading clients from localStorage:', error);
  }

  // Return default clients
  clientsCache = DEFAULT_CLIENTS;
  saveClients(clientsCache);
  return clientsCache;
}

/**
 * Save clients to localStorage
 */
export function saveClients(clients: Client[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clients));
    clientsCache = clients;
  } catch (error) {
    console.error('Error saving clients to localStorage:', error);
  }
}

/**
 * Get client by ID
 */
export function getClientById(clientId: string): Client | undefined {
  const clients = loadClients();
  return clients.find((c) => c.id === clientId);
}

/**
 * Get clients by IDs
 */
export function getClientsByIds(clientIds: string[]): Client[] {
  const clients = loadClients();
  return clients.filter((c) => clientIds.includes(c.id));
}

