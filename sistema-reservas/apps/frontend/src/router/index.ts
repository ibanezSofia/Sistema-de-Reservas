import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth.store';
import type { UserRole } from '../types/auth';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'login', component: () => import('../pages/LoginPage.vue') },
    { path: '/register', name: 'register', component: () => import('../pages/RegisterPage.vue') },
    {
      path: '/booking',
      name: 'booking',
      component: () => import('../pages/BookingPage.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/my-appointments',
      name: 'my-appointments',
      component: () => import('../pages/MyAppointmentsPage.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/admin',
      name: 'admin',
      component: () => import('../pages/AdminDashboardPage.vue'),
      meta: { requiresAuth: true, roles: ['ADMIN', 'STAFF'] as UserRole[] },
    },
    {
      path: '/admin/clients',
      name: 'admin-clients',
      component: () => import('../pages/ClientsPage.vue'),
      meta: { requiresAuth: true, roles: ['ADMIN', 'STAFF'] as UserRole[] },
    },
    {
      path: '/admin/services',
      name: 'admin-services',
      component: () => import('../pages/StaffServicesPage.vue'),
      meta: { requiresAuth: true, roles: ['ADMIN', 'STAFF'] as UserRole[] },
    },
    { path: '/', redirect: '/booking' },
  ],
});

router.beforeEach(async (to) => {
  const auth = useAuthStore();

  if (auth.token && !auth.user) {
    await auth.fetchMe();
  }

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login' };
  }

  const allowedRoles = to.meta.roles as UserRole[] | undefined;
  if (allowedRoles && !auth.hasRole(allowedRoles)) {
    return { name: 'booking' };
  }

  return true;
});

export default router;