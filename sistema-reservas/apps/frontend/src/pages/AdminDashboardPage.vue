<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import type { EventInput } from '@fullcalendar/core';
import { http } from '../api/http';
import { appointmentsApi } from '../api/appointments.api';
import BookingCalendar from '../components/calendar/BookingCalendar.vue';
import type { Appointment, AppointmentStatus } from '../types/entities';

const appointments = ref<Appointment[]>([]);
const selectedAppointmentId = ref<string | null>(null);

async function loadAllAppointments() {
  const { data } = await http.get<Appointment[]>('/appointments/admin');
  appointments.value = data;
}

async function updateStatus(id: string, status: AppointmentStatus) {
  await http.patch(`/appointments/${id}/status`, { status });
  await loadAllAppointments();
}

async function cancelAsAdmin(id: string) {
  await appointmentsApi.cancel(id, 'Cancelado desde administración');
  await loadAllAppointments();
}

const calendarEvents = computed<EventInput[]>(() =>
  appointments.value
    .filter((a) => a.status !== 'CANCELLED')
    .map((a) => ({
      id: a.id,
      title: `${a.service?.name ?? 'Turno'} · ${a.employee?.displayName ?? ''}`,
      start: a.startsAt,
      end: a.endsAt,
    }))
);

onMounted(loadAllAppointments);
</script>

<template>
  <div class="mx-auto max-w-6xl space-y-6 p-6">
    <h1 class="text-2xl font-semibold">Panel administrativo</h1>

    <BookingCalendar
      :events="calendarEvents"
      @event-click="(id) => (selectedAppointmentId = id)"
    />

    <div class="overflow-x-auto rounded-xl border bg-white shadow-sm">
      <table class="min-w-full text-left text-sm">
        <thead class="border-b bg-slate-50 text-xs uppercase text-slate-600">
          <tr>
            <th class="px-4 py-3">Inicio</th>
            <th class="px-4 py-3">Servicio</th>
            <th class="px-4 py-3">Profesional</th>
            <th class="px-4 py-3">Estado</th>
            <th class="px-4 py-3 text-right">Acciones</th>
          </tr>
        </thead>
        <tbody class="divide-y">
          <tr
            v-for="appt in appointments"
            :key="appt.id"
            :class="selectedAppointmentId === appt.id ? 'bg-amber-50' : ''"
          >
            <td class="px-4 py-3">{{ new Date(appt.startsAt).toLocaleString() }}</td>
            <td class="px-4 py-3">{{ appt.service?.name ?? appt.serviceId }}</td>
            <td class="px-4 py-3">{{ appt.employee?.displayName ?? appt.employeeId }}</td>
            <td class="px-4 py-3">{{ appt.status }}</td>
            <td class="space-x-2 px-4 py-3 text-right">
              <button
                type="button"
                class="rounded border px-2 py-1 text-xs hover:bg-slate-50"
                @click="updateStatus(appt.id, 'CONFIRMED')"
              >
                Confirmar
              </button>
              <button
                type="button"
                class="rounded border px-2 py-1 text-xs hover:bg-slate-50"
                @click="updateStatus(appt.id, 'COMPLETED')"
              >
                Completar
              </button>
              <button
                type="button"
                class="rounded border border-red-300 px-2 py-1 text-xs text-red-700 hover:bg-red-50"
                @click="cancelAsAdmin(appt.id)"
              >
                Cancelar
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>