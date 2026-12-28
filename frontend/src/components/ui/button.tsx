import {Slot} from '@radix-ui/react-slot'
import {cva,type VariantProps} from 'class-variance-authority'
import type {ComponentProps} from 'react'
import {twMerge} from 'tailwind-merge'
const variants=cva('inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50',{
 variants:{variant:{default:'bg-[var(--accent)] text-[var(--paper)] hover:brightness-95',outline:'border border-[var(--line)] bg-[var(--paper)] hover:bg-[var(--soft)]',ghost:'hover:bg-[var(--soft)]'},size:{default:'h-10 px-4',icon:'size-9'}},
 defaultVariants:{variant:'default',size:'default'}
})
export function Button({asChild,variant,size,className,...props}:ComponentProps<'button'> & VariantProps<typeof variants> & {asChild?:boolean}){
 const Comp=asChild?Slot:'button'
 return <Comp className={twMerge(variants({variant,size}),className)} {...props}/>
}
