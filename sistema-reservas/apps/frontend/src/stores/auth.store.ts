import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authApi } from '../api/auth.api';
import type { LoginPayload, RegisterPayload, User, UserRole } from '../types/auth';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null);
  const token = ref<string | null>(localStorage.getItem('access_token'));
  const loading = ref(false);

  const isAuthenticated = computed(() => Boolean(token.value && user.value));
  const hasRole = (roles: UserRole[]) => (user.value ? roles.includes(user.value.role) : false);

  function setSession(accessToken: string, userData: User) {
    token.value = accessToken;
    user.value = userData;
    localStorage.setItem('access_token', accessToken);
  }

  async function login(payload: LoginPayload) {
    loading.value = true;
    try {
      const res = await authApi.login(payload);
      setSession(res.accessToken, res.user);
    } finally {
      loading.value = false;
    }
  }

  async function register(payload: RegisterPayload) {
    loading.value = true;
    try {
      const res = await authApi.register(payload);
      setSession(res.accessToken, res.user);
    } finally {
      loading.value = false;
    }
  }

  async function fetchMe() {
    if (!token.value) return;
    try {
      user.value = await authApi.me();
    } catch {
      logout();
    }
  }

  function logout() {
    token.value = null;
    user.value = null;
    localStorage.removeItem('access_token');
  }

  return { user, token, loading, isAuthenticated, hasRole, login, register, fetchMe, logout };
});