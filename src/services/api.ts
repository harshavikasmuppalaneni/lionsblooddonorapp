import { Platform } from 'react-native';

const BASE_URL =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:5001/api'
    : 'http://localhost:5001/api';

let authToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
};

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data as T;
}

// ==================== DONOR AUTH ====================

export const registerDonor = (payload: {
  fullName: string;
  username?: string;
  phone: string;
  email?: string;
  password: string;
  bloodGroup: string;
  age: number;
  country: string;
  state: string;
  district: string;
  city: string;
  lastDonationDate?: string;
  isAvailable?: boolean;
}) =>
  request<{ id: number; message: string }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const loginDonor = async (payload: {
  phone?: string;
  email?: string;
  username?: string;
  password: string;
}) => {
  const res = await request<{ token: string; donor: any }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setAuthToken(res.token);
  return res;
};

export const forgotPassword = (payload: {
  userType: 'donor' | 'admin';
  value: string;
}) =>
  request<{ message: string; devOtp?: string }>('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const resetPassword = (payload: {
  userType: 'donor' | 'admin';
  value: string;
  otp: string;
  newPassword: string;
}) =>
  request<{ message: string }>('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

// ==================== DONOR PROFILE ====================

export const fetchMyProfile = () => request<any>('/donors/me');

export const updateMyProfile = (payload: {
  fullName: string;
  phone: string;
  email?: string;
  bloodGroup: string;
  age: number;
  country: string;
  state: string;
  district: string;
  city: string;
  lastDonationDate?: string;
  isAvailable: boolean;
}) =>
  request<{ message: string }>('/donors/me', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

// ==================== FIND DONORS ====================

export const fetchDonors = (
  filters: Record<string, string | undefined> = {},
) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, val]) => {
    if (val) {
      params.append(key, val);
    }
  });
  const query = params.toString() ? `?${params.toString()}` : '';
  return request<any[]>(`/donors${query}`);
};

// ==================== ADMIN ====================

export const registerAdmin = (payload: {
  username: string;
  email?: string;
  phone?: string;
  password: string;
  inviteCode?: string;
}) =>
  request<{ id: number; message: string }>('/admin/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const loginAdmin = async (payload: {
  username: string;
  password: string;
}) => {
  const res = await request<{ token: string; admin: any }>('/admin/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setAuthToken(res.token);
  return res;
};

export const fetchAdminStats = () => request<any>('/admin/stats');

export const updateDonorStatus = (id: string | number, available: boolean) =>
  request<{ message: string }>(`/admin/donors/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ available }),
  });

export const updateDonor = (id: string | number, payload: any) =>
  request<{ message: string }>(`/admin/donors/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const deleteDonor = (id: string | number) =>
  request<{ message: string }>(`/admin/donors/${id}`, {
    method: 'DELETE',
  });