import React, { useState, useEffect, useRef } from 'react';
import { 
  Terminal as TerminalIcon, 
  Cpu, 
  Layers, 
  Sparkles, 
  Activity, 
  Zap, 
  Code2, 
  Compass, 
  Sliders, 
  Play, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Send, 
  ChevronRight, 
  Github, 
  ExternalLink,
  Database,
  Globe,
  Shield,
  Command
} from 'lucide-react';

// --- TYPES & INTERFACES ---
interface TerminalLine {
  text: string;
  type: 'input' | 'output' | 'error' | 'success' | 'system';
  timestamp: string;
}

interface ProjectConfig {
  name: string;
  template: 'react' | 'next' | 'node' | 'mobile';
  database: 'supabase' | 'sqlite' | 'none';
  features: string[];
}

export default function App() {
  // --- STATE ---
  const [activeTab, setActiveTab] = useState<'dashboard' | 'architect' | 'terminal' | 'assistant'>('dashboard');
  const [systemLoad, setSystemLoad] = useState({ cpu: 12, ram: 42, network: 85, latency: 14 });
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalHistory, setTerminalHistory] = useState<TerminalLine[]>([
    { text: 'Nexus OS v4.2.0 initialized.', type: 'system', timestamp: '12:00:00' },
    { text: 'Type "help" to view available commands.', type: 'output', timestamp: '12:00:01' }
  ]);
  const [projectConfig, setProjectConfig] = useState<ProjectConfig>({
    name: 'nexus-app',
    template: 'react',
    database: 'supabase',
    features: ['tailwind', 'typescript', 'auth']
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { sender: 'bolt', text: "Hello! I'm Bolt, your expert AI assistant. I can help you architect, write, and optimize high-performance applications. What are we building today?", timestamp: '12:00' }
  ]);
  const [notifications, setNotifications] = useState<{id: number, text: string, type: 'success' | 'info'}[]>([]);

  const terminalEndRef = useRef<HTMLDivElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // --- EFFECTS ---
  // Simulate live telemetry updates
  useEffect(() => {
    const interval = setInterval(() => {
      setSystemLoad(prev => ({
        cpu: Math.max(5, Math.min(95, prev.cpu + (Math.random() * 10 - 5))),
        ram: Math.max(30, Math.min(90, prev.ram + (Math.random() * 2 - 1))),
        network: Math.max(50, Math.min(120, prev.network + (Math.random() * 16 - 8))),
        latency: Math.max(8, Math.min(45, prev.latency + (Math.random() * 4 - 2)))
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // Auto-scroll terminal & chat
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalHistory]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // --- HANDLERS ---
  const addNotification = (text: string, type: 'success' | 'info' = 'success') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, text, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  };

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!terminalInput.trim()) return;

    const cmd = terminalInput.trim().toLowerCase();
    const timestamp = new Date().toLocaleTimeString();
    const newLines: TerminalLine[] = [
      { text: `nexus@user:~$ ${terminalInput}`, type: 'input', timestamp }
    ];

    switch (cmd) {
      case 'help':
        newLines.push(
          { text: 'Available Commands:', type: 'system', timestamp },
          { text: '  system   - Display detailed system telemetry', type: 'output', timestamp },
          { text: '  analyze  - Run static analysis on current workspace', type: 'output', timestamp },
          { text: '  optimize - Trigger performance optimization sequence', type: 'output', timestamp },
          { text: '  clear    - Clear terminal screen', type: 'output', timestamp },
          { text: '  about    - Learn more about Nexus Engine', type: 'output', timestamp }
        );
        break;
      case 'system':
        newLines.push(
          { text: '--- SYSTEM TELEMETRY ---', type: 'system', timestamp },
          { text: `CPU Core Load: ${systemLoad.cpu.toFixed(1)}% (Optimal)`, type: 'output', timestamp },
          { text: `Memory Allocation: ${systemLoad.ram.toFixed(1)}% (3.4GB / 8.0GB)`, type: 'output', timestamp },
          { text: `Network Throughput: ${systemLoad.network.toFixed(1)} MB/s`, type: 'output', timestamp },
          { text: `API Gateway Latency: ${systemLoad.latency.toFixed(0)}ms`, type: 'output', timestamp },
          { text: 'Status: ALL SYSTEMS OPERATIONAL', type: 'success', timestamp }
        );
        break;
      case 'analyze':
        newLines.push(
          { text: 'Initializing workspace analysis...', type: 'system', timestamp },
          { text: 'Scanning 42 source files...', type: 'output', timestamp },
          { text: '✓ No critical vulnerabilities found.', type: 'success', timestamp },
          { text: '⚠ 2 minor dependency updates available.', type: 'error', timestamp }
        );
        break;
      case 'optimize':
        newLines.push(
          { text: 'Starting optimization sequence...', type: 'system', timestamp },
          { text: 'Compressing assets & tree-shaking modules...', type: 'output', timestamp },
          { text: 'Optimizing bundle size: Reduced by 24.3% (142KB saved)', type: 'success', timestamp }
        );
        addNotification('Workspace optimized successfully!', 'success');
        break;
      case 'clear':
        setTerminalHistory([]);
        setTerminalInput('');
        return;
      case 'about':
        newLines.push(
          { text: 'Nexus // Creative Engine v4.2.0', type: 'system', timestamp },
          { text: 'A high-performance developer workspace crafted for modern web applications.', type: 'output', timestamp },
          { text: 'Built with React, Tailwind CSS, and Lucide Icons.', type: 'output', timestamp }
        );
        break;
      default:
        newLines.push({ text: `Command not found: "${cmd}". Type "help" for options.`, type: 'error', timestamp });
    }

    setTerminalHistory(prev => [...prev, ...newLines]);
    setTerminalInput('');
  };

  const handleGenerateProject = () => {
    setIsGenerating(true);
    setGenerationStep(0);
    addNotification('Starting project generation...', 'info');

    const steps = [
      'Scaffolding project structure...',
      'Installing core dependencies...',
      'Configuring Tailwind CSS & TypeScript...',
      'Setting up Supabase client & schemas...',
      'Generating boilerplate components...',
      'Project ready!'
    ];

    const interval = setInterval(() => {
      setGenerationStep(prev => {
        if (prev < steps.length - 1) {
          return prev + 1;
        } else {
          clearInterval(interval);
          setTimeout(() => {
            setIsGenerating(false);
            addNotification('Project generated successfully!', 'success');
          }, 1000);
          return prev;
        }
      });
    }, 1200);
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput.trim();
    setChatMessages(prev => [...prev, { sender: 'user', text: userMsg, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    setChatInput('');

    // Simulate AI response
    setTimeout(() => {
      let reply = "I've analyzed your request. Let's implement a robust solution using our current stack.";
      if (userMsg.toLowerCase().includes('database') || userMsg.toLowerCase().includes('supabase')) {
        reply = "Excellent choice. Integrating Supabase gives us instant Auth, Realtime DB, and Storage. I've prepared the schema initialization script. Would you like me to apply it?";
      } else if (userMsg.toLowerCase().includes('performance') || userMsg.toLowerCase().includes('slow')) {
        reply = "To optimize performance, we should implement React.memo for heavy components, leverage dynamic imports for route-splitting, and ensure our Tailwind classes are fully tree-shaken.";
      } else if (userMsg.toLowerCase().includes('hello') || userMsg.toLowerCase().includes('hi')) {
        reply = "Hello! I'm ready to help you build something incredible. Let me know what features we should add next!";
      }

      setChatMessages(prev => [...prev, { sender: 'bolt', text: reply, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-[#171717] text-white grid-bg relative overflow-hidden flex flex-col">
      {/* Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-[#9E7FFF]/10 blur-[120px] pointer-events-none animate-pulse-slow" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-[#38bdf8]/10 blur-[120px] pointer-events-none animate-pulse-slow" />

      {/* Notification Toast */}
      <div className="fixed top-6 right-6 z-50 flex flex-col gap-3">
        {notifications.map(n => (
          <div key={n.id} className="glass-panel px-4 py-3 rounded-xl border-l-4 border-[#9E7FFF] flex items-center gap-3 shadow-2xl animate-float">
            <CheckCircle2 className="w-5 h-5 text-[#9E7FFF]" />
            <span className="text-sm font-medium">{n.text}</span>
          </div>
        ))}
      </div>

      {/* --- IMMERSIVE HEADER --- */}
      <header className="border-b border-[#2F2F2F] bg-[#171717]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#9E7FFF] to-[#38bdf8] p-[1px] flex items-center justify-center shadow-lg shadow-[#9E7FFF]/20">
                <div className="w-full h-full bg-[#171717] rounded-[11px] flex items-center justify-center">
                  <Zap className="w-6 h-6 text-[#9E7FFF] animate-pulse" />
                </div>
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-[#10b981] rounded-full border-2 border-[#171717] flex items-center justify-center">
                <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold tracking-wider text-lg bg-gradient-to-r from-white via-white to-[#A3A3A3] bg-clip-text text-transparent">NEXUS</span>
                <span className="text-xs px-2 py-0.5 rounded bg-[#9E7FFF]/10 text-[#9E7FFF] border border-[#9E7FFF]/20 font-mono">v4.2.0</span>
              </div>
              <p className="text-xs text-[#A3A3A3] font-mono">CREATIVE ENGINE // ONLINE</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-[#262626]/50 p-1.5 rounded-xl border border-[#2F2F2F]">
            <button 
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'dashboard' ? 'bg-[#9E7FFF] text-white shadow-lg shadow-[#9E7FFF]/20' : 'text-[#A3A3A3] hover:text-white hover:bg-[#262626]'}`}
            >
              <Layers className="w-4 h-4" />
              Dashboard
            </button>
            <button 
              onClick={() => setActiveTab('architect')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'architect' ? 'bg-[#9E7FFF] text-white shadow-lg shadow-[#9E7FFF]/20' : 'text-[#A3A3A3] hover:text-white hover:bg-[#262626]'}`}
            >
              <Code2 className="w-4 h-4" />
              Architect
            </button>
            <button 
              onClick={() => setActiveTab('terminal')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'terminal' ? 'bg-[#9E7FFF] text-white shadow-lg shadow-[#9E7FFF]/20' : 'text-[#A3A3A3] hover:text-white hover:bg-[#262626]'}`}
            >
              <TerminalIcon className="w-4 h-4" />
              Terminal
            </button>
            <button 
              onClick={() => setActiveTab('assistant')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'assistant' ? 'bg-[#9E7FFF] text-white shadow-lg shadow-[#9E7FFF]/20' : 'text-[#A3A3A3] hover:text-white hover:bg-[#262626]'}`}
            >
              <Sparkles className="w-4 h-4" />
              AI Assistant
            </button>
          </nav>

          {/* Quick Stats */}
          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-3 text-xs font-mono bg-[#262626]/30 px-3 py-1.5 rounded-lg border border-[#2F2F2F]">
              <span className="flex items-center gap-1.5 text-[#10b981]">
                <span className="w-2 h-2 rounded-full bg-[#10b981] animate-pulse" />
                API: {systemLoad.latency.toFixed(0)}ms
              </span>
              <span className="text-[#2F2F2F]">|</span>
              <span className="text-[#A3A3A3]">CPU: {systemLoad.cpu.toFixed(0)}%</span>
            </div>
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noreferrer"
              className="p-2.5 rounded-xl bg-[#262626] border border-[#2F2F2F] hover:border-[#9E7FFF] hover:text-[#9E7FFF] transition-all"
            >
              <Github className="w-5 h-5" />
            </a>
          </div>
        </div>
      </header>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        
        {/* Mobile Navigation */}
        <div className="md:hidden flex gap-1 bg-[#262626]/50 p-1 rounded-xl border border-[#2F2F2F] overflow-x-auto">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex-1 min-w-[90px] py-2 rounded-lg text-xs font-medium transition-all text-center ${activeTab === 'dashboard' ? 'bg-[#9E7FFF] text-white' : 'text-[#A3A3A3]'}`}
          >
            Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('architect')}
            className={`flex-1 min-w-[90px] py-2 rounded-lg text-xs font-medium transition-all text-center ${activeTab === 'architect' ? 'bg-[#9E7FFF] text-white' : 'text-[#A3A3A3]'}`}
          >
            Architect
          </button>
          <button 
            onClick={() => setActiveTab('terminal')}
            className={`flex-1 min-w-[90px] py-2 rounded-lg text-xs font-medium transition-all text-center ${activeTab === 'terminal' ? 'bg-[#9E7FFF] text-white' : 'text-[#A3A3A3]'}`}
          >
            Terminal
          </button>
          <button 
            onClick={() => setActiveTab('assistant')}
            className={`flex-1 min-w-[90px] py-2 rounded-lg text-xs font-medium transition-all text-center ${activeTab === 'assistant' ? 'bg-[#9E7FFF] text-white' : 'text-[#A3A3A3]'}`}
          >
            AI Assistant
          </button>
        </div>

        {/* --- TAB 1: DASHBOARD --- */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8 animate-fadeIn">
            {/* Hero Banner */}
            <div className="relative rounded-3xl overflow-hidden border border-[#2F2F2F] bg-gradient-to-br from-[#262626] to-[#171717] p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(158,127,255,0.15),transparent_50%)]" />
              <div className="space-y-4 max-w-xl relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#9E7FFF]/10 border border-[#9E7FFF]/20 text-xs font-semibold text-[#9E7FFF]">
                  <Sparkles className="w-3.5 h-3.5" />
                  Next-Gen Development Environment
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
                  Build beautiful, <br />
                  <span className="bg-gradient-to-r from-[#9E7FFF] via-[#38bdf8] to-[#f472b6] bg-clip-text text-transparent">production-ready</span> apps.
                </h1>
                <p className="text-[#A3A3A3] text-base md:text-lg leading-relaxed">
                  Welcome to Nexus. This workspace is fully integrated with advanced scaffolding tools, real-time telemetry, and an AI assistant to accelerate your workflow.
                </p>
                <div className="flex flex-wrap gap-4 pt-2">
                  <button 
                    onClick={() => setActiveTab('architect')}
                    className="px-6 py-3 rounded-xl bg-[#9E7FFF] hover:bg-[#8b66ff] text-white font-semibold shadow-lg shadow-[#9E7FFF]/20 transition-all flex items-center gap-2"
                  >
                    <Code2 className="w-5 h-5" />
                    Launch Architect
                  </button>
                  <button 
                    onClick={() => setActiveTab('terminal')}
                    className="px-6 py-3 rounded-xl bg-[#262626] hover:bg-[#2F2F2F] border border-[#2F2F2F] text-white font-semibold transition-all flex items-center gap-2"
                  >
                    <TerminalIcon className="w-5 h-5" />
                    Open Terminal
                  </button>
                </div>
              </div>
              
              {/* Visual Element */}
              <div className="relative w-full md:w-80 h-64 flex items-center justify-center">
                <div className="absolute w-48 h-48 rounded-full bg-gradient-to-tr from-[#9E7FFF] to-[#f472b6] opacity-20 blur-3xl animate-pulse-slow" />
                <div className="relative w-44 h-44 rounded-2xl bg-[#262626] border border-[#2F2F2F] p-6 flex flex-col justify-between shadow-2xl animate-float">
                  <div className="flex justify-between items-start">
                    <div className="p-2.5 rounded-xl bg-[#9E7FFF]/10 text-[#9E7FFF]">
                      <Cpu className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-mono text-[#10b981] bg-[#10b981]/10 px-2 py-0.5 rounded">ACTIVE</span>
                  </div>
                  <div className="space-y-2">
                    <div className="h-1.5 w-2/3 bg-[#2F2F2F] rounded-full overflow-hidden">
                      <div className="h-full bg-[#9E7FFF] rounded-full animate-pulse" style={{ width: '75%' }} />
                    </div>
                    <div className="h-1.5 w-1/2 bg-[#2F2F2F] rounded-full overflow-hidden">
                      <div className="h-full bg-[#38bdf8] rounded-full animate-pulse" style={{ width: '45%' }} />
                    </div>
                    <p className="text-[10px] font-mono text-[#A3A3A3] mt-2">NEXUS_CORE_NODE_01</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Telemetry Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* CPU Gauge */}
              <div className="glass-panel-interactive p-6 rounded-2xl space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-[#A3A3A3]">CPU Load</span>
                  <Cpu className="w-5 h-5 text-[#9E7FFF]" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold font-mono">{systemLoad.cpu.toFixed(1)}</span>
                  <span className="text-sm text-[#A3A3A3] font-mono">%</span>
                </div>
                <div className="h-2 bg-[#171717] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-[#9E7FFF] to-[#38bdf8] rounded-full transition-all duration-500" 
                    style={{ width: `${systemLoad.cpu}%` }}
                  />
                </div>
              </div>

              {/* RAM Gauge */}
              <div className="glass-panel-interactive p-6 rounded-2xl space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-[#A3A3A3]">Memory Usage</span>
                  <Layers className="w-5 h-5 text-[#38bdf8]" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold font-mono">{systemLoad.ram.toFixed(1)}</span>
                  <span className="text-sm text-[#A3A3A3] font-mono">%</span>
                </div>
                <div className="h-2 bg-[#171717] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-[#38bdf8] to-[#f472b6] rounded-full transition-all duration-500" 
                    style={{ width: `${systemLoad.ram}%` }}
                  />
                </div>
              </div>

              {/* Network Gauge */}
              <div className="glass-panel-interactive p-6 rounded-2xl space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-[#A3A3A3]">Network Speed</span>
                  <Activity className="w-5 h-5 text-[#f472b6]" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold font-mono">{systemLoad.network.toFixed(0)}</span>
                  <span className="text-sm text-[#A3A3A3] font-mono">MB/s</span>
                </div>
                <div className="h-2 bg-[#171717] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-[#f472b6] to-[#9E7FFF] rounded-full transition-all duration-500" 
                    style={{ width: `${Math.min(100, (systemLoad.network / 150) * 100)}%` }}
                  />
                </div>
              </div>

              {/* Latency Gauge */}
              <div className="glass-panel-interactive p-6 rounded-2xl space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-[#A3A3A3]">API Latency</span>
                  <Zap className="w-5 h-5 text-[#10b981]" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold font-mono">{systemLoad.latency.toFixed(0)}</span>
                  <span className="text-sm text-[#A3A3A3] font-mono">ms</span>
                </div>
                <div className="h-2 bg-[#171717] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-[#10b981] to-[#9E7FFF] rounded-full transition-all duration-500" 
                    style={{ width: `${Math.min(100, (systemLoad.latency / 50) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Quick Actions & Features */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Quick Actions */}
              <div className="glass-panel p-6 rounded-2xl space-y-6">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-[#9E7FFF]" />
                  Quick Actions
                </h3>
                <div className="space-y-3">
                  <button 
                    onClick={() => {
                      setActiveTab('terminal');
                      setTerminalHistory(prev => [...prev, { text: 'Running static analysis...', type: 'system', timestamp: new Date().toLocaleTimeString() }]);
                      setTimeout(() => {
                        setTerminalHistory(prev => [...prev, 
                          { text: '✓ Analysis complete. 0 errors, 2 warnings.', type: 'success', timestamp: new Date().toLocaleTimeString() }
                        ]);
                      }, 1000);
                    }}
                    className="w-full p-4 rounded-xl bg-[#262626] hover:bg-[#2F2F2F] border border-[#2F2F2F] hover:border-[#9E7FFF]/30 transition-all flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-[#9E7FFF]/10 text-[#9E7FFF]">
                        <Code2 className="w-4 h-4" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-semibold">Run Code Analysis</p>
                        <p className="text-xs text-[#A3A3A3]">Scan workspace for issues</p>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-[#A3A3A3] group-hover:text-white transition-all" />
                  </button>

                  <button 
                    onClick={() => {
                      addNotification('Optimizing assets...', 'info');
                      setTimeout(() => {
                        addNotification('Assets optimized successfully!', 'success');
                      }, 1500);
                    }}
                    className="w-full p-4 rounded-xl bg-[#262626] hover:bg-[#2F2F2F] border border-[#2F2F2F] hover:border-[#38bdf8]/30 transition-all flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-[#38bdf8]/10 text-[#38bdf8]">
                        <Zap className="w-4 h-4" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-semibold">Optimize Assets</p>
                        <p className="text-xs text-[#A3A3A3]">Compress and bundle assets</p>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-[#A3A3A3] group-hover:text-white transition-all" />
                  </button>

                  <button 
                    onClick={() => {
                      addNotification('Connecting to Supabase...', 'info');
                      setTimeout(() => {
                        addNotification('Connected to Supabase!', 'success');
                      }, 1200);
                    }}
                    className="w-full p-4 rounded-xl bg-[#262626] hover:bg-[#2F2F2F] border border-[#2F2F2F] hover:border-[#f472b6]/30 transition-all flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-[#f472b6]/10 text-[#f472b6]">
                        <Database className="w-4 h-4" />
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-semibold">Database Sync</p>
                        <p className="text-xs text-[#A3A3A3]">Sync schemas with Supabase</p>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-[#A3A3A3] group-hover:text-white transition-all" />
                  </button>
                </div>
              </div>

              {/* System Status Logs */}
              <div className="glass-panel p-6 rounded-2xl space-y-6 lg:col-span-2">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <Activity className="w-5 h-5 text-[#38bdf8]" />
                    System Status & Logs
                  </h3>
                  <span className="text-xs font-mono text-[#10b981] bg-[#10b981]/10 px-2 py-1 rounded border border-[#10b981]/20">
                    ALL SYSTEMS OPERATIONAL
                  </span>
                </div>
                <div className="space-y-3 font-mono text-xs">
                  <div className="p-3 rounded-lg bg-[#171717] border border-[#2F2F2F] flex justify-between items-center">
                    <span className="text-[#A3A3A3]">[12:04:12] Gateway routing initialized</span>
                    <span className="text-[#10b981]">OK</span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#171717] border border-[#2F2F2F] flex justify-between items-center">
                    <span className="text-[#A3A3A3]">[12:03:55] Database connection pool established</span>
                    <span className="text-[#10b981]">OK</span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#171717] border border-[#2F2F2F] flex justify-between items-center">
                    <span className="text-[#A3A3A3]">[12:02:10] Hot Module Replacement (HMR) active</span>
                    <span className="text-[#38bdf8]">READY</span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#171717] border border-[#2F2F2F] flex justify-between items-center">
                    <span className="text-[#A3A3A3]">[12:00:00] Nexus Engine Core v4.2.0 booted</span>
                    <span className="text-[#9E7FFF]">ONLINE</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- TAB 2: ARCHITECT (PROJECT CREATOR) --- */}
        {activeTab === 'architect' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fadeIn">
            {/* Configuration Panel */}
            <div className="glass-panel p-6 rounded-2xl space-y-6 lg:col-span-2">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Code2 className="w-5 h-5 text-[#9E7FFF]" />
                  Project Blueprint Architect
                </h2>
                <p className="text-sm text-[#A3A3A3] mt-1">Configure and scaffold your next production-ready application.</p>
              </div>

              <div className="space-y-6">
                {/* Project Name */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-[#A3A3A3]">Project Name</label>
                  <input 
                    type="text" 
                    value={projectConfig.name}
                    onChange={(e) => setProjectConfig(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl bg-[#171717] border border-[#2F2F2F] focus:border-[#9E7FFF] focus:outline-none transition-all font-mono"
                    placeholder="my-awesome-app"
                  />
                </div>

                {/* Template Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-[#A3A3A3]">Framework Template</label>
                  <div className="grid grid-cols-2 gap-4">
                    <button 
                      onClick={() => setProjectConfig(prev => ({ ...prev, template: 'react' }))}
                      className={`p-4 rounded-xl border text-left transition-all ${projectConfig.template === 'react' ? 'border-[#9E7FFF] bg-[#9E7FFF]/5' : 'border-[#2F2F2F] bg-[#171717] hover:border-[#2F2F2F]/80'}`}
                    >
                      <Globe className="w-6 h-6 text-[#38bdf8] mb-2" />
                      <p className="font-semibold text-sm">React SPA</p>
                      <p className="text-xs text-[#A3A3A3] mt-1">Vite, React Router, Tailwind</p>
                    </button>

                    <button 
                      onClick={() => setProjectConfig(prev => ({ ...prev, template: 'next' }))}
                      className={`p-4 rounded-xl border text-left transition-all ${projectConfig.template === 'next' ? 'border-[#9E7FFF] bg-[#9E7FFF]/5' : 'border-[#2F2F2F] bg-[#171717] hover:border-[#2F2F2F]/80'}`}
                    >
                      <Layers className="w-6 h-6 text-[#9E7FFF] mb-2" />
                      <p className="font-semibold text-sm">Next.js App</p>
                      <p className="text-xs text-[#A3A3A3] mt-1">App Router, Server Actions</p>
                    </button>

                    <button 
                      onClick={() => setProjectConfig(prev => ({ ...prev, template: 'node' }))}
                      className={`p-4 rounded-xl border text-left transition-all ${projectConfig.template === 'node' ? 'border-[#9E7FFF] bg-[#9E7FFF]/5' : 'border-[#2F2F2F] bg-[#171717] hover:border-[#2F2F2F]/80'}`}
                    >
                      <Cpu className="w-6 h-6 text-[#10b981] mb-2" />
                      <p className="font-semibold text-sm">Node.js API</p>
                      <p className="text-xs text-[#A3A3A3] mt-1">Express, TypeScript, Prisma</p>
                    </button>

                    <button 
                      onClick={() => setProjectConfig(prev => ({ ...prev, template: 'mobile' }))}
                      className={`p-4 rounded-xl border text-left transition-all ${projectConfig.template === 'mobile' ? 'border-[#9E7FFF] bg-[#9E7FFF]/5' : 'border-[#2F2F2F] bg-[#171717] hover:border-[#2F2F2F]/80'}`}
                    >
                      <Zap className="w-6 h-6 text-[#f472b6] mb-2" />
                      <p className="font-semibold text-sm">Expo Mobile</p>
                      <p className="text-xs text-[#A3A3A3] mt-1">React Native, Expo Router</p>
                    </button>
                  </div>
                </div>

                {/* Database Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-[#A3A3A3]">Database Integration</label>
                  <div className="grid grid-cols-3 gap-4">
                    <button 
                      onClick={() => setProjectConfig(prev => ({ ...prev, database: 'supabase' }))}
                      className={`p-3 rounded-xl border text-center transition-all ${projectConfig.database === 'supabase' ? 'border-[#9E7FFF] bg-[#9E7FFF]/5' : 'border-[#2F2F2F] bg-[#171717]'}`}
                    >
                      <Database className="w-5 h-5 mx-auto mb-1 text-[#10b981]" />
                      <span className="text-xs font-semibold">Supabase</span>
                    </button>
                    <button 
                      onClick={() => setProjectConfig(prev => ({ ...prev, database: 'sqlite' }))}
                      className={`p-3 rounded-xl border text-center transition-all ${projectConfig.database === 'sqlite' ? 'border-[#9E7FFF] bg-[#9E7FFF]/5' : 'border-[#2F2F2F] bg-[#171717]'}`}
                    >
                      <Layers className="w-5 h-5 mx-auto mb-1 text-[#38bdf8]" />
                      <span className="text-xs font-semibold">SQLite</span>
                    </button>
                    <button 
                      onClick={() => setProjectConfig(prev => ({ ...prev, database: 'none' }))}
                      className={`p-3 rounded-xl border text-center transition-all ${projectConfig.database === 'none' ? 'border-[#9E7FFF] bg-[#9E7FFF]/5' : 'border-[#2F2F2F] bg-[#171717]'}`}
                    >
                      <Shield className="w-5 h-5 mx-auto mb-1 text-[#A3A3A3]" />
                      <span className="text-xs font-semibold">None</span>
                    </button>
                  </div>
                </div>

                {/* Features Checklist */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-[#A3A3A3]">Additional Features</label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'tailwind', label: 'Tailwind CSS' },
                      { id: 'typescript', label: 'TypeScript' },
                      { id: 'auth', label: 'Authentication' },
                      { id: 'testing', label: 'Vitest / Jest' }
                    ].map(feat => (
                      <label 
                        key={feat.id}
                        className="flex items-center gap-3 p-3 rounded-xl bg-[#171717] border border-[#2F2F2F] cursor-pointer hover:border-[#9E7FFF]/30 transition-all"
                      >
                        <input 
                          type="checkbox"
                          checked={projectConfig.features.includes(feat.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setProjectConfig(prev => ({ ...prev, features: [...prev.features, feat.id] }));
                            } else {
                              setProjectConfig(prev => ({ ...prev, features: prev.features.filter(f => f !== feat.id) }));
                            }
                          }}
                          className="rounded border-[#2F2F2F] text-[#9E7FFF] focus:ring-[#9E7FFF] bg-[#171717]"
                        />
                        <span className="text-sm font-medium">{feat.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Blueprint Summary & Generation */}
            <div className="space-y-6">
              <div className="glass-panel p-6 rounded-2xl space-y-6">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <Layers className="w-5 h-5 text-[#38bdf8]" />
                  Blueprint Summary
                </h3>

                <div className="space-y-4 font-mono text-xs bg-[#171717] p-4 rounded-xl border border-[#2F2F2F]">
                  <div>
                    <span className="text-[#A3A3A3]">PROJECT_NAME:</span>
                    <p className="text-[#9E7FFF] font-bold mt-0.5">{projectConfig.name}</p>
                  </div>
                  <div>
                    <span className="text-[#A3A3A3]">FRAMEWORK:</span>
                    <p className="text-white mt-0.5 uppercase">{projectConfig.template}</p>
                  </div>
                  <div>
                    <span className="text-[#A3A3A3]">DATABASE:</span>
                    <p className="text-white mt-0.5 uppercase">{projectConfig.database}</p>
                  </div>
                  <div>
                    <span className="text-[#A3A3A3]">FEATURES:</span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {projectConfig.features.map(f => (
                        <span key={f} className="px-2 py-0.5 rounded bg-[#262626] border border-[#2F2F2F] text-[#38bdf8] text-[10px]">
                          {f.toUpperCase()}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {isGenerating ? (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-sm">
                      <span className="font-medium text-[#A3A3A3]">Generating Blueprint...</span>
                      <span className="font-mono text-[#9E7FFF]">{Math.round((generationStep / 5) * 100)}%</span>
                    </div>
                    <div className="h-2 bg-[#171717] rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-[#9E7FFF] to-[#38bdf8] rounded-full transition-all duration-500" 
                        style={{ width: `${(generationStep / 5) * 100}%` }}
                      />
                    </div>
                    <p className="text-xs font-mono text-[#A3A3A3] animate-pulse">
                      > {[
                        'Scaffolding project structure...',
                        'Installing core dependencies...',
                        'Configuring Tailwind CSS & TypeScript...',
                        'Setting up Supabase client & schemas...',
                        'Generating boilerplate components...',
                        'Project ready!'
                      ][generationStep]}
                    </p>
                  </div>
                ) : (
                  <button 
                    onClick={handleGenerateProject}
                    className="w-full py-4 rounded-xl bg-gradient-to-r from-[#9E7FFF] to-[#38bdf8] hover:from-[#8b66ff] hover:to-[#29aae2] text-white font-bold shadow-lg shadow-[#9E7FFF]/20 transition-all flex items-center justify-center gap-2"
                  >
                    <Play className="w-5 h-5" />
                    Generate Blueprint
                  </button>
                )}
              </div>

              {/* Info Card */}
              <div className="glass-panel p-6 rounded-2xl border-l-4 border-[#38bdf8] flex gap-4">
                <AlertCircle className="w-6 h-6 text-[#38bdf8] shrink-0" />
                <div>
                  <h4 className="font-semibold text-sm">Supabase Integration</h4>
                  <p className="text-xs text-[#A3A3A3] mt-1 leading-relaxed">
                    Remember to connect to Supabase in the chat box before proceeding to sync live database schemas.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- TAB 3: TERMINAL --- */}
        {activeTab === 'terminal' && (
          <div className="glass-panel rounded-2xl overflow-hidden border border-[#2F2F2F] flex flex-col h-[550px] animate-fadeIn">
            {/* Terminal Header */}
            <div className="bg-[#262626] px-4 py-3 border-b border-[#2F2F2F] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-[#ef4444]" />
                  <span className="w-3 h-3 rounded-full bg-[#f59e0b]" />
                  <span className="w-3 h-3 rounded-full bg-[#10b981]" />
                </div>
                <span className="text-xs font-mono text-[#A3A3A3] ml-2 flex items-center gap-1.5">
                  <Command className="w-3.5 h-3.5" />
                  nexus-terminal-session
                </span>
              </div>
              <button 
                onClick={() => setTerminalHistory([])}
                className="text-xs font-mono text-[#A3A3A3] hover:text-white transition-all flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                Clear
              </button>
            </div>

            {/* Terminal Body */}
            <div className="flex-1 p-6 overflow-y-auto font-mono text-sm space-y-3 bg-[#171717]/90">
              {terminalHistory.map((line, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="text-[#A3A3A3] text-xs select-none pt-0.5">[{line.timestamp}]</span>
                  <span className={`
                    ${line.type === 'input' ? 'text-white' : ''}
                    ${line.type === 'output' ? 'text-[#A3A3A3]' : ''}
                    ${line.type === 'error' ? 'text-[#ef4444]' : ''}
                    ${line.type === 'success' ? 'text-[#10b981]' : ''}
                    ${line.type === 'system' ? 'text-[#9E7FFF] font-semibold' : ''}
                  `}>
                    {line.text}
                  </span>
                </div>
              ))}
              <div ref={terminalEndRef} />
            </div>

            {/* Terminal Input */}
            <form onSubmit={handleTerminalSubmit} className="border-t border-[#2F2F2F] bg-[#262626]/50 p-4 flex items-center gap-3">
              <span className="text-[#9E7FFF] font-mono font-bold">nexus@user:~$</span>
              <input 
                type="text"
                value={terminalInput}
                onChange={(e) => setTerminalInput(e.target.value)}
                className="flex-1 bg-transparent border-none outline-none font-mono text-sm text-white focus:ring-0"
                placeholder="Type 'help' to see available commands..."
                autoFocus
              />
            </form>
          </div>
        )}

        {/* --- TAB 4: AI ASSISTANT --- */}
        {activeTab === 'assistant' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 h-[600px] animate-fadeIn">
            {/* Sidebar Suggestions */}
            <div className="hidden lg:block glass-panel p-6 rounded-2xl space-y-6">
              <h3 className="text-sm font-bold text-[#A3A3A3] uppercase tracking-wider">Suggested Prompts</h3>
              <div className="space-y-3">
                {[
                  'How do I connect to Supabase?',
                  'Optimize my React bundle size',
                  'Generate a user schema',
                  'Explain Hot Module Replacement'
                ].map(prompt => (
                  <button 
                    key={prompt}
                    onClick={() => setChatInput(prompt)}
                    className="w-full p-3 rounded-xl bg-[#262626] hover:bg-[#2F2F2F] border border-[#2F2F2F] text-left text-xs font-medium transition-all hover:border-[#9E7FFF]/30"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            {/* Chat Interface */}
            <div className="glass-panel rounded-2xl overflow-hidden border border-[#2F2F2F] flex flex-col lg:col-span-3 h-full">
              {/* Chat Header */}
              <div className="bg-[#262626] px-6 py-4 border-b border-[#2F2F2F] flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#9E7FFF]/10 flex items-center justify-center border border-[#9E7FFF]/20">
                  <Sparkles className="w-5 h-5 text-[#9E7FFF]" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Bolt AI Assistant</h3>
                  <p className="text-xs text-[#10b981] flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-pulse" />
                    Ready to assist
                  </p>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 p-6 overflow-y-auto space-y-6 bg-[#171717]/50">
                {chatMessages.map((msg, idx) => (
                  <div 
                    key={idx} 
                    className={`flex gap-4 max-w-3xl ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${msg.sender === 'bolt' ? 'bg-[#9E7FFF]/10 text-[#9E7FFF]' : 'bg-[#38bdf8]/10 text-[#38bdf8]'}`}>
                      {msg.sender === 'bolt' ? <Sparkles className="w-4 h-4" /> : <Code2 className="w-4 h-4" />}
                    </div>
                    <div className={`space-y-1 ${msg.sender === 'user' ? 'items-end' : ''}`}>
                      <div className={`p-4 rounded-2xl text-sm leading-relaxed ${msg.sender === 'bolt' ? 'bg-[#262626] border border-[#2F2F2F]' : 'bg-[#9E7FFF] text-white'}`}>
                        {msg.text}
                      </div>
                      <span className="text-[10px] text-[#A3A3A3] font-mono px-2">{msg.timestamp}</span>
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input */}
              <form onSubmit={handleChatSubmit} className="border-t border-[#2F2F2F] bg-[#262626]/50 p-4 flex items-center gap-3">
                <input 
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 bg-[#171717] border border-[#2F2F2F] focus:border-[#9E7FFF] focus:outline-none rounded-xl px-4 py-3 text-sm text-white"
                  placeholder="Ask Bolt anything..."
                />
                <button 
                  type="submit"
                  className="p-3 rounded-xl bg-[#9E7FFF] hover:bg-[#8b66ff] text-white transition-all shadow-lg shadow-[#9E7FFF]/20"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        )}

      </main>

      {/* --- FOOTER --- */}
      <footer className="border-t border-[#2F2F2F] bg-[#171717] py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A3A3A3] font-mono">
          <p>© 2025 NEXUS CREATIVE ENGINE. ALL RIGHTS RESERVED.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-all">DOCUMENTATION</a>
            <a href="#" className="hover:text-white transition-all">SYSTEM STATUS</a>
            <a href="#" className="hover:text-white transition-all">SUPPORT</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
