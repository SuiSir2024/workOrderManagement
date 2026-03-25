<script setup>
import { RouterView } from 'vue-router'
</script>

<template>
  <div class="app-shell">
    <RouterView />
  </div>
</template>

<style scoped lang="less">
.app-shell {
  min-height: 100vh;
  box-sizing: border-box;
  padding: 32px 20px 40px;
  background: linear-gradient(165deg, #f0f5ff 0%, #f5f7fa 42%, #fafafa 100%);
}
</style>
