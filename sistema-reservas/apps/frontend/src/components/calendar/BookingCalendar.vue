<script setup lang="ts">
import { computed } from 'vue';
import FullCalendar from '@fullcalendar/vue3';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import type {EvenClickArg, EvenInput} from '@fullcalendar/core';
const props =defineProps<{
    events:EventInput[];
}>();
const emit = defineEmits<{
  (e: 'event-click', eventId: string): void;
  (e: 'date-click', isoDate: string): void;
}>();

const calendarOptions = computed(() => ({
  plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
  initialView: 'timeGridWeek',
  headerToolbar: {
    left: 'prev,next today',
    center: 'title',
    right: 'dayGridMonth,timeGridWeek,timeGridDay',
  },
  events: props.events,
  eventClick: (info: EventClickArg) => emit('event-click', info.event.id),
  dateClick: (info: { dateStr: string }) => emit('date-click', info.dateStr),
}));
</script>

<template>
  <div class="rounded-lg border bg-white p-4 shadow-sm">
    <FullCalendar :options="calendarOptions" />
  </div>
</template>