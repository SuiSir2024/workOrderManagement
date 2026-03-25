import { createRouter, createWebHistory } from 'vue-router'
import { authState } from '../stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/login'
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/login/index.vue'),
      meta: { guest: true }
    },
    {
      path: '/home',
      name: 'Home',
      component: () => import('../views/home/index.vue'),
      meta: { requiresAuth: true }
    }
  ]
})

router.beforeEach((to) => {
  const loggedIn = authState.user !== null

  if (to.meta.requiresAuth && !loggedIn) {
    return {
      name: 'Login',
      query: to.path !== '/login' ? { redirect: to.fullPath } : {}
    }
  }

  if (to.name === 'Login' && loggedIn) {
    return { name: 'Home' }
  }
})

export default router
