import { reactive } from 'vue'

export const authState = reactive({
  user: null
})

export function login(username) {
  const trimmed = String(username).trim()
  const isAdmin = trimmed === 'admin'
  authState.user = {
    username: trimmed,
    role: isAdmin ? 'admin' : 'user'
  }
}

export function logout() {
  authState.user = null
}
