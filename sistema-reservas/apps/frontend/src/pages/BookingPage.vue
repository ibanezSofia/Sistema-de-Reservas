<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import type { EventInput } from '@fullcalendar/core';
import { http } from '../api/http';
import { appointmentsApi } from '../api/appointments.api';
import { useAvailability } from '../composables/useAvailability';
import BookingCalendar from '../components/calendar/BookingCalendar.vue';
import type { Service, Employee, Appointment } from '../types/entities';

const router = useRouter();

const services = ref<Service[]>([]);
const employees = ref<Employee[]>([]);
const myAppointments = ref<Appointment[]>([]);

const selectedServiceId = ref('');
const selectedEmployeeId = ref('');
const selectedDate = ref(new Date().toISOString().slice(0, 10));
const selectedSlotIso = ref('');

const bookingMessage = ref<string | null>(null);
const bookingError = ref<string | null>(null);
const submitting = ref(false);

const { slots, loading: loadingSlots, error: slotsError, loadSlots } = useAvailability(
  selectedServiceId,
  selectedDate,
  selectedEmployeeId
);

const filteredEmployees = computed(() => {
  if (!selectedServiceId.value) return employees.value;
  return employees.value.filter((emp) => emp.serviceIds.includes(selectedServiceId.value));
});

const calendarEvents = computed<EventInput[]>(() =>
  myAppointments.value
    .filter((appt) => appt.status !== 'CANCELLED')
    .map((appt) => ({
      id: appt.id,
      title: appt.service?.name ?? 'Turno reservado',
      start: appt.startsAt,
      end: appt.endsAt,
    }))
);

async function loadInitialData() {
  const [servicesRes, employeesRes, apptsRes] = await Promise.all([
    http.get<Service[]>('/services'),
    http.get<Employee[]>('/employees'),
    appointmentsApi.getMine(),
  ]);
  services.value = servicesRes.data;
  employees.value = employeesRes.data;
  myAppointments.value = apptsRes;

  if (services.value.length && !selectedServiceId.value) {
    selectedServiceId.value = services.value[0].id;
  }
}

async function confirmBooking() {
  if (!selectedServiceId.value || !selectedEmployeeId.value || !selectedSlotIso.value) return;
  submitting.value = true;
  bookingError.value = null;
  bookingMessage.value = null;

  try {
    await appointmentsApi.create({
      serviceId: selectedServiceId.value,
      employeeId: selectedEmployeeId.value,
      startsAt: selectedSlotIso.value,
    });
    bookingMessage.value = 'Turno confirmado correctamente.';
    selectedSlotIso.value = '';
    await Promise.all([loadSlots(), loadInitialData()]);
  } catch {
    bookingError.value = 'No se pudo confirmar el turno. Puede que el horario ya no esté libre.';
  } finally {
    submitting.value = false;
  }
}

function handleDateClick(isoDate: string) {
  selectedDate.value = isoDate.slice(0, 10);
  selectedSlotIso.value = '';
}

function handleEventClick(eventId: string) {
  router.push({ name: 'my-appointments', query: { highlight: eventId } });
}

onMounted(loadInitialData);
</script>

<template>
  <div class="mx-auto max-w-6xl space-y-6 p-6">
    <h1 class="text-2xl font-semibold">Reservar turno</h1>

    <div class="grid gap-6 lg:grid-cols-3">
      <section class="space-y-4 rounded-xl border bg-white p-5 shadow-sm lg:col-span-1">
        <div>
          <label class="block text-sm font-medium">Servicio</label>
          <select v-model="selectedServiceId" class="mt-1 w-full rounded border px-3 py-2">
            <option value="" disabled>Elegí un servicio</option>
            <option v-for="srv in services" :key="srv.id" :value="srv.id">
              {{ srv.name }} ({{ srv.durationMin }} min)
            </option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium">Profesional</label>
          <select v-model="selectedEmployeeId" class="mt-1 w-full rounded border px-3 py-2">
            <option value="">Cualquier profesional disponible</option>
            <option v-for="emp in filteredEmployees" :key="emp.id" :value="emp.id">
              {{ emp.displayName }}
            </option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium">Fecha</label>
          <input v-model="selectedDate" type="date" class="mt-1 w-full rounded border px-3 py-2" />
        </div>

        <div>
          <p class="mb-2 text-sm font-medium">Horarios disponibles</p>
          <p v-if="loadingSlots" class="text-xs text-slate-500">Buscando horarios...</p>
          <p v-else-if="slotsError" class="text-xs text-red-600">{{ slotsError }}</p>
          <p v-else-if="!slots.length" class="text-xs text-slate-500">Sin turnos libres para ese día.</p>

          <div class="grid grid-cols-2 gap-2">
            <button
              v-for="slot in slots"
              :key="`${slot.employeeId}-${slot.startsAt}`"
              type="button"
              :class="[
                'rounded border px-2 py-1.5 text-xs font-medium',
                selectedSlotIso === slot.startsAt
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'hover:bg-slate-100',
              ]"
              @click="
                selectedSlotIso = slot.startsAt;
                selectedEmployeeId = slot.employeeId;
              "
            >
              {{ new Date(slot.startsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }}
            </button>
          </div>
        </div>

        <p v-if="bookingMessage" class="text-sm text-emerald-700">{{ bookingMessage }}</p>
        <p v-if="bookingError" class="text-sm text-red-600">{{ bookingError }}</p>

        <button
          type="button"
          :disabled="!selectedSlotIso || submitting"
          class="w-full rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-800 disabled:opacity-50"
          @click="confirmBooking"
        >
          Confirmar reserva
        </button>
      </section>

      <section class="lg:col-span-2">
        <BookingCalendar
          :events="calendarEvents"
          @date-click="handleDateClick"
          @event-click="handleEventClick"
        />
      </section>
    </div>
  </div>
</template>