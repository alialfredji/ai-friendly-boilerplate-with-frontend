const API_BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error((error as { error: string }).error || `HTTP ${response.status}`);
  }

  return response.json() as Promise<T>;
}

// Types
export interface Item {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

export interface ItemsResponse {
  items: Item[];
  total: number;
}

export interface HealthResponse {
  status: string;
  timestamp: string;
}

// API functions
export const api = {
  health: () => request<HealthResponse>('/health'),

  getItems: () => request<ItemsResponse>('/items'),

  getItem: (id: string) => request<Item>(`/items/${id}`),

  createItem: (title: string) =>
    request<Item>('/items', {
      method: 'POST',
      body: JSON.stringify({ title }),
    }),

  toggleItem: (id: string) =>
    request<Item>(`/items/${id}/toggle`, {
      method: 'PATCH',
    }),

  deleteItem: (id: string) =>
    request<Item>(`/items/${id}`, {
      method: 'DELETE',
    }),
};
