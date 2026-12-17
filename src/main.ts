import 'bulma/css/bulma.min.css'
import './styles/main.css'
import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router'

const app = createApp(App).use(router)
void router.isReady().then(() => app.mount('#app'))
