'use client';

import dynamic from 'next/dynamic';
import { useMemo, useState } from 'react';
import type { CyberStationId } from '@/components/cyber-office-3d';
import {
  Bot,
  Box,
  Bug,
  ExternalLink,
  LayoutList,
  Search,
  Server,
  ShieldCheck,
  Terminal,
  Users,
  X,
} from 'lucide-react';
import { Header } from '@/components/header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BeamSearch } from '@/components/ui/beam-search';

const CyberOffice3D = dynamic(
  () => import('@/components/cyber-office-3d').then((m) => m.CyberOffice3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[460px] w-full items-center justify-center rounded-xl border bg-muted/40 text-xs text-muted-foreground sm:h-[560px]">
        Loading interactive 3D office…
      </div>
    ),
  },
);

type GroupId =
  | 'blue-curated'
  | 'ai-curated'
  | 'web-curated'
  | 'classic-blue'
  | 'classic-cloud'
  | 'classic-offense';
type Collection = 'curated' | 'classic';

type Platform = {
  title: string;
  desc: string;
  href: string;
  category: string;
  collection: Collection;
  station: GroupId;
  featured?: boolean;
};

type Station = {
  id: GroupId;
  label: string;
  shortLabel: string;
  room: string;
  collection: Collection;
  color: string;
  icon: typeof ShieldCheck;
  blurb: string;
};

const stations: Station[] = [
  {
    id: 'blue-curated',
    label: 'Blue Team, SOC & Defense Desk',
    shortLabel: 'SOC Desk',
    room: 'Top-Left Office · Walnut Desk',
    collection: 'curated',
    color: '#38bdf8',
    icon: ShieldCheck,
    blurb: 'Free defensive investigations, SOC alert triage, and incident response.',
  },
  {
    id: 'ai-curated',
    label: 'AI / LLM Red Teaming Lab',
    shortLabel: 'AI Lab PC',
    room: 'Bottom-Left Lab · Partitioned Desk',
    collection: 'curated',
    color: '#a78bfa',
    icon: Bot,
    blurb: 'Prompt injection, guardrail bypass, agentic AI CTFs, and local LLM labs.',
  },
  {
    id: 'web-curated',
    label: 'Web, Offensive & Foundations PC',
    shortLabel: 'Web PC',
    room: 'Bottom-Left Lab · Lower Desk',
    collection: 'curated',
    color: '#34d399',
    icon: Terminal,
    blurb: 'Web LLM attacks, free TryHackMe paths, and Linux/crypto wargames.',
  },
  {
    id: 'classic-blue',
    label: 'Classic Briefing & Threat Intel',
    shortLabel: 'Intel Table',
    room: 'Top-Left Office · Round Table',
    collection: 'classic',
    color: '#fbbf24',
    icon: Users,
    blurb: 'ATT&CK matrices, PCAP forensics, monitoring distros, and advisories.',
  },
  {
    id: 'classic-cloud',
    label: 'Server Rack: Cloud & Binary',
    shortLabel: 'Server Room',
    room: 'Top-Right · Rack Corridor',
    collection: 'classic',
    color: '#22d3ee',
    icon: Server,
    blurb: 'AWS/K8s goat labs, binary exploitation, and reverse engineering.',
  },
  {
    id: 'classic-offense',
    label: 'Reception: CTFs, AppSec & Bounties',
    shortLabel: 'Reception',
    room: 'Bottom-Right · Lobby Counter',
    collection: 'classic',
    color: '#fb7185',
    icon: Bug,
    blurb: 'Classic bug bounty platforms, vulnerable apps, and CTF archives.',
  },
];

