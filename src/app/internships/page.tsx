import { Header } from '@/components/header';
import { ScheduledOpportunityFeed } from '@/components/scheduled-opportunity-feed';

export const dynamic = 'force-dynamic';

export default function InternshipsPage(){ return <><Header showSidebarTrigger/><main className="mx-auto w-full max-w-[1380px] px-3 pb-10 pt-4 sm:px-5 lg:px-7"><section className="mb-4 rounded-2xl border bg-card p-5 sm:p-7"><p className="text-[11px] font-semibold uppercase tracking-[.16em] text-primary">Programs</p><h1 className="mt-2 text-3xl font-bold">Internship Radar</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">Fresh technology, AI, cybersecurity and software internships. The feed is verified weekly and automatically hides records older than 30 days instead of keeping stale listings visible.</p></section><ScheduledOpportunityFeed kind="Internship"/></main></>; }
