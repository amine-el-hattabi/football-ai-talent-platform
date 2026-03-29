const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  meta?: any;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

class ApiClient {
  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('accessToken');
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...((options.headers as Record<string, string>) || {}),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error?.message || 'Request failed');
    }

    return data;
  }

  // Auth
  async login(email: string, password: string) {
    const res = await this.request<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (res.data.accessToken) {
      localStorage.setItem('accessToken', res.data.accessToken);
      localStorage.setItem('refreshToken', res.data.refreshToken);
      localStorage.setItem('user', JSON.stringify(res.data.user));
    }
    return res.data;
  }

  async register(data: any) {
    const res = await this.request<any>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (res.data.accessToken) {
      localStorage.setItem('accessToken', res.data.accessToken);
      localStorage.setItem('refreshToken', res.data.refreshToken);
      localStorage.setItem('user', JSON.stringify(res.data.user));
    }
    return res.data;
  }

  async getMe() {
    return this.request<any>('/auth/me');
  }

  logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  }

  // Player
  async getPlayerProfile() {
    return this.request<any>('/players/me');
  }

  async updatePlayerProfile(data: any) {
    return this.request<any>('/players/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async getPlayerById(id: string) {
    return this.request<any>(`/players/${id}`);
  }

  async getPlayerAnalyses() {
    return this.request<any>('/players/me/analyses');
  }

  // Videos
  async uploadVideo(data: any) {
    return this.request<any>('/videos/upload', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getVideos() {
    return this.request<any>('/videos');
  }

  async getVideo(id: string) {
    return this.request<any>(`/videos/${id}`);
  }

  // Scout
  async discoverPlayers(params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request<any>(`/scouts/discover?${query}`);
  }

  async getShortlists() {
    return this.request<any>('/scouts/shortlists');
  }

  async createShortlist(name: string) {
    return this.request<any>('/scouts/shortlists', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
  }

  async addToShortlist(shortlistId: string, playerId: string, notes?: string) {
    return this.request<any>(`/scouts/shortlists/${shortlistId}/players`, {
      method: 'POST',
      body: JSON.stringify({ playerId, notes }),
    });
  }

  async removeFromShortlist(shortlistId: string, playerId: string) {
    return this.request<void>(`/scouts/shortlists/${shortlistId}/players/${playerId}`, {
      method: 'DELETE',
    });
  }

  async deleteShortlist(id: string) {
    return this.request<void>(`/scouts/shortlists/${id}`, {
      method: 'DELETE',
    });
  }

  async getSavedSearches() {
    return this.request<any>('/scouts/saved-searches');
  }

  async saveSearch(data: any) {
    return this.request<any>('/scouts/saved-searches', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Notifications
  async getNotifications(params: Record<string, string> = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request<any>(`/notifications?${query}`);
  }

  async markRead(id: string) {
    return this.request<any>(`/notifications/${id}/read`, { method: 'PATCH' });
  }

  async markAllRead() {
    return this.request<any>('/notifications/read-all', { method: 'PATCH' });
  }

  // Admin
  async getAdminStats() {
    return this.request<any>('/admin/stats');
  }

  async suspendUser(id: string) {
    return this.request<any>(`/admin/users/${id}/suspend`, { method: 'PATCH' });
  }

  async activateUser(id: string) {
    return this.request<any>(`/admin/users/${id}/activate`, { method: 'PATCH' });
  }
}

export const api = new ApiClient();

export function getStoredUser() {
  if (typeof window === 'undefined') return null;
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

export function isLoggedIn() {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem('accessToken');
}
