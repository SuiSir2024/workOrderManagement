<template>
  <div class="login-page">
    <a-card class="login-card" :bordered="false">
      <div class="login-brand">
        <h1 class="brand-title">工单管理系统登录</h1>
        <p class="brand-desc">登录以继续访问您的仪表板</p>
      </div>

      <a-form :model="form" layout="vertical" class="login-form" @finish="handleSubmit">
        <a-form-item label="Username" name="username" :rules="[{ required: true, message: 'Please enter username' }]">
          <a-input v-model:value="form.username" size="large" placeholder="Username" allow-clear />
        </a-form-item>
        <a-form-item label="Password" name="password" :rules="[{ required: true, message: 'Please enter password' }]">
          <a-input-password v-model:value="form.password" size="large" placeholder="Password" />
        </a-form-item>
        <a-form-item class="login-submit-wrap">
          <a-button type="primary" html-type="submit" size="large" block class="login-submit">
            登录
          </a-button>
        </a-form-item>
      </a-form>

      <a-alert
        v-if="errorMessage"
        type="error"
        show-icon
        :message="errorMessage"
        class="login-alert"
      />

      <div class="login-tip">
        <a-typography-text type="secondary">
          示例: 使用 <strong>admin</strong> 作为管理员登录，其他用户名作为普通用户登录。
        </a-typography-text>
      </div>
    </a-card>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { login as authLogin } from '../../stores/auth'

const router = useRouter()
const route = useRoute()

const form = reactive({
  username: '',
  password: ''
})


function safeRedirectPath(raw) {
  if (typeof raw !== 'string' || raw === '') return '/home'
  if (!raw.startsWith('/') || raw.startsWith('//')) return '/home'
  return raw
}

function handleSubmit() {
  authLogin(form.username)
  const nextPath = safeRedirectPath(route.query.redirect)
  router.replace(nextPath)
}
</script>

<style scoped lang="less">
@card-radius: 12px;
@shadow: 0 4px 24px rgba(15, 23, 42, 0.08);

.login-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 64px);
  padding: 24px 16px;
}

.login-card {
  width: 100%;
  max-width: 420px;
  border-radius: @card-radius;
  box-shadow: @shadow;

  :deep(.ant-card-body) {
    padding: 32px 28px 28px;
  }
}

.login-brand {
  text-align: center;
  margin-bottom: 28px;
}

.brand-title {
  margin: 0 0 8px;
  font-size: 22px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.88);
  line-height: 1.3;
}

.brand-desc {
  margin: 0;
  font-size: 14px;
  color: rgba(0, 0, 0, 0.45);
}

.login-form {
  :deep(.ant-form-item:last-child) {
    margin-bottom: 0;
  }
}

.login-submit-wrap {
  margin-top: 8px;
  margin-bottom: 0;
}

.login-submit {
  height: 44px;
  font-weight: 500;
}

.login-alert {
  margin-top: 16px;
}

.login-tip {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid rgba(0, 0, 0, 0.06);
  text-align: center;
  font-size: 13px;
  line-height: 1.5;
}
</style>
