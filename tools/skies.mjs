import {createHash} from 'node:crypto'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {readFile,writeFile} from 'node:fs/promises'
import sources from '../assets/skies.json' with {type:'json'}
export async function skies(root){
 await Promise.all(sources.map(async item=>{
  const path=root+'/assets/hdri/'+item.name+'.hdr'
  let bytes
  try{bytes=await readFile(path)}catch(e){
   if(e.code!=='ENOENT')throw e
   bytes=(await promisify(execFile)('curl',['-fsSL','--retry','3','--max-time','90',item.url],
    {encoding:'buffer',maxBuffer:4*1024*1024})).stdout
  }
  if(bytes.length!==item.bytes||createHash('sha256').update(bytes).digest('hex')!==item.sha256)
   throw Error('HDR integrity failure '+item.name)
  await writeFile(path,bytes)
 }))
 await writeFile(root+'/assets/hdri/sources.json',JSON.stringify(sources,null,2))
}