const platforms: Platform[] = [
  // Curated NEW list — Blue Team
  { title: 'KC7 Cyber', desc: 'Free collaborative investigations teaching SOC, threat-hunting, and incident response.', href: 'https://kc7cyber.com', category: 'Blue Team & SOC', collection: 'curated', station: 'blue-curated', featured: true },
  { title: 'CyberDefenders', desc: 'Blue-team challenges for SOC, DFIR, threat hunting, and detection.', href: 'https://cyberdefenders.org', category: 'Blue Team & SOC', collection: 'curated', station: 'blue-curated', featured: true },
  { title: 'LetsDefend', desc: 'Free SOC analyst training through realistic alerts and incidents.', href: 'https://app.letsdefend.io', category: 'Blue Team & SOC', collection: 'curated', station: 'blue-curated' },
  { title: 'Blue Team Labs Online', desc: 'Practical defensive labs covering SOC, DFIR, and threat hunting.', href: 'https://blueteamlabs.online', category: 'Blue Team & SOC', collection: 'curated', station: 'blue-curated' },
  { title: 'Defend The Org', desc: 'Free defensive-security simulations for analysts and teams.', href: 'https://www.defendtheorg.com', category: 'Blue Team & SOC', collection: 'curated', station: 'blue-curated' },

  // Curated NEW list — AI / LLM Security
  { title: 'OWASP FinBot CTF', desc: 'Agentic AI CTF — "Juice Shop for Agentic AI" financial workflows.', href: 'https://owasp-finbot-ctf.org', category: 'AI / LLM Security', collection: 'curated', station: 'ai-curated', featured: true },
  { title: 'OWASP PromptMe', desc: 'OWASP LLM Top 10 hands-on prompt-security challenges.', href: 'https://github.com/OWASP/www-project-promptme', category: 'AI / LLM Security', collection: 'curated', station: 'ai-curated' },
  { title: 'Gandalf (Lakera)', desc: 'Prompt injection and guardrail bypass challenge game.', href: 'https://gandalf.lakera.ai', category: 'AI / LLM Security', collection: 'curated', station: 'ai-curated', featured: true },
  { title: 'Fas-Judgement', desc: 'Open-source prompt-injection attack console with free game mode.', href: 'https://github.com/fallen-angel-systems/fas-judgement-oss', category: 'AI / LLM Security', collection: 'curated', station: 'ai-curated' },
  { title: 'DVAP (Damn Vulnerable AI Platform)', desc: 'Fully local AI, LLM, RAG, and agentic security labs.', href: 'https://github.com/sonuoffsec/DVAP', category: 'AI / LLM Security', collection: 'curated', station: 'ai-curated' },
  { title: 'Hackerverse (EC-Council)', desc: 'Free-to-enter CTFs including AI Red Teaming events.', href: 'https://www.hackerverse.com', category: 'AI / LLM Security', collection: 'curated', station: 'ai-curated' },

  // Curated NEW list — Web & Offensive Foundations
  { title: 'PortSwigger Web Security Academy', desc: 'Free labs for modern web security including Web LLM Attacks.', href: 'https://portswigger.net/web-security', category: 'Web & Offensive', collection: 'curated', station: 'web-curated', featured: true },
  { title: 'TryHackMe', desc: 'Free rooms plus AI Security learning path entry module.', href: 'https://tryhackme.com', category: 'Web & Offensive', collection: 'curated', station: 'web-curated', featured: true },
  { title: 'OverTheWire', desc: 'Linux, web, crypto, and binary exploitation wargames.', href: 'https://overthewire.org/wargames', category: 'Web & Offensive', collection: 'curated', station: 'web-curated' },

  // Classic — Blue Team / Intel
  { title: 'MITRE ATT&CK', desc: 'Authoritative knowledge base for adversary techniques and detections.', href: 'https://attack.mitre.org/', category: 'Threat Intel & DFIR', collection: 'classic', station: 'classic-blue' },
  { title: 'Malware Traffic Analysis', desc: 'PCAP exercises for network traffic and malware investigation.', href: 'https://www.malware-traffic-analysis.net/', category: 'Threat Intel & DFIR', collection: 'classic', station: 'classic-blue' },
  { title: 'Security Onion', desc: 'Network visibility and detection monitoring platform.', href: 'https://securityonionsolutions.com/', category: 'SOC & Detection', collection: 'classic', station: 'classic-blue' },
  { title: 'CISA Cybersecurity Resources', desc: 'Government advisories, guidance, and training resources.', href: 'https://www.cisa.gov/topics/cyber-threats-and-advisories', category: 'Knowledge', collection: 'classic', station: 'classic-blue' },

  // Classic — Cloud & Binary
  { title: 'CloudGoat', desc: 'Vulnerable AWS environment for cloud security practice.', href: 'https://github.com/RhinoSecurityLabs/cloudgoat', category: 'Cloud Security', collection: 'classic', station: 'classic-cloud' },
  { title: 'Kubernetes Goat', desc: 'Vulnerable Kubernetes environment for cloud-native practice.', href: 'https://github.com/madhuakula/kubernetes-goat', category: 'Cloud Security', collection: 'classic', station: 'classic-cloud' },
  { title: 'OWASP Kubernetes Top 10', desc: 'Security risks and guidance for Kubernetes systems.', href: 'https://owasp.org/www-project-kubernetes-top-ten/', category: 'Cloud Security', collection: 'classic', station: 'classic-cloud' },
  { title: 'pwn.college', desc: 'Hands-on binary exploitation and low-level systems labs.', href: 'https://pwn.college/', category: 'Binary & Exploitation', collection: 'classic', station: 'classic-cloud', featured: true },
  { title: 'Exploit Education', desc: 'Vulnerable programs for memory corruption practice.', href: 'https://exploit.education/', category: 'Binary & Exploitation', collection: 'classic', station: 'classic-cloud' },
  { title: 'Crackmes.one', desc: 'Reverse-engineering challenges for binary analysis.', href: 'https://crackmes.one/', category: 'Reverse Engineering', collection: 'classic', station: 'classic-cloud' },
  { title: 'FLARE-VM', desc: 'Windows malware analysis and reverse-engineering VM.', href: 'https://github.com/mandiant/flare-vm', category: 'Reverse Engineering', collection: 'classic', station: 'classic-cloud' },

  // Classic — CTFs, AppSec & Bug Bounty
  { title: 'HackerOne', desc: 'Bug bounty and vulnerability disclosure programs.', href: 'https://www.hackerone.com/bug-bounty-platform', category: 'Bug Bounty', collection: 'classic', station: 'classic-offense' },
  { title: 'Bugcrowd', desc: 'Crowdsourced security and bug bounty programs.', href: 'https://www.bugcrowd.com/bug-bounty-programs/', category: 'Bug Bounty', collection: 'classic', station: 'classic-offense' },
  { title: 'Intigriti', desc: 'European bug bounty and disclosure platform.', href: 'https://www.intigriti.com/', category: 'Bug Bounty', collection: 'classic', station: 'classic-offense' },
  { title: 'YesWeHack', desc: 'Global bug bounty and disclosure programs.', href: 'https://yeswehack.com/', category: 'Bug Bounty', collection: 'classic', station: 'classic-offense' },
  { title: 'Synack Red Team', desc: 'Managed security research and pentesting platform.', href: 'https://www.synack.com/red-team/', category: 'Bug Bounty', collection: 'classic', station: 'classic-offense' },
  { title: 'CTFtime', desc: 'Global CTF calendar, rankings, and competition archive.', href: 'https://ctftime.org/', category: 'CTF', collection: 'classic', station: 'classic-offense', featured: true },
  { title: 'Hack The Box', desc: 'Hands-on machines, labs, and security challenges.', href: 'https://www.hackthebox.com/', category: 'CTF', collection: 'classic', station: 'classic-offense', featured: true },
  { title: 'picoCTF', desc: 'Beginner-to-advanced CTF from Carnegie Mellon.', href: 'https://picoctf.org/', category: 'CTF', collection: 'classic', station: 'classic-offense' },
  { title: 'Root-Me', desc: 'Web, network, crypto, and reverse-engineering challenges.', href: 'https://www.root-me.org/', category: 'CTF', collection: 'classic', station: 'classic-offense' },
  { title: 'APIsec University', desc: 'Practical API security training and testing.', href: 'https://www.apisecuniversity.com/', category: 'Web & AppSec', collection: 'classic', station: 'classic-offense' },
  { title: 'OWASP WebGoat', desc: 'Deliberately insecure app for safe web learning.', href: 'https://owasp.org/www-project-webgoat/', category: 'Web & AppSec', collection: 'classic', station: 'classic-offense' },
  { title: 'DVWA', desc: 'Damn Vulnerable Web Application for controlled labs.', href: 'https://github.com/digininja/DVWA', category: 'Web & AppSec', collection: 'classic', station: 'classic-offense' },
  { title: 'OWASP Juice Shop', desc: 'Modern intentionally vulnerable web application.', href: 'https://owasp.org/www-project-juice-shop/', category: 'Web & AppSec', collection: 'classic', station: 'classic-offense' },
  { title: 'VulnHub', desc: 'Downloadable vulnerable VMs for pentest practice.', href: 'https://www.vulnhub.com/', category: 'Pentest', collection: 'classic', station: 'classic-offense' },
  { title: 'Metasploitable', desc: 'Intentionally vulnerable systems for lab testing.', href: 'https://sourceforge.net/projects/metasploitable/', category: 'Pentest', collection: 'classic', station: 'classic-offense' },
  { title: 'Security Shepherd', desc: 'OWASP training platform for secure development.', href: 'https://owasp.org/www-project-security-shepherd/', category: 'Pentest', collection: 'classic', station: 'classic-offense' },
];

export default function CybersecurityPage() {
  const [view, setView] = useState<'office' | 'list'>('office');
  const [collection, setCollection] = useState<'all' | Collection>('all');
  const [query, setQuery] = useState('');
  const [activeStation, setActiveStation] = useState<GroupId>('blue-curated');
  const [mobileModalOpen, setMobileModalOpen] = useState(false);

  const countFor = (id: GroupId) => platforms.filter((p) => p.station === id).length;
  const selectedStation = stations.find((s) => s.id === activeStation) || stations[0];
  const selectedItems = useMemo(
    () => platforms.filter((p) => p.station === activeStation),
    [activeStation],
  );

  const selectStation = (id: GroupId) => {
    setActiveStation(id);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileModalOpen(true);
    }
  };

  const filteredList = useMemo(() => {
    const q = query.trim().toLowerCase();
    return platforms.filter(
      (p) =>
        (collection === 'all' || p.collection === collection) &&
        (!q || `${p.title} ${p.desc} ${p.category}`.toLowerCase().includes(q)),
    );
  }, [collection, query]);

  const isVisible = (s: Station) => collection === 'all' || s.collection === collection;

  const stationMeta = useMemo(() => {
    const meta = {} as Record<CyberStationId, { label: string; shortLabel: string; color: string; count: number; collection: Collection }>;
    for (const s of stations) {
      meta[s.id] = {
        label: s.label,
        shortLabel: s.shortLabel,
        color: s.color,
        count: platforms.filter((p) => p.station === s.id).length,
        collection: s.collection,
      };
    }
    return meta;
  }, []);

  return (
    <>
      <Header showSidebarTrigger />
      <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-3 overflow-x-hidden px-3 pb-4 pt-3 sm:px-5 lg:h-[calc(100dvh-64px)] lg:overflow-hidden lg:px-6">
        {/* Compact Header */}
        <section className="shrink-0 rounded-2xl border bg-card px-4 py-3">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                <ShieldCheck className="h-3.5 w-3.5" />
                Cybersecurity 3D Workspace
              </div>
              <h1 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">Interactive Security Floorplan</h1>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Click any desk, laptop, round table, server rack, or reception counter to open its organized platforms.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-lg border bg-background p-0.5">
                <Button size="sm" variant={view === 'office' ? 'default' : 'ghost'} className="h-8 gap-1.5 px-2.5 text-xs" onClick={() => setView('office')}>
                  <Box className="h-3.5 w-3.5" /> 3D Office
                </Button>
                <Button size="sm" variant={view === 'list' ? 'default' : 'ghost'} className="h-8 gap-1.5 px-2.5 text-xs" onClick={() => setView('list')}>
                  <LayoutList className="h-3.5 w-3.5" /> Directory
                </Button>
              </div>
              <div className="flex rounded-lg border bg-background p-0.5">
                <Button size="sm" variant={collection === 'all' ? 'secondary' : 'ghost'} className="h-8 px-2.5 text-[11px]" onClick={() => setCollection('all')}>
                  All ({platforms.length})
                </Button>
                <Button size="sm" variant={collection === 'curated' ? 'secondary' : 'ghost'} className="h-8 px-2.5 text-[11px]" onClick={() => setCollection('curated')}>
                  New Curated ({platforms.filter((p) => p.collection === 'curated').length})
                </Button>
                <Button size="sm" variant={collection === 'classic' ? 'secondary' : 'ghost'} className="h-8 px-2.5 text-[11px]" onClick={() => setCollection('classic')}>
                  Classic ({platforms.filter((p) => p.collection === 'classic').length})
                </Button>
              </div>
            </div>
          </div>
        </section>

        {view === 'office' ? (
          <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[minmax(0,1.6fr)_minmax(320px,1fr)]">
            {/* Photoreal-inspired 3D Architectural Floorplan matching the exact 4-room blueprint */}
            <section className="flex min-h-0 flex-col overflow-hidden rounded-2xl border bg-[#0e1422] p-3 shadow-xl">
              <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-sky-400" />New Curated</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-400" />Classic Archive</span>
                </div>
                <span className="text-slate-400">Tap any glowing workstation</span>
              </div>

              <div className="min-h-0 flex-1">
                <CyberOffice3D
                  activeStation={activeStation}
                  onSelectStation={selectStation}
                  stationMeta={stationMeta}
                />
              </div>

              {/* Quick Station Selector Pills */}
              <div className="mt-2 flex shrink-0 flex-wrap gap-1.5">
                {stations.filter(isVisible).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => selectStation(s.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
                      activeStation === s.id
                        ? 'border-white/40 bg-white/15 text-white'
                        : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                    {s.shortLabel}
                    <span className="text-[10px] opacity-65">({countFor(s.id)})</span>
                  </button>
                ))}
              </div>
            </section>

            {/* Right Station Inspector Panel (Desktop always visible) */}
            <aside className="hidden min-h-0 flex-col overflow-hidden rounded-2xl border bg-card lg:flex">
              <div className="border-b p-4">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={selectedStation.collection === 'curated' ? 'default' : 'secondary'} className="text-[10px]">
                    {selectedStation.collection === 'curated' ? 'New Curated Free' : 'Classic Archive'}
                  </Badge>
                  <span className="text-[11px] text-muted-foreground">{selectedStation.room}</span>
                </div>
                <div className="mt-2.5 flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-950" style={{ background: selectedStation.color }}>
                    <selectedStation.icon className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-bold">{selectedStation.label}</h2>
                    <p className="text-[11px] text-muted-foreground">{selectedStation.blurb}</p>
                  </div>
                </div>
              </div>
              <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
                {selectedItems.map((item) => (
                  <a
                    key={item.title}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group block rounded-xl border bg-background/70 p-3 transition hover:border-primary/50 hover:bg-accent/40"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-xs font-semibold">{item.title}</span>
                          {item.featured && <Badge variant="outline" className="h-4 px-1 text-[9px]">Top</Badge>}
                        </div>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">{item.desc}</p>
                      </div>
                      <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground transition group-hover:text-primary" />
                    </div>
                  </a>
                ))}
              </div>
            </aside>
          </div>
        ) : (
          /* Organized Directory View */
          <section className="space-y-4">
            <div className="max-w-md">
              <BeamSearch
                value={query}
                onChange={setQuery}
                placeholder="Search platforms, categories…"
              />
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredList.map((item) => (
                <a
                  key={item.title}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group rounded-xl border bg-card p-3.5 transition hover:border-primary/40 hover:shadow-md"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={item.collection === 'curated' ? 'default' : 'secondary'} className="text-[10px]">
                      {item.collection === 'curated' ? 'Curated' : 'Classic'}
                    </Badge>
                    <ExternalLink className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary" />
                  </div>
                  <h3 className="mt-2 text-sm font-semibold">{item.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{item.desc}</p>
                </a>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Mobile Station Drawer/Modal */}
      {mobileModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-end justify-center bg-black/70 p-2 backdrop-blur-sm lg:hidden" onClick={() => setMobileModalOpen(false)}>
          <div className="max-h-[82vh] w-full overflow-hidden rounded-2xl border bg-card shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-2 border-b p-4">
              <div>
                <Badge variant={selectedStation.collection === 'curated' ? 'default' : 'secondary'} className="text-[10px]">
                  {selectedStation.collection === 'curated' ? 'New Curated Free' : 'Classic Archive'}
                </Badge>
                <h2 className="mt-1.5 text-sm font-bold">{selectedStation.label}</h2>
                <p className="text-[11px] text-muted-foreground">{selectedStation.blurb}</p>
              </div>
              <button onClick={() => setMobileModalOpen(false)} className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[60vh] space-y-2 overflow-y-auto p-3">
              {selectedItems.map((item) => (
                <a
                  key={item.title}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-start justify-between gap-2 rounded-xl border bg-background p-3"
                >
                  <div>
                    <div className="text-xs font-semibold">{item.title}</div>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{item.desc}</p>
                  </div>
                  <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
