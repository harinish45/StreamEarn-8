'use client';

import { useMemo, useState } from 'react';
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

  return (
    <>
      <Header showSidebarTrigger />
      <main className="mx-auto w-full max-w-[1480px] space-y-4 px-3 pb-16 pt-3 sm:px-5 lg:px-7">
        {/* Compact Header */}
        <section className="rounded-2xl border bg-card p-4 sm:p-5">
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
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(340px,1fr)]">
            {/* Photoreal-inspired 3D Architectural Floorplan matching the exact 4-room blueprint */}
            <section className="overflow-hidden rounded-2xl border bg-[#0e1422] p-3 shadow-xl sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-sky-400" />New Curated</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-400" />Classic Archive</span>
                </div>
                <span className="text-slate-400">Tap any glowing workstation</span>
              </div>

              <div className="relative mx-auto w-full overflow-hidden rounded-xl bg-gradient-to-b from-slate-200 to-slate-300 p-2 shadow-inner sm:p-4">
                <svg
                  viewBox="0 0 1000 660"
                  className="h-auto w-full select-none drop-shadow-[0_18px_36px_rgba(15,23,42,0.45)]"
                  role="img"
                  aria-label="Interactive 3D architectural cybersecurity office floorplan"
                >
                  <defs>
                    {/* Oak hardwood plank pattern */}
                    <pattern id="wood" width="60" height="24" patternUnits="userSpaceOnUse">
                      <rect width="60" height="24" fill="#c79f72" />
                      <line x1="0" y1="0" x2="60" y2="0" stroke="#b0875a" strokeWidth="1" />
                      <line x1="0" y1="12" x2="60" y2="12" stroke="#b0875a" strokeWidth="1" />
                      <line x1="30" y1="0" x2="30" y2="12" stroke="#a67c50" strokeWidth="1" />
                      <line x1="12" y1="12" x2="12" y2="24" stroke="#a67c50" strokeWidth="1" />
                      <rect x="0" y="0" width="30" height="12" fill="#d3ad80" opacity="0.32" />
                      <rect x="12" y="12" width="48" height="12" fill="#bb9163" opacity="0.28" />
                    </pattern>
                    {/* Carpet grain */}
                    <pattern id="carpet" width="12" height="12" patternUnits="userSpaceOnUse">
                      <rect width="12" height="12" fill="#cfd6dd" />
                      <circle cx="3" cy="3" r="0.8" fill="#bac3cd" />
                      <circle cx="9" cy="9" r="0.8" fill="#e1e6ec" />
                    </pattern>
                    {/* Concrete server room */}
                    <linearGradient id="serverFloor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#d1d5db" />
                      <stop offset="100%" stopColor="#b8bec7" />
                    </linearGradient>
                    {/* Wall bevel */}
                    <linearGradient id="wallTop" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#3b4f82" />
                      <stop offset="100%" stopColor="#2c3e6b" />
                    </linearGradient>
                    {/* Sunset painting */}
                    <linearGradient id="sunsetArt" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#f97316" />
                      <stop offset="50%" stopColor="#ec4899" />
                      <stop offset="100%" stopColor="#3b82f6" />
                    </linearGradient>
                    {/* Blue abstract art */}
                    <linearGradient id="blueArt" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#1e3a8a" />
                      <stop offset="55%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#e11d48" />
                    </linearGradient>
                    {/* Ambient shadow */}
                    <filter id="drop" x="-20%" y="-20%" width="140%" height="140%">
                      <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#0f172a" floodOpacity="0.32" />
                    </filter>
                    <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
                      <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#38bdf8" floodOpacity="0.7" />
                    </filter>
                  </defs>

                  {/* 3D Base Extrusion */}
                  <rect x="24" y="24" width="952" height="624" rx="8" fill="#1e293b" opacity="0.35" />

                  {/* Floor Rooms */}
                  {/* Top-Left: Executive SOC Office (wood) */}
                  <rect x="34" y="34" width="690" height="300" fill="url(#wood)" />
                  {/* Top-Right: Server Room Corridor (concrete) */}
                  <rect x="738" y="34" width="228" height="300" fill="url(#serverFloor)" />
                  {/* Bottom-Left: AI & Web Lab (carpet) */}
                  <rect x="34" y="348" width="510" height="278" fill="url(#carpet)" />
                  {/* Bottom-Right: Reception & Lobby (wood) */}
                  <rect x="558" y="348" width="408" height="278" fill="url(#wood)" />

                  {/* Subtle interior wall shadows */}
                  <rect x="34" y="34" width="690" height="18" fill="#0f172a" opacity="0.16" />
                  <rect x="34" y="34" width="18" height="300" fill="#0f172a" opacity="0.12" />
                  <rect x="34" y="348" width="510" height="18" fill="#0f172a" opacity="0.16" />
                  <rect x="558" y="348" width="408" height="18" fill="#0f172a" opacity="0.16" />

                  {/* Exterior & Partition Slate-Blue Architectural Walls */}
                  <g fill="url(#wallTop)">
                    {/* Outer top, left, bottom, right */}
                    <rect x="22" y="22" width="956" height="16" rx="2" />
                    <rect x="22" y="622" width="956" height="16" rx="2" />
                    <rect x="22" y="22" width="16" height="616" rx="2" />
                    <rect x="962" y="22" width="16" height="616" rx="2" />
                    {/* Horizontal middle divider with doors to top office & server room */}
                    <rect x="22" y="334" width="570" height="16" />
                    <rect x="656" y="334" width="132" height="16" />
                    <rect x="852" y="334" width="126" height="16" />
                    {/* Vertical top divider (Office / Server Room) */}
                    <rect x="724" y="22" width="16" height="328" />
                    {/* Vertical bottom divider (Lab / Reception) */}
                    <rect x="544" y="334" width="16" height="304" />
                  </g>

                  {/* Left wall bright windows */}
                  <rect x="20" y="92" width="20" height="160" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
                  <line x1="30" y1="92" x2="30" y2="252" stroke="#cbd5e1" strokeWidth="2" />
                  <rect x="20" y="388" width="20" height="118" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
                  <line x1="30" y1="388" x2="30" y2="506" stroke="#cbd5e1" strokeWidth="2" />

                  {/* Grey doors */}
                  <rect x="592" y="336" width="64" height="12" fill="#94a3b8" />
                  <rect x="788" y="336" width="64" height="12" fill="#94a3b8" />
                  {/* Security access panel between doors */}
                  <rect x="700" y="337" width="18" height="10" rx="2" fill="#ef4444" stroke="#f8fafc" strokeWidth="1" />
                  {/* Entrance door bottom-right */}
                  <rect x="964" y="510" width="12" height="86" fill="#94a3b8" />

                  {/* Top-Left Office Decor: Credenza + Plant + TV + Sunset Painting + Bookshelf */}
                  <g filter="url(#drop)">
                    <rect x="44" y="64" width="44" height="260" rx="3" fill="#a17b54" />
                    {/* Plant */}
                    <circle cx="66" cy="94" r="20" fill="#2f6f44" />
                    <circle cx="58" cy="88" r="11" fill="#46965e" />
                    <circle cx="74" cy="100" r="10" fill="#3a824f" />
                    {/* Wall-mounted black TV screen */}
                    <rect x="172" y="38" width="122" height="16" rx="2" fill="#0f172a" />
                    {/* Sunset painting */}
                    <rect x="438" y="38" width="124" height="12" rx="1" fill="url(#sunsetArt)" />
                    {/* Tall dark walnut bookshelf */}
                    <rect x="678" y="102" width="44" height="196" rx="2" fill="#4e3d30" />
                    <line x1="684" y1="142" x2="716" y2="142" stroke="#36291f" strokeWidth="2" />
                    <line x1="684" y1="196" x2="716" y2="196" stroke="#36291f" strokeWidth="2" />
                    <line x1="684" y1="248" x2="716" y2="248" stroke="#36291f" strokeWidth="2" />
                  </g>

                  {/* Bottom-Left Lab Decor: Blue Art + White Bookshelf + Lower Cabinet with Globe */}
                  <g filter="url(#drop)">
                    <rect x="52" y="352" width="210" height="12" fill="url(#blueArt)" />
                    <rect x="272" y="352" width="60" height="36" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
                    <rect x="52" y="592" width="210" height="28" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
                    {/* Globe */}
                    <circle cx="206" cy="606" r="16" fill="#60a5fa" stroke="#e2e8f0" strokeWidth="2" />
                    <path d="M196 602c6-4 14 2 20-2M194 610c8 2 16-2 22 4" stroke="#4ade80" strokeWidth="4" fill="none" strokeLinecap="round" />
                  </g>

                  {/* Bottom-Right Lobby Decor: 2 Black Waiting Chairs + Side Table */}
                  <g filter="url(#drop)">
                    <rect x="886" y="400" width="54" height="46" rx="5" fill="#1e293b" />
                    <rect x="928" y="400" width="12" height="46" rx="2" fill="#0f172a" />
                    <rect x="886" y="458" width="54" height="46" rx="5" fill="#1e293b" />
                    <rect x="928" y="458" width="12" height="46" rx="2" fill="#0f172a" />
                    <rect x="900" y="516" width="38" height="32" rx="3" fill="#e5d5bc" />
                  </g>

                  {/* ========== INTERACTIVE STATION 1: BLUE TEAM SOC DESK (Top-Left Walnut Desk) ========== */}
                  <g
                    onClick={() => selectStation('blue-curated')}
                    className="cursor-pointer transition-opacity"
                    opacity={isVisible(stations[0]) ? 1 : 0.35}
                    filter={activeStation === 'blue-curated' ? 'url(#glow)' : 'url(#drop)'}
                  >
                    {/* 2 guest chairs + 1 executive chair */}
                    <rect x="166" y="158" width="54" height="42" rx="6" fill="#1f2937" />
                    <rect x="234" y="158" width="54" height="42" rx="6" fill="#1f2937" />
                    <circle cx="228" cy="286" r="24" fill="#1f2937" />
                    {/* Walnut executive desk */}
                    <rect x="136" y="198" width="184" height="74" rx="4" fill="#5c4636" stroke={activeStation === 'blue-curated' ? '#38bdf8' : '#3e2e23'} strokeWidth={activeStation === 'blue-curated' ? 4 : 2} />
                    {/* Angled monitor + tablet */}
                    <rect x="148" y="214" width="54" height="10" rx="2" fill="#0f172a" transform="rotate(-28 175 219)" />
                    <rect x="218" y="220" width="44" height="30" rx="3" fill="#f8fafc" stroke="#0f172a" strokeWidth="4" />
                    {/* Badge */}
                    <rect x="144" y="130" width="168" height="24" rx="12" fill="#0f172a" fillOpacity="0.9" stroke="#38bdf8" strokeWidth="1.5" />
                    <text x="228" y="146" textAnchor="middle" fill="#e0f2fe" fontSize="11.5" fontWeight="700">
                      SOC Desk · {countFor('blue-curated')} labs
                    </text>
                  </g>

                  {/* ========== INTERACTIVE STATION 2: CLASSIC INTEL ROUND TABLE (Top-Left Right Side) ========== */}
                  <g
                    onClick={() => selectStation('classic-blue')}
                    className="cursor-pointer transition-opacity"
                    opacity={isVisible(stations[3]) ? 1 : 0.35}
                    filter={activeStation === 'classic-blue' ? 'url(#glow)' : 'url(#drop)'}
                  >
                    <circle cx="520" cy="264" r="22" fill="#64748b" />
                    <circle cx="622" cy="196" r="22" fill="#64748b" />
                    <circle cx="556" cy="190" r="56" fill="#f8fafc" stroke={activeStation === 'classic-blue' ? '#fbbf24' : '#cbd5e1'} strokeWidth={activeStation === 'classic-blue' ? 4.5 : 2} />
                    {/* Coffee cups + laptop */}
                    <circle cx="536" cy="176" r="8" fill="#334155" />
                    <circle cx="578" cy="212" r="5" fill="#1e293b" />
                    <rect x="556" y="168" width="26" height="20" rx="2" fill="#e2e8f0" stroke="#94a3b8" />
                    <rect x="478" y="102" width="156" height="24" rx="12" fill="#0f172a" fillOpacity="0.9" stroke="#fbbf24" strokeWidth="1.5" />
                    <text x="556" y="118" textAnchor="middle" fill="#fef3c7" fontSize="11.5" fontWeight="700">
                      Intel Table · {countFor('classic-blue')} classic
                    </text>
                  </g>

                  {/* ========== INTERACTIVE STATION 3: SERVER RACK CORRIDOR (Top-Right) ========== */}
                  <g
                    onClick={() => selectStation('classic-cloud')}
                    className="cursor-pointer transition-opacity"
                    opacity={isVisible(stations[4]) ? 1 : 0.35}
                    filter={activeStation === 'classic-cloud' ? 'url(#glow)' : 'url(#drop)'}
                  >
                    {/* Left & right server racks */}
                    <rect x="748" y="50" width="44" height="206" rx="2" fill="#334155" stroke={activeStation === 'classic-cloud' ? '#22d3ee' : '#1e293b'} strokeWidth={activeStation === 'classic-cloud' ? 3.5 : 1.5} />
                    <rect x="908" y="50" width="44" height="206" rx="2" fill="#334155" stroke={activeStation === 'classic-cloud' ? '#22d3ee' : '#1e293b'} strokeWidth={activeStation === 'classic-cloud' ? 3.5 : 1.5} />
                    {/* LED stripes */}
                    {[72, 108, 144, 180, 216].map((y) => (
                      <g key={y}>
                        <line x1="756" y1={y} x2="784" y2={y} stroke="#475569" strokeWidth="2" />
                        <circle cx="762" cy={y - 6} r="2.5" fill="#22d3ee" />
                        <circle cx="772" cy={y - 6} r="2.5" fill="#34d399" />
                        <line x1="916" y1={y} x2="944" y2={y} stroke="#475569" strokeWidth="2" />
                        <circle cx="922" cy={y - 6} r="2.5" fill="#38bdf8" />
                        <circle cx="932" cy={y - 6} r="2.5" fill="#34d399" />
                      </g>
                    ))}
                    <rect x="768" y="274" width="164" height="24" rx="12" fill="#0f172a" fillOpacity="0.9" stroke="#22d3ee" strokeWidth="1.5" />
                    <text x="850" y="290" textAnchor="middle" fill="#cffafe" fontSize="11.5" fontWeight="700">
                      Server Room · {countFor('classic-cloud')} labs
                    </text>
                  </g>

                  {/* ========== INTERACTIVE STATION 4: AI / LLM RED TEAM LAB (Bottom-Left Upper White Desk) ========== */}
                  <g
                    onClick={() => selectStation('ai-curated')}
                    className="cursor-pointer transition-opacity"
                    opacity={isVisible(stations[1]) ? 1 : 0.35}
                    filter={activeStation === 'ai-curated' ? 'url(#glow)' : 'url(#drop)'}
                  >
                    <circle cx="144" cy="492" r="24" fill="#64748b" />
                    <rect x="88" y="424" width="166" height="58" rx="3" fill="#ffffff" stroke={activeStation === 'ai-curated' ? '#a78bfa' : '#cbd5e1'} strokeWidth={activeStation === 'ai-curated' ? 4 : 2} />
                    {/* White partition wing */}
                    <rect x="242" y="400" width="12" height="106" rx="2" fill="#e2e8f0" stroke="#94a3b8" />
                    {/* Laptop */}
                    <g transform="rotate(-18 148 450)">
                      <rect x="128" y="434" width="38" height="28" rx="2" fill="#1e3a8a" stroke="#94a3b8" strokeWidth="2" />
                      <rect x="128" y="454" width="38" height="10" rx="1" fill="#e2e8f0" />
                    </g>
                    <rect x="88" y="392" width="146" height="24" rx="12" fill="#0f172a" fillOpacity="0.9" stroke="#a78bfa" strokeWidth="1.5" />
                    <text x="161" y="408" textAnchor="middle" fill="#ede9fe" fontSize="11.5" fontWeight="700">
                      AI Lab PC · {countFor('ai-curated')} labs
                    </text>
                  </g>

                  {/* ========== INTERACTIVE STATION 5: WEB & OFFENSIVE PC (Bottom-Left Lower White Desk) ========== */}
                  <g
                    onClick={() => selectStation('web-curated')}
                    className="cursor-pointer transition-opacity"
                    opacity={isVisible(stations[2]) ? 1 : 0.35}
                    filter={activeStation === 'web-curated' ? 'url(#glow)' : 'url(#drop)'}
                  >
                    <circle cx="388" cy="480" r="22" fill="#64748b" />
                    <rect x="372" y="564" width="52" height="44" rx="6" fill="#2563eb" />
                    <rect x="312" y="504" width="176" height="58" rx="3" fill="#ffffff" stroke={activeStation === 'web-curated' ? '#34d399' : '#cbd5e1'} strokeWidth={activeStation === 'web-curated' ? 4 : 2} />
                    {/* Laptop */}
                    <g transform="rotate(24 416 530)">
                      <rect x="398" y="514" width="38" height="26" rx="2" fill="#0f172a" stroke="#94a3b8" strokeWidth="2" />
                      <rect x="398" y="532" width="38" height="10" rx="1" fill="#e2e8f0" />
                    </g>
                    <rect x="318" y="468" width="150" height="24" rx="12" fill="#0f172a" fillOpacity="0.9" stroke="#34d399" strokeWidth="1.5" />
                    <text x="393" y="484" textAnchor="middle" fill="#d1fae5" fontSize="11.5" fontWeight="700">
                      Web PC · {countFor('web-curated')} labs
                    </text>
                  </g>

                  {/* ========== INTERACTIVE STATION 6: RECEPTION COUNTER (Bottom-Right Curved Desk) ========== */}
                  <g
                    onClick={() => selectStation('classic-offense')}
                    className="cursor-pointer transition-opacity"
                    opacity={isVisible(stations[5]) ? 1 : 0.35}
                    filter={activeStation === 'classic-offense' ? 'url(#glow)' : 'url(#drop)'}
                  >
                    <circle cx="628" cy="566" r="22" fill="#64748b" />
                    {/* Curved light-blue reception counter */}
                    <path
                      d="M686 456 C748 486 766 548 756 618 L704 618 C712 556 694 510 648 484 Z"
                      fill="#bfdbfe"
                      stroke={activeStation === 'classic-offense' ? '#fb7185' : '#60a5fa'}
                      strokeWidth={activeStation === 'classic-offense' ? 4 : 2}
                    />
                    <rect x="646" y="422" width="174" height="24" rx="12" fill="#0f172a" fillOpacity="0.9" stroke="#fb7185" strokeWidth="1.5" />
                    <text x="733" y="438" textAnchor="middle" fill="#ffe4e6" fontSize="11.5" fontWeight="700">
                      Reception · {countFor('classic-offense')} classic
                    </text>
                  </g>
                </svg>
              </div>

              {/* Quick Station Selector Pills */}
              <div className="mt-3 flex flex-wrap gap-1.5">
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
            <aside className="hidden flex-col rounded-2xl border bg-card lg:flex">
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
              <div className="max-h-[520px] flex-1 space-y-2 overflow-y-auto p-3">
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
            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search platforms, categories…"
                className="h-9 pl-9 text-sm"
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
