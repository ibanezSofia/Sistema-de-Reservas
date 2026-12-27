<script setup lang="ts">
import {ref,computed,onMounted} from 'vue';
import {http} from '../api/http';
import type {User} from '../types/auth';

interface ClientRecord{
    id:string;
    fullName:string;
    email:string;
    phone?:string;
    notes?:string;
    user?:Pick<User,'email'|'role'>;
}
const clients = ref<ClientRecord[]>([]);
const searchQuery = ref('');
const loading = ref(false);
const error = ref<string | null>(null);
const savingId = ref<string | null>(null);
const notesDraft = ref<Record<string, string>>({});

const filteredClients = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return clients.value;
  return clients.value.filter((c) => {
    const email = (c.user?.email ?? c.email ?? '').toLowerCase();
    return (
      c.fullName.toLowerCase().includes(q) ||
      email.includes(q) ||
      (c.phone ?? '').toLowerCase().includes(q)
    );
  });
});

async function loadClients() {
  loading.value = true;
  error.value = null;
  try {
    const { data } = await http.get<ClientRecord[]>('/clients');
    clients.value = data;
    const drafts: Record<string, string> = {};
    for (const c of data) {
      drafts[c.id] = c.notes ?? '';
    }
    notesDraft.value = drafts;
  } catch {
    error.value = 'No se pudo cargar el listado de clientes.';
  } finally {
    loading.value = false;
  }
}

async function saveNotes(clientId: string) {
  savingId.value = clientId;
  error.value = null;
  try {
    const { data } = await http.patch<ClientRecord>(`/clients/${clientId}`, {
      notes: notesDraft.value[clientId] ?? '',
    });
    clients.value = clients.value.map((c) => (c.id === clientId ? { ...c, ...data } : c));
  } catch {
    error.value = 'No se pudieron guardar las notas del cliente.';
  } finally {
    savingId.value = null;
  }
}

onMounted(loadClients);
</script>

<template>
  <div class="mx-auto max-w-6xl space-y-6 p-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <h1 class="text-2xl font-semibold">Gestión de clientes</h1>
      <input
        v-model="searchQuery"
        type="search"
        placeholder="Buscar por nombre, email o teléfono..."
        class="w-full rounded-lg border bg-white px-3 py-2 text-sm sm:w-80"
      />
    </div>

    <p v-if="loading" class="text-sm text-slate-500">Cargando clientes...</p>
    <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

    <div class="overflow-x-auto rounded-xl border bg-white shadow-sm">
      <table class="min-w-full text-left text-sm">
        <thead class="border-b bg-slate-50 text-xs uppercase text-slate-600">
          <tr>
            <th class="px-4 py-3">Cliente</th>
            <th class="px-4 py-3">Contacto</th>
            <th class="px-4 py-3">Notas internas</th>
            <th class="px-4 py-3 text-right">Acción</th>
          </tr>
        </thead>
        <tbody class="divide-y">
          <tr v-for="client in filteredClients" :key="client.id" class="align-top">
            <td class="px-4 py-3 font-medium">{{ client.fullName }}</td>
            <td class="px-4 py-3 text-slate-600">
              <div>{{ client.user?.email ?? client.email }}</div>
              <div class="text-xs">{{ client.phone || 'Sin teléfono' }}</div>
            </td>
            <td class="px-4 py-3">
              <textarea
                v-model="notesDraft[client.id]"
                rows="2"
                class="w-full min-w-[220px] rounded border px-2.5 py-1.5 text-xs"
                placeholder="Alergias, preferencias, observaciones..."
              />
            </td>
            <td class="px-4 py-3 text-right">
              <button
                type="button"
                :disabled="savingId === client.id"
                class="rounded bg-slate-900 px-3 py-1.5 text-xs text-white hover:bg-slate-800 disabled:opacity-50"
                @click="saveNotes(client.id)"
              >
                {{ savingId === client.id ? 'Guardando...' : 'Guardar' }}
              </button>
            </td>
          </tr>
          <tr v-if="!loading && !filteredClients.length">
            <td colspan="4" class="px-4 py-6 text-center text-slate-500">
              No hay clientes que coincidan con la búsqueda.
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>