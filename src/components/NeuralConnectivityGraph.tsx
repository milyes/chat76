import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Activity, Zap, Cpu, RefreshCw, Radio } from 'lucide-react';

interface NodeDatum extends d3.SimulationNodeDatum {
  id: string;
  group: number;
  label: string;
  size: number;
  activity: number;
}

interface LinkDatum extends d3.SimulationLinkDatum<NodeDatum> {
  source: string | NodeDatum;
  target: string | NodeDatum;
  value: number;
  speed: number;
}

export interface NeuralConnectivityGraphProps {
  latencyMs?: number;
  tokensPerSec?: number;
  isStreaming?: boolean;
  language?: 'FR' | 'EN';
  className?: string;
}

export const NeuralConnectivityGraph: React.FC<NeuralConnectivityGraphProps> = ({
  latencyMs = 42,
  tokensPerSec = 75,
  isStreaming = false,
  language = 'FR',
  className = ''
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [selectedNode, setSelectedNode] = useState<string | null>('Z-PUCE-CORE');
  const [synapseCount, setSynapseCount] = useState(38);
  const [activePackets, setActivePackets] = useState(12);

  // Derive dynamic visualization parameters from latency and token speed
  const clampedLatency = Math.max(8, Math.min(600, latencyMs || 35));
  const clampedSpeed = Math.max(10, Math.min(180, tokensPerSec || 65));

  // Pulse rate and link glow scale with speed and latency
  const pulseSpeed = Math.max(0.5, clampedSpeed / 40);
  const glowIntensity = Math.min(1, Math.max(0.3, 1 - (clampedLatency - 20) / 400));

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 280;
    const height = 180;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // Definitions: Gradients and filters for cyberpunk glow
    const defs = svg.append('defs');

    // Glow filter
    const filter = defs.append('filter')
      .attr('id', 'neural-glow')
      .attr('x', '-50%')
      .attr('y', '-50%')
      .attr('width', '200%')
      .attr('height', '200%');

    filter.append('feGaussianBlur')
      .attr('stdDeviation', '3.5')
      .attr('result', 'coloredBlur');

    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Cyberpunk Gradients
    const orangeGradient = defs.append('linearGradient')
      .attr('id', 'orange-pulse')
      .attr('x1', '0%').attr('y1', '0%')
      .attr('x2', '100%').attr('y2', '100%');
    orangeGradient.append('stop').attr('offset', '0%').attr('stop-color', '#fb923c');
    orangeGradient.append('stop').attr('offset', '100%').attr('stop-color', '#ea580c');

    const cyanGradient = defs.append('linearGradient')
      .attr('id', 'cyan-pulse')
      .attr('x1', '0%').attr('y1', '0%')
      .attr('x2', '100%').attr('y2', '100%');
    cyanGradient.append('stop').attr('offset', '0%').attr('stop-color', '#38bdf8');
    cyanGradient.append('stop').attr('offset', '100%').attr('stop-color', '#0284c7');

    // Neural Nodes Topology
    const nodes: NodeDatum[] = [
      { id: 'Z-PUCE-CORE', group: 1, label: 'Z-PUCE', size: 14, activity: 0.95 },
      { id: 'SYNAPSE-ALPHA', group: 2, label: 'SYN-α', size: 8, activity: 0.8 },
      { id: 'SYNAPSE-BETA', group: 2, label: 'SYN-β', size: 8, activity: 0.75 },
      { id: 'SYNAPSE-GAMMA', group: 2, label: 'SYN-γ', size: 9, activity: 0.85 },
      { id: 'GATEWAY-SSRF', group: 3, label: 'GATEWAY', size: 7, activity: 0.6 },
      { id: 'IMAGEN-V9', group: 4, label: 'IMAGEN', size: 10, activity: 0.9 },
      { id: 'VEO-VIDEO', group: 4, label: 'VEO-V9', size: 10, activity: 0.85 },
      { id: 'TENSOR-MEM', group: 5, label: 'VRAM', size: 8, activity: 0.7 },
      { id: 'DNS-PINNING', group: 3, label: 'DNS-PIN', size: 6, activity: 0.55 },
      { id: 'NETSECURE-KEY', group: 5, label: 'SECURE', size: 7, activity: 0.65 },
      { id: 'BUFFER-STREAM', group: 2, label: 'STREAM', size: 8, activity: 0.8 },
    ];

    // Synaptic Links
    const links: LinkDatum[] = [
      { source: 'Z-PUCE-CORE', target: 'SYNAPSE-ALPHA', value: 3, speed: 1.8 },
      { source: 'Z-PUCE-CORE', target: 'SYNAPSE-BETA', value: 3, speed: 1.5 },
      { source: 'Z-PUCE-CORE', target: 'SYNAPSE-GAMMA', value: 4, speed: 2.2 },
      { source: 'Z-PUCE-CORE', target: 'IMAGEN-V9', value: 3.5, speed: 2.0 },
      { source: 'Z-PUCE-CORE', target: 'VEO-VIDEO', value: 3.5, speed: 1.9 },
      { source: 'SYNAPSE-ALPHA', target: 'GATEWAY-SSRF', value: 2, speed: 1.2 },
      { source: 'SYNAPSE-BETA', target: 'TENSOR-MEM', value: 2.5, speed: 1.4 },
      { source: 'SYNAPSE-GAMMA', target: 'BUFFER-STREAM', value: 3, speed: 2.1 },
      { source: 'GATEWAY-SSRF', target: 'DNS-PINNING', value: 1.5, speed: 1.0 },
      { source: 'TENSOR-MEM', target: 'NETSECURE-KEY', value: 1.8, speed: 1.1 },
      { source: 'IMAGEN-V9', target: 'TENSOR-MEM', value: 2.5, speed: 1.6 },
      { source: 'VEO-VIDEO', target: 'BUFFER-STREAM', value: 2.8, speed: 1.7 },
      { source: 'SYNAPSE-ALPHA', target: 'SYNAPSE-BETA', value: 1.5, speed: 1.3 },
      { source: 'SYNAPSE-BETA', target: 'SYNAPSE-GAMMA', value: 1.8, speed: 1.4 },
    ];

    setSynapseCount(links.length * 3);
    setActivePackets(Math.round(clampedSpeed / 6));

    // Force Simulation
    const simulation = d3.forceSimulation<NodeDatum>(nodes)
      .force('link', d3.forceLink<NodeDatum, LinkDatum>(links).id((d) => d.id).distance(45))
      .force('charge', d3.forceManyBody().strength(-90))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius((d: any) => d.size + 4));

    // Draw Links
    const linkGroup = svg.append('g').attr('class', 'links');
    const link = linkGroup
      .selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('stroke', (d) => {
        return d.speed > 1.8 ? '#f97316' : '#38bdf8';
      })
      .attr('stroke-opacity', glowIntensity * 0.75)
      .attr('stroke-width', (d) => Math.max(1, d.value * (isStreaming ? 1.4 : 1)))
      .attr('stroke-dasharray', isStreaming ? '4,2' : 'none');

    // Synaptic Particle Packets travelling along edges
    const particleGroup = svg.append('g').attr('class', 'particles');
    const particleCount = Math.min(18, Math.max(6, Math.round(clampedSpeed / 8)));
    const particleData = Array.from({ length: particleCount }, (_, i) => ({
      linkIndex: i % links.length,
      progress: (i / particleCount),
      color: i % 2 === 0 ? '#fdba74' : '#67e8f9'
    }));

    const particles = particleGroup
      .selectAll('circle')
      .data(particleData)
      .enter()
      .append('circle')
      .attr('r', 2)
      .attr('fill', (d) => d.color)
      .attr('filter', 'url(#neural-glow)');

    // Draw Nodes
    const nodeGroup = svg.append('g').attr('class', 'nodes');
    const node = nodeGroup
      .selectAll('g')
      .data(nodes)
      .enter()
      .append('g')
      .attr('cursor', 'pointer')
      .on('click', (_, d) => setSelectedNode(d.id));

    // Outer Halo Circle
    node.append('circle')
      .attr('r', (d) => d.size + 3)
      .attr('fill', 'none')
      .attr('stroke', (d) => (d.group === 1 ? '#f97316' : d.group === 4 ? '#ec4899' : '#06b6d4'))
      .attr('stroke-width', 1)
      .attr('stroke-opacity', 0.4)
      .attr('stroke-dasharray', '2,2');

    // Main Node Circle
    node.append('circle')
      .attr('r', (d) => d.size)
      .attr('fill', (d) => {
        if (d.group === 1) return 'url(#orange-pulse)';
        if (d.group === 4) return '#f43f5e';
        if (d.group === 3) return '#10b981';
        return 'url(#cyan-pulse)';
      })
      .attr('stroke', '#ffffff')
      .attr('stroke-width', (d) => (d.id === selectedNode ? 2.5 : 1))
      .attr('filter', 'url(#neural-glow)');

    // Node Labels
    node.append('text')
      .text((d) => d.label)
      .attr('dy', (d) => d.size + 9)
      .attr('text-anchor', 'middle')
      .attr('font-size', '7.5px')
      .attr('font-family', 'monospace')
      .attr('font-weight', 'bold')
      .attr('fill', '#fed7aa');

    // Drag behavior
    const drag = d3.drag<SVGGElement, NodeDatum>()
      .on('start', (event, d) => {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on('drag', (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on('end', (event, d) => {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });

    node.call(drag as any);

    // Simulation Tick & Particle Animation Loop
    let particleProgress = 0;
    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      node.attr('transform', (d) => `translate(${d.x},${d.y})`);

      // Update particle positions
      particleProgress += (0.015 * pulseSpeed);
      if (particleProgress > 1) particleProgress = 0;

      particles.each(function (d, i) {
        const lnk: any = links[d.linkIndex];
        if (lnk && lnk.source.x !== undefined && lnk.target.x !== undefined) {
          const t = ((d.progress + particleProgress) % 1);
          const x = lnk.source.x + (lnk.target.x - lnk.source.x) * t;
          const y = lnk.source.y + (lnk.target.y - lnk.source.y) * t;
          d3.select(this).attr('cx', x).attr('cy', y);
        }
      });
    });

    return () => {
      simulation.stop();
    };
  }, [clampedLatency, clampedSpeed, isStreaming, selectedNode]);

  return (
    <div className={`rounded-2xl bg-gradient-to-b from-[#140804]/95 via-[#0b0402]/98 to-[#050201] border border-orange-500/40 p-3 font-mono shadow-[0_0_25px_rgba(234,88,12,0.2)] text-orange-200 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-orange-500/20">
        <div className="flex items-center gap-1.5 text-xs font-bold text-orange-300">
          <Activity className="w-3.5 h-3.5 text-orange-400 animate-pulse" />
          <span className="tracking-wider uppercase">
            {language === 'FR' ? 'CONNECTIVITÉ NEURALE (D3)' : 'NEURAL CONNECTIVITY (D3)'}
          </span>
        </div>
        <div className="flex items-center gap-1 text-[10px] text-emerald-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
          <span>SYNC D3.js</span>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="relative w-full h-[180px] bg-black/60 rounded-xl overflow-hidden border border-orange-500/20 flex items-center justify-center">
        <svg
          ref={svgRef}
          viewBox="0 0 280 180"
          className="w-full h-full"
        />

        {/* Live Badge Overlay */}
        <div className="absolute bottom-1.5 left-2 text-[9px] bg-black/70 px-2 py-0.5 rounded border border-orange-500/30 text-amber-300/90 flex items-center gap-1">
          <Radio className="w-2.5 h-2.5 text-orange-400 animate-pulse" />
          <span>{selectedNode || 'Z-PUCE'}</span>
        </div>

        <div className="absolute top-1.5 right-2 text-[9px] bg-black/70 px-1.5 py-0.5 rounded border border-cyan-500/30 text-cyan-300 font-mono">
          {clampedSpeed.toFixed(0)} tok/s
        </div>
      </div>

      {/* Metrics Row reacting to API Latency & Streaming speed */}
      <div className="grid grid-cols-3 gap-2 mt-2.5 text-center text-[10px]">
        <div className="p-1.5 rounded-lg bg-white/5 border border-white/5">
          <div className="text-white/40 uppercase text-[8px]">{language === 'FR' ? 'Latence' : 'Latency'}</div>
          <div className={`font-bold font-mono text-xs ${clampedLatency < 60 ? 'text-emerald-300' : clampedLatency < 200 ? 'text-amber-300' : 'text-red-400'}`}>
            {clampedLatency} ms
          </div>
        </div>

        <div className="p-1.5 rounded-lg bg-white/5 border border-white/5">
          <div className="text-white/40 uppercase text-[8px]">{language === 'FR' ? 'Flux Vitesse' : 'Flux Speed'}</div>
          <div className="font-bold font-mono text-xs text-cyan-300">
            {clampedSpeed} <span className="text-[8px]">t/s</span>
          </div>
        </div>

        <div className="p-1.5 rounded-lg bg-white/5 border border-white/5">
          <div className="text-white/40 uppercase text-[8px]">{language === 'FR' ? 'Synapses' : 'Synapses'}</div>
          <div className="font-bold font-mono text-xs text-orange-400">
            {synapseCount} n-links
          </div>
        </div>
      </div>
    </div>
  );
};
