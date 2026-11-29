import { api, setAuthToken } from '@/services/api';
import { writeStorage } from '@/services/storage';

export type AuthUser = {
  id: string | number;
  username: string;
  role: string;
  displayName: string;
  email?: string;
  phone?: string;
  addresses?: CustomerAddress[];
  defaultAddressId?: string;
  favoriteMenuIds?: string[];
  createdAt?: string;
};

export type AuthResult = { token: string; user: AuthUser };

export type CustomerAddress = { id: string; label: string; recipient: string; phone: string; address: string };

async function postAuth(path: 'login' | 'register', payload: Record<string, string>): Promise<AuthResult> {
  const body = await api.post<AuthResult>(`/api/auth/${path}`, payload);
  if (!body.token || !body.user) throw new Error('Server returned an incomplete sign-in response.');
  setAuthToken(body.token);
  await writeStorage('kuro-neko-token', body.token);
  await writeStorage('kuro-neko-user', JSON.stringify(body.user));
  return body as AuthResult;
}

export function signIn(username: string, password: string) {
  return postAuth('login', { username, password });
}

export function register(displayName: string, username: string, password: string) {
  return postAuth('register', { displayName, username, password });
}
