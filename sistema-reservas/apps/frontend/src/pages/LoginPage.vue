<script setup lang="ts">
import {useForm,useField} from 'vee-validate';
import {toTypedSchema } from '@vee-validate/zod';
import {useRouter} from 'vue-router';
import {loginSchema} from '../schemas/auth.schema';
import {useAuthStore} from '../stores/auth.store';

const router = useRouter();
const auth=useAuthStore();

const {handleSubmit, errors }=useForm({
    validationSchema: toTypedSchema(loginSchema),
});

const {value:email}=useField<string>('email');
const {value:password}=useField<string>('password');

const onSubmit=handleSubmit(async(values)=>{
    await auth.login(values);
    router.push('/booking');
});
</script>

<template>
    <div class="mx-auto mt-16 max-w-md rounded-xl border bg-white p-6 shadow">
    <h1 class="mb-4 text-xl font-semibold">Iniciar sesión</h1>
    <form class="space-y-4" @submit.prevent="onSubmit">
      <div>
        <label class="block text-sm font-medium">Email</label>
        <input v-model="email" type="email" class="mt-1 w-full rounded border px-3 py-2" />
        <p v-if="errors.email" class="mt-1 text-xs text-red-600">{{ errors.email }}</p>
      </div>
      <div>
        <label class="block text-sm font-medium">Contraseña</label>
        <input v-model="password" type="password" class="mt-1 w-full rounded border px-3 py-2" />
        <p v-if="errors.password" class="mt-1 text-xs text-red-600">{{ errors.password }}</p>
      </div>
      <button
        type="submit"
        :disabled="auth.loading"
        class="w-full rounded bg-slate-900 px-4 py-2 text-white hover:bg-slate-800 disabled:opacity-50"
      >
        Entrar
      </button>
    </form>
  </div>
</template>


