<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

onMounted(() => {
  console.log('App.vue');
  const allRoutes = router.getRoutes();
  console.log('所有路由:', allRoutes);
});
</script>

<template>
  <RouterView></RouterView>
</template>

<style scoped></style>
