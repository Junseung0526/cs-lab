import {defineConfig} from '@playwright/test'
export default defineConfig({
 testDir:'./e2e',
 workers:1,
 retries:0,
 timeout:45000,
 use:{
  baseURL:'http://127.0.0.1:4208/cs-lab/',
  locale:'ko-KR',
  launchOptions:{executablePath:process.env.CS_LAB_BROWSER}
 },
 webServer:{reuseExistingServer:!process.env.CI,command:'npm run preview -- --host 127.0.0.1 --port 4208 --strictPort',url:'http://127.0.0.1:4208/cs-lab/'}
})
