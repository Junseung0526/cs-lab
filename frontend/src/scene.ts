import type {labs,Row} from './simulations'

export type SceneInput={
  id:keyof typeof labs
  mode:number
  step:number
  frames:{caption:string,rows:Row[]}[]
}
export type Tone='mint'|'gold'|'blue'|'coral'|'lilac'|'paper'|'dim'
export type Block={
  key:string
  x:number
  y:number
  z?:number
  w?:number
  d?:number
  h?:number
  label:string
  detail:string
  tone?:Tone
  active?:boolean
  shape?:'box'|'disk'|'server'|'file'|'chip'|'lock'
  jump?:number
}
export type Link={from:string,to:string,flow?:boolean,tone?:Tone,width?:number,dashed?:boolean}
export type Scene={blocks:Block[],links?:Link[],hint:string}
