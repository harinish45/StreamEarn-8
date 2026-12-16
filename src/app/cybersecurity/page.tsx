'use client';

import { useMemo, useState } from 'react';
import {
  Bot,
  Box,
  Bug,
  ExternalLink,
  LayoutList,
  LockKeyhole,
  Monitor,
  Search,
  Server,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Users,
  X,
} from 'lucide-react';
import { Header } from '@/components/header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type GroupId = 'blue-curated' | 'ai-curated' | 'web-curated' | 'classic-blue' | 'classic-cloud' | 'classic-offense';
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
  collection: Collection;
  accent: string;
  ring: string;
  icon: typeof ShieldCheck;
  blurb: string;
  analysts: number;
};

const stations: Station[] = [
  {
    id: 'blue-curated',
    label: 'Blue Team, SOC & Defense Desk',
    shortLabel: 'SOC Desk',
    collection: 'curated',
    accent: 'from-sky-500 to-blue-700',
    ring: 'border-sky-400/60',
    icon: ShieldCheck,
    blurb: 'Free defensive investigations, SOC alert triage, and incident response.',
    analysts: 2,
  },
  {
    id: 'ai-curated',
    label: 'AI / LLM Red Teaming Lab',
    shortLabel: 'AI Lab',
    collection: 'curated',
    accent: 'from-violet-500 to-fuchsia-600',
    ring: 'border-violet-400/60',
    icon: Bot,
    blurb: 'Prompt injection, guardrail bypass, agentic AI CTFs, and local LLM labs.',
    analysts: 2,
  },
  {
    id: 'web-curated',
    label: 'Web, Offensive & Foundations PC',
    shortLabel: 'Web PC',
    collection: 'curated',
    accent: 'from-emerald-500 to-teal-600',
    ring: 'border-emerald-400/60',
    icon: Terminal,
    blurb: 'Web LLM attacks, free TryHackMe paths, and Linux/crypto wargames.',
    analysts: 1,
  },
  {
    id: 'classic-blue',
    label: 'Classic Briefing & Threat Intel',
    shortLabel: 'Intel Table',
    collection: 'classic',
    accent: 'from-amber-500 to-orange-600',
    ring: 'border-amber-400/60',
    icon: Users,
    blurb: 'ATT&CK matrices, PCAP forensics, monitoring distros, and advisories.',
    analysts: 2,
  },
  {
    id: 'classic-cloud',
    label: 'Server Rack: Cloud & Binary',
    shortLabel: 'Server Rack',
    collection: 'classic',
    accent: 'from-cyan-500 to-indigo-600',
    ring: 'border-cyan-400/60',
    icon: Server,
    blurb: 'AWS/K8s goat labs, binary exploitation, and reverse engineering.',
    analysts: 1,
  },
  {
    id: 'classic-offense',
    label: 'Reception: CTFs, AppSec & Bounties',
    shortLabel: 'CTF & Bounty',
    collection: 'classic',
    accent: 'from-rose-500 to-red-600',
    ring: 'border-rose-400/60',
    icon: Bug,
    blurb: 'Classic bug bounty platforms, vulnerable apps, and CTF archives.',
    analysts: 1,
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
  const [collection, setCollection] = useState<'all' | Collection>('curated');
  const [query, setQuery] = useState('');
  const [activeStation, setActiveStation] = useState<GroupId | null>(null);

  const countFor = (id: GroupId) => platforms.filter((p) => p.station === id).length;
  const selectedStation = stations.find((s) => s.id === activeStation) || null;
  const selectedItems = useMemo(
    () =>
      activeStation
        ? platforms.filter((p) => p.station === activeStation)
        : [],
    [activeStation],
  );

  const filteredList = useMemo(() => {
    const q = query.trim().toLowerCase();
    return platforms.filter(
      (p) =>
        (collection === 'all' || p.collection === collection) &&
        (!q || `${p.title} ${p.desc} ${p.category}`.toLowerCase().includes(q)),
    );
  }, [collection, query]);

  return (
    <>
      <Header showSidebarTrigger />
      <main className="mx-auto w-full max-w-[1440px] space-y-4 px-3 pb-16 pt-3 sm:px-5 lg:px-7">
        {/* Compact Hero */}
        <section className="rounded-2xl border bg-card p-4 sm:p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">
                <ShieldCheck className="h-3.5 w-3.5" />
                Cybersecurity 3D Workspace
              </div>
              <h1 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">Tap any workstation to launch labs</h1>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Your new curated free platforms and classic archive are organized separately across the 3D office floorplan.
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
                <Button size="sm" variant={collection === 'curated' ? 'secondary' : 'ghost'} className="h-8 px-2.5 text-[11px]" onClick={() => setCollection('curated')}>
                  New Curated ({platforms.filter((p) => p.collection === 'curated').length})
                </Button>
                <Button size="sm" variant={collection === 'classic' ? 'secondary' : 'ghost'} className="h-8 px-2.5 text-[11px]" onClick={() => setCollection('classic')}>
                  Classic ({platforms.filter((p) => p.collection === 'classic').length})
                </Button>
                <Button size="sm" variant={collection === 'all' ? 'secondary' : 'ghost'} className="h-8 px-2.5 text-[11px]" onClick={() => setCollection('all')}>
                  All
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive 3D Floorplan Office */}
        {view === 'office' ? (
          <section className="overflow-hidden rounded-2xl border bg-[#0c101a] p-3 sm:p-6">
            <style>{`
              @keyframes se-analyst-pulse {
                0%, 100% { transform: scale(1); opacity: 0.9; }
                50% { transform: scale(1.18); opacity: 1; }
              }
              .se-3d-floor {
                perspective: 1100px;
              }
              .se-3d-plan {
                transform: rotateX(12deg);
                transform-style: preserve-3d;
                box-shadow: 0 28px 65px rgba(0,0,0,0.55), 0 0 0 1px rgba(148,163,184,0.2);
                transition: transform 280ms ease;
              }
              .se-analyst-dot {
                animation: se-analyst-pulse 2.2s ease-in-out infinite;
              }
              @media (max-width: 768px) {
                .se-3d-plan { transform: none; }
              }
              @media (prefers-reduced-motion: reduce) {
                .se-analyst-dot { animation: none; }
                .se-3d-plan { transform: none; }
              }
            `}</style>

            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
              <span className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
                Live analysts working · click any glowing computer to open its platforms
              </span>
              <span className="font-mono text-[10px] text-slate-400">6 workstations · {platforms.length} free platforms</span>
            </div>

            <div className="se-3d-floor py-2">
              <div className="se-3d-plan mx-auto grid max-w-5xl grid-cols-1 gap-3 rounded-2xl border-[6px] border-slate-700 bg-slate-800/90 p-3 md:grid-cols-12 md:grid-rows-2">
                {/* Top-Left: Executive Blue Team Wood Room (matches floorplan) */}
                <div className="relative rounded-xl border-2 border-slate-600/80 bg-[linear-gradient(135deg,#7c5b3e_0%,#5c422c_55%,#6b4e35_100%)] p-4 md:col-span-5">
                  <div className="text-[10px] font-semibold uppercase tracking-widest text-amber-100/80">Blue Team Wing · Curated</div>
                  <WorkstationCard station={stations[0]} count={countFor('blue-curated')} active={activeStation === 'blue-curated'} onSelect={() => setActiveStation('blue-curated')} dimmed={collection === 'classic'} />
                </div>

                {/* Top-Center: Round Briefing Table (Classic Intel) */}
                <div className="relative flex flex-col justify-between rounded-xl border-2 border-slate-600/80 bg-[linear-gradient(135deg,#6e5038_0%,#513a27_100%)] p-4 md:col-span-4">
                  <div className="text-[10px] font-semibold uppercase tracking-widest text-amber-100/80">Briefing Table · Classic</div>
                  <WorkstationCard station={stations[3]} count={countFor('classic-blue')} active={activeStation === 'classic-blue'} onSelect={() => setActiveStation('classic-blue')} dimmed={collection === 'curated'} round />
                </div>

                {/* Top-Right: Server Rack Room (Classic Cloud & Binary) */}
                <div className="relative rounded-xl border-2 border-slate-600/80 bg-[linear-gradient(180deg,#1e293b_0%,#0f172a_100%)] p-4 md:col-span-3">
                  <div className="text-[10px] font-semibold uppercase tracking-widest text-cyan-200/80">Server Room · Classic</div>
                  <WorkstationCard station={stations[4]} count={countFor('classic-cloud')} active={activeStation === 'classic-cloud'} onSelect={() => setActiveStation('classic-cloud')} dimmed={collection === 'curated'} />
                </div>

                {/* Bottom-Left: Gray Carpet AI & Web Lab (2 white desks matching floorplan) */}
                <div className="relative rounded-xl border-2 border-slate-500/70 bg-[linear-gradient(135deg,#94a3b8_0%,#64748b_100%)] p-4 md:col-span-6">
                  <div className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-900">AI &amp; Web Lab · Curated</div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <WorkstationCard station={stations[1]} count={countFor('ai-curated')} active={activeStation === 'ai-curated'} onSelect={() => setActiveStation('ai-curated')} dimmed={collection === 'classic'} lightDesk />
                    <WorkstationCard station={stations[2]} count={countFor('web-curated')} active={activeStation === 'web-curated'} onSelect={() => setActiveStation('web-curated')} dimmed={collection === 'classic'} lightDesk />
                  </div>
                </div>

                {/* Bottom-Right: Reception & Classic Offensive Lounge */}
                <div className="relative rounded-xl border-2 border-slate-600/80 bg-[linear-gradient(135deg,#78593e_0%,#4e3824_100%)] p-4 md:col-span-6">
                  <div className="text-[10px] font-semibold uppercase tracking-widest text-amber-100/80">Operations Lounge · Classic</div>
                  <WorkstationCard station={stations[5]} count={countFor('classic-offense')} active={activeStation === 'classic-offense'} onSelect={() => setActiveStation('classic-offense')} dimmed={collection === 'curated'} />
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section className="space-y-4">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search platforms or categories…" className="h-9 pl-9 text-xs" />
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredList.map((p) => (
                <article key={p.title} className="flex flex-col justify-between rounded-xl border bg-card p-3 transition hover:border-primary/40">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={p.collection === 'curated' ? 'default' : 'secondary'} className="px-1.5 py-0 text-[9px]">
                        {p.collection === 'curated' ? 'New' : 'Classic'}
                      </Badge>
                      <span className="text-[9px] text-muted-foreground">{p.category}</span>
                    </div>
                    <h3 className="mt-2 text-xs font-semibold">{p.title}</h3>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-muted-foreground">{p.desc}</p>
                  </div>
                  <a href={p.href} target="_blank" rel="noreferrer" className="mt-2.5 inline-flex items-center justify-center gap-1 rounded-md border px-2 py-1.5 text-[11px] font-medium hover:bg-primary hover:text-primary-foreground">
                    Open <ExternalLink className="h-3 w-3" />
                  </a>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Station Drawer / Modal when clicking a 3D Computer */}
        {selectedStation && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={() => setActiveStation(null)}>
            <div
              className="max-h-[88vh] w-full max-w-2xl overflow-auto rounded-t-2xl border bg-card shadow-2xl sm:rounded-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-card/95 px-4 py-3 backdrop-blur">
                <div className="flex items-center gap-2.5">
                  <div className={`grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br text-white ${selectedStation.accent}`}>
                    <selectedStation.icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold">{selectedStation.label}</h2>
                    <p className="text-[11px] text-muted-foreground">
                      {selectedStation.collection === 'curated' ? 'Your curated free platforms' : 'Classic StreamEarn platforms'} · {selectedItems.length} labs
                    </p>
                  </div>
                </div>
                <button onClick={() => setActiveStation(null)} className="rounded-lg p-2 hover:bg-muted" aria-label="Close workstation">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid gap-2.5 p-4 sm:grid-cols-2">
                {selectedItems.map((item) => (
                  <a
                    key={item.title}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex flex-col justify-between rounded-xl border bg-background p-3 transition hover:border-primary/50 hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-medium text-muted-foreground">{item.category}</span>
                        {item.featured && <Badge className="px-1.5 py-0 text-[9px]">Top</Badge>}
                      </div>
                      <h3 className="mt-1 text-xs font-semibold group-hover:text-primary">{item.title}</h3>
                      <p className="mt-1 text-[11px] leading-4 text-muted-foreground">{item.desc}</p>
                    </div>
                    <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium text-primary">
                      Open platform <ExternalLink className="h-3 w-3" />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

function WorkstationCard({
  station,
  count,
  active,
  onSelect,
  dimmed,
  round = false,
  lightDesk = false,
}: {
  station: Station;
  count: number;
  active: boolean;
  onSelect: () => void;
  dimmed: boolean;
  round?: boolean;
  lightDesk?: boolean;
}) {
  const Icon = station.icon;
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group mt-2 flex w-full flex-col justify-between border-2 p-3 text-left transition duration-200 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(0,0,0,0.4)] ${
        round ? 'rounded-full px-5 py-4 text-center' : 'rounded-xl'
      } ${
        lightDesk
          ? 'border-white/80 bg-white/95 text-slate-900 shadow-lg'
          : 'border-slate-300/20 bg-slate-900/90 text-white shadow-xl'
      } ${active ? `ring-2 ring-primary ${station.ring}` : ''} ${dimmed ? 'opacity-45 hover:opacity-100' : 'opacity-100'}`}
    >
      <div className={`flex items-center gap-2 ${round ? 'justify-center' : 'justify-between'}`}>
        <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br text-white shadow ${station.accent}`}>
          <Monitor className="h-4 w-4" />
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-semibold text-emerald-500">
          <span className="se-analyst-dot h-1.5 w-1.5 rounded-full bg-emerald-500" />
          {station.analysts} active
        </span>
      </div>
      <div className="mt-2.5">
        <div className="flex items-center gap-1.5 text-xs font-bold leading-snug">
          <Icon className="h-3.5 w-3.5 shrink-0 opacity-75" />
          <span className="truncate">{station.shortLabel}</span>
        </div>
        <p className={`mt-1 line-clamp-2 text-[10px] leading-3.5 ${lightDesk ? 'text-slate-600' : 'text-slate-300'}`}>
          {station.blurb}
        </p>
      </div>
      <div className={`mt-2.5 flex items-center text-[10px] font-semibold ${round ? 'justify-center gap-2' : 'justify-between'}`}>
        <span className="text-primary">{count} platforms</span>
        <span className="opacity-70 group-hover:opacity-100">Tap PC →</span>
      </div>
    </button>
  );
}
