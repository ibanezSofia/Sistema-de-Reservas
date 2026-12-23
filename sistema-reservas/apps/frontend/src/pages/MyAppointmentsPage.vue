<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { appointmentsApi } from '../api/appointments.api';
import type { Appointment } from '../types/entities';

const appointments = ref<Appointment[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);

async function fetchAppointments() {
  loading.value = true;
  error.value = null;
  try {
    appointments.value = await appointmentsApi.getMine();
  } catch {
    error.value = 'No se pudieron cargar tus turnos.';
  } finally {
    loading.value = false;
  }
}

async function cancelAppointment(id: string) {
  try {
    await appointmentsApi.cancel(id, 'Cancelado por el cliente');
    await fetchAppointments();
  } catch {
    error.value = 'No se pudo cancelar el turno.';
  }
}

onMounted(fetchAppointments);
</script>

<template>
  <div class="mx-auto max-w-4xl space-y-4 p-6">
    <h1 class="text-2xl font-semibold">Mis turnos</h1>

    <p v-if="loading" class="text-sm text-slate-500">Cargando...</p>
    <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

    <div class="space-y-3">
      <div
        v-for="appt in appointments"
        :key="appt.id"
        class="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white p-4 shadow-sm"
      >
        <div>
          <p class="font-medium">{{ appt.service?.name ?? 'Servicio' }}</p>
          <p class="text-sm text-slate-600">
            {{ new Date(appt.startsAt).toLocaleString() }} — Profesional:
            {{ appt.employee?.displayName ?? appt.employeeId }}
          </p>
          <span class="mt-1 inline-block rounded bg-slate-100 px-2 py-0.5 text-xs">
            {{ appt.status }}
          </span>
        </div>

        <button
          v-if="appt.status === 'PENDING' || appt.status === 'CONFIRMED'"
          type="button"
          class="rounded border border-red-300 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50"
          @click="cancelAppointment(appt.id)"
        >
          Cancelar turno
        </button>
      </div>
    </div>
  </div>
</template>