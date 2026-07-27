import { createApp } from 'vue'
import App from './App.vue'
import { installMockApi } from './mockApi'

// Design tokens — an application imports these once at its root, exactly like this.
import '../src/primitives/tokens.css'
import './playground.css'

installMockApi()
createApp(App).mount('#app')
