import { ref, watch, type Ref } from 'vue';
import { appointmentsApi } from '../api/appointments.api';
import type { TimeSlot } from '../types/entities';

export function useAvailability(
  serviceId: Ref<string>,
  date: Ref<string>,
  employeeId: Ref<string>
) {
  const slots = ref<TimeSlot[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function loadSlots() {
    if (!serviceId.value || !date.value) {
      slots.value = [];
      return;
    }
    loading.value = true;
    error.value = null;
    try {
      slots.value = await appointmentsApi.getAvailability({
        serviceId: serviceId.value,
        date: date.value,
        employeeId: employeeId.value || undefined,
      });
    } catch {
      error.value = 'No se pudieron cargar los horarios disponibles.';
    } finally {
      loading.value = false;
    }
  }

  watch([serviceId, date, employeeId], loadSlots);

  return { slots, loading, error, loadSlots };
}
