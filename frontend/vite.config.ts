import {createHash} from 'node:crypto'
import {readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

const base='/cs-lab/'
export default defineConfig({base,plugins:[react(),tailwindcss(),{
  name:'cs-lab-offline',
  apply:'build',
  writeBundle({dir}){
    if(!dir)return
    const worker=readFileSync(new URL('./scripts/sw.js',import.meta.url),'utf8')
    const files=readdirSync(dir,{recursive:true,encoding:'utf8'})
      .map(path=>path.replaceAll('\\','/'))
      .filter(path=>/^(index\.html|manifest\.webmanifest|lab\.svg|icon-192\.png|icon-512\.png|apple-touch-icon\.png|assets\/.+\.[^/]+)$/.test(path))
      .sort()
    const hash=createHash('sha256').update(worker).update(base)
    for(const file of files)hash.update(file).update(readFileSync(join(dir,file)))
    const version=hash.digest('hex').slice(0,20)
    const settings={base,version,files:files.map(file=>base+file)}
    writeFileSync(join(dir,'sw.js'),'const config='+JSON.stringify(settings)+'\n'+worker)
  },
}]})
