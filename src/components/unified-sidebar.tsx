'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, LayoutDashboard, Library, Newspaper, Search, ShieldCheck, Sparkles, WalletCards, BriefcaseBusiness, ClipboardList, FolderKanban, Lightbulb } from 'lucide-react';
import { openGlobalSearch } from '@/components/global-command-palette';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarSeparator } from '@/components/ui/sidebar';

const groups = [
 {label:'Overview',items:[{href:'/',label:'Command Center',icon:LayoutDashboard},{href:'/news',label:'AI Tech News',icon:Newspaper}]},
 {label:'AI Intelligence',items:[{href:'/ai-tools',label:'AI Tools',icon:Sparkles},{href:'/hub',label:'Resource Hub',icon:Library}]},
 {label:'Build & Earn',items:[{href:'/earnings',label:'Earning Opportunities',icon:WalletCards},{href:'/directory',label:'Directory',icon:Compass}]},
 {label:'Programs',items:[{href:'/opportunities',label:'Hub',icon:Sparkles},{href:'/programs',label:'Programs',icon:Lightbulb},{href:'/internships',label:'Internships',icon:BriefcaseBusiness}]},
 {label:'Projects',items:[{href:'/projects',label:'Project Command Center',icon:FolderKanban}]},
 {label:'Personal',items:[{href:'/planner',label:'Planner',icon:ClipboardList}]},
 {label:'Security',items:[{href:'/cybersecurity',label:'Cybersecurity',icon:ShieldCheck}]},
];

export function UnifiedSidebar(){
 const pathname=usePathname();
 return <Sidebar variant="inset" collapsible="icon">
  <SidebarHeader className="p-2.5"><Link href="/" aria-label="StreamEarn home" className="flex h-8 items-center rounded-lg px-2"><Image src="/streamearn-wordmark.svg" alt="StreamEarn" width={142} height={27} priority className="h-[27px] w-auto object-contain group-data-[collapsible=icon]:hidden" /><Sparkles className="hidden h-4 w-4 group-data-[collapsible=icon]:block" /></Link></SidebarHeader>
  <SidebarContent className="px-1.5 pt-2"><button type="button" onClick={openGlobalSearch} className="mb-2 flex w-full items-center gap-2 rounded-lg border bg-card px-2.5 py-1.5 text-[11px] text-muted-foreground transition hover:border-primary/50 hover:text-foreground"><Search className="h-3 w-3 shrink-0"/><span className="flex-1 text-left group-data-[collapsible=icon]:hidden">Search StreamEarn</span><kbd className="hidden rounded border bg-muted px-1 py-0.5 font-mono text-[9px] sm:inline group-data-[collapsible=icon]:hidden">⌘K</kbd></button>{groups.map(group=><div key={group.label} className="mb-2"><p className="mb-0.5 px-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-muted-foreground group-data-[collapsible=icon]:hidden">{group.label}</p><SidebarMenu>{group.items.map(item=>{const active=pathname===item.href||(item.href!=='/'&&pathname.startsWith(item.href));return <SidebarMenuItem key={item.href}><SidebarMenuButton asChild isActive={active} tooltip={item.label} className="h-8"><Link href={item.href}><item.icon className="h-3.5 w-3.5"/><span>{item.label}</span></Link></SidebarMenuButton></SidebarMenuItem>})}</SidebarMenu></div>)}</SidebarContent>
  <SidebarSeparator/><SidebarFooter className="p-1.5"><div className="px-2 py-1 text-[9px] text-muted-foreground group-data-[collapsible=icon]:hidden">AI ecosystem • 2026</div></SidebarFooter>
 </Sidebar>;
}
