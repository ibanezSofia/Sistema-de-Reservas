<script setup lang="ts">
import { ref } from 'vue';
import { useForm, useField } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import { useRouter, RouterLink } from 'vue-router';
import { registerSchema } from '../schemas/auth.schema';
import { useAuthStore } from '../stores/auth.store';

const router = useRouter();
const auth = useAuthStore();
const submitError = ref<string | null>(null);

const { handleSubmit, errors } = useForm({
  validationSchema: toTypedSchema(registerSchema),
});

const { value: fullName } = useField<string>('fullName');
const { value: email } = useField<string>('email');
const { value: phone } = useField<string>('phone');
const { value: password } = useField<string>('password');

const onSubmit = handleSubmit(async (values) => {
  submitError.value = null;
  try {
    await auth.register({
      fullName: values.fullName,
      email: values.email,
      phone: values.phone || undefined,
      password: values.password,
    });
    router.push('/booking');
  } catch {
    submitError.value = 'No se pudo completar el registro. Revisá los datos.';
  }
});
</script>

<template>
  <div class="mx-auto mt-12 max-w-md rounded-xl border bg-white p-6 shadow">
    <h1 class="mb-4 text-xl font-semibold">Crear cuenta</h1>

    <form class="space-y-4" @submit.prevent="onSubmit">
      <div>
        <label class="block text-sm font-medium">Nombre completo</label>
        <input v-model="fullName" type="text" class="mt-1 w-full rounded border px-3 py-2" />
        <p v-if="errors.fullName" class="mt-1 text-xs text-red-600">{{ errors.fullName }}</p>
      </div>

      <div>
        <label class="block text-sm font-medium">Email</label>
        <input v-model="email" type="email" class="mt-1 w-full rounded border px-3 py-2" />
        <p v-if="errors.email" class="mt-1 text-xs text-red-600">{{ errors.email }}</p>
      </div>

      <div>
        <label class="block text-sm font-medium">Teléfono (opcional)</label>
        <input v-model="phone" type="tel" class="mt-1 w-full rounded border px-3 py-2" />
        <p v-if="errors.phone" class="mt-1 text-xs text-red-600">{{ errors.phone }}</p>
      </div>

      <div>
        <label class="block text-sm font-medium">Contraseña</label>
        <input v-model="password" type="password" class="mt-1 w-full rounded border px-3 py-2" />
        <p v-if="errors.password" class="mt-1 text-xs text-red-600">{{ errors.password }}</p>
      </div>

      <p v-if="submitError" class="text-sm text-red-600">{{ submitError }}</p>

      <button
        type="submit"
        :disabled="auth.loading"
        class="w-full rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-800 disabled:opacity-50"
      >
        Registrarse
      </button>
    </form>

    <p class="mt-4 text-center text-sm text-slate-600">
      ¿Ya tenés cuenta?
      <RouterLink to="/login" class="font-medium text-slate-900 underline">Iniciar sesión</RouterLink>
    </p>
  </div>
</template>