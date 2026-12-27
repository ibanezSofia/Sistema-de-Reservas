<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { http } from '../api/http';
import type { Employee, Service } from '../types/entities';

const services = ref<Service[]>([]);
const employees = ref<Employee[]>([]);
const loading = ref(false);
const message = ref<string | null>(null);
const error = ref<string | null>(null);

// Formulario nuevo servicio
const serviceName = ref('');
const durationMin = ref(30);
const bufferMin = ref(10);
const pricePesos = ref(15000);

// Formulario nuevo empleado
const displayName = ref('');
const specialty = ref('');

async function loadCatalog() {
  loading.value = true;
  error.value = null;
  try {
    const [srvRes, empRes] = await Promise.all([
      http.get<Service[]>('/services'),
      http.get<Employee[]>('/employees'),
    ]);
    services.value = srvRes.data;
    employees.value = empRes.data;
  } catch {
    error.value = 'No se pudo cargar el catálogo de servicios y profesionales.';
  } finally {
    loading.value = false;
  }
}

async function createService() {
  if (!serviceName.value.trim()) return;
  message.value = null;
  error.value = null;
  try {
    await http.post<Service>('/services', {
      name: serviceName.value.trim(),
      durationMin: Number(durationMin.value),
      bufferMin: Number(bufferMin.value),
      priceCents: Math.round(Number(pricePesos.value) * 100),
      isActive: true,
    });
    serviceName.value = '';
    message.value = 'Servicio creado.';
    await loadCatalog();
  } catch {
    error.value = 'Error al crear el servicio.';
  }
}

async function toggleServiceActive(service: Service) {
  await http.patch(`/services/${service.id}`, { isActive: !service.isActive });
  await loadCatalog();
}

async function createEmployee() {
  if (!displayName.value.trim()) return;
  message.value = null;
  error.value = null;
  try {
    await http.post<Employee>('/employees', {
      displayName: displayName.value.trim(),
      specialty: specialty.value.trim() || undefined,
      isActive: true,
    });
    displayName.value = '';
    specialty.value = '';
    message.value = 'Profesional agregado.';
    await loadCatalog();
  } catch {
    error.value = 'Error al crear el profesional.';
  }
}

async function toggleEmployeeService(employee: Employee, serviceId: string) {
  const nextIds = employee.serviceIds.includes(serviceId)
    ? employee.serviceIds.filter((id) => id !== serviceId)
    : [...employee.serviceIds, serviceId];

  await http.put(`/employees/${employee.id}/services`, { serviceIds: nextIds });
  await loadCatalog();
}

onMounted(loadCatalog);
</script>

<template>
  <div class="mx-auto max-w-6xl space-y-8 p-6">
    <h1 class="text-2xl font-semibold">Servicios y profesionales</h1>

    <p v-if="loading" class="text-sm text-slate-500">Cargando catálogo...</p>
    <p v-if="message" class="text-sm text-emerald-700">{{ message }}</p>
    <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

    <div class="grid gap-6 lg:grid-cols-2">
      <!-- Servicios -->
      <section class="space-y-4 rounded-xl border bg-white p-5 shadow-sm">
        <h2 class="text-lg font-semibold">Servicios</h2>

        <form class="grid gap-3 sm:grid-cols-2" @submit.prevent="createService">
          <input
            v-model="serviceName"
            type="text"
            placeholder="Nombre (ej. Corte, Consulta)"
            class="rounded border px-3 py-2 text-sm sm:col-span-2"
            required
          />
          <input
            v-model.number="durationMin"
            type="number"
            min="5"
            step="5"
            placeholder="Duración (min)"
            class="rounded border px-3 py-2 text-sm"
          />
          <input
            v-model.number="bufferMin"
            type="number"
            min="0"
            step="5"
            placeholder="Buffer (min)"
            class="rounded border px-3 py-2 text-sm"
          />
          <input
            v-model.number="pricePesos"
            type="number"
            min="0"
            step="100"
            placeholder="Precio ($)"
            class="rounded border px-3 py-2 text-sm"
          />
          <button
            type="submit"
            class="rounded bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-800"
          >
            Agregar servicio
          </button>
        </form>

        <ul class="divide-y rounded-lg border">
          <li
            v-for="srv in services"
            :key="srv.id"
            class="flex items-center justify-between gap-3 px-4 py-3 text-sm"
          >
            <div>
              <p class="font-medium">{{ srv.name }}</p>
              <p class="text-xs text-slate-500">
                {{ srv.durationMin }} min · buffer {{ srv.bufferMin }} min · ${{
                  (srv.priceCents / 100).toLocaleString('es-AR')
                }}
              </p>
            </div>
            <button
              type="button"
              class="rounded border px-2.5 py-1 text-xs"
              :class="srv.isActive ? 'text-emerald-700 border-emerald-300' : 'text-slate-500'"
              @click="toggleServiceActive(srv)"
            >
              {{ srv.isActive ? 'Activo' : 'Inactivo' }}
            </button>
          </li>
        </ul>
      </section>

      <!-- Empleados -->
      <section class="space-y-4 rounded-xl border bg-white p-5 shadow-sm">
        <h2 class="text-lg font-semibold">Empleados / Profesionales</h2>

        <form class="grid gap-3 sm:grid-cols-2" @submit.prevent="createEmployee">
          <input
            v-model="displayName"
            type="text"
            placeholder="Nombre visible"
            class="rounded border px-3 py-2 text-sm"
            required
          />
          <input
            v-model="specialty"
            type="text"
            placeholder="Especialidad"
            class="rounded border px-3 py-2 text-sm"
          />
          <button
            type="submit"
            class="rounded bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-800 sm:col-span-2"
          >
            Agregar profesional
          </button>
        </form>

        <div class="space-y-3">
          <div
            v-for="emp in employees"
            :key="emp.id"
            class="rounded-lg border p-3.5 text-sm"
          >
            <div class="flex items-center justify-between">
              <p class="font-medium">{{ emp.displayName }}</p>
              <span class="text-xs text-slate-500">{{ emp.specialty ?? 'General' }}</span>
            </div>

            <div class="mt-2.5 flex flex-wrap gap-2">
              <label
                v-for="srv in services"
                :key="srv.id"
                class="inline-flex cursor-pointer items-center gap-1.5 rounded border px-2 py-1 text-xs"
              >
                <input
                  type="checkbox"
                  :checked="emp.serviceIds.includes(srv.id)"
                  @change="toggleEmployeeService(emp, srv.id)"
                />
                <span>{{ srv.name }}</span>
              </label>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>