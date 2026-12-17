import { useState } from 'react';
import {
  Shield,
  Layers,
  Sliders,
  Terminal,
  ClipboardCheck,
  Wrench,
  Activity,
  Wifi,
} from 'lucide-react';
import { KALI_TOOLS } from './data/kaliTools';
import { KALI_CATEGORIES } from './data/categories';
import { ArsenalView } from './components/ArsenalView';
import { CommandBuilder } from './components/CommandBuilder';
import { TerminalLab } from './components/TerminalLab';
import { PlaybooksView } from './components/PlaybooksView';
import { UtilitiesView } from './components/UtilitiesView';
import { ServerCheckView } from './components/ServerCheckView';
import { WiresharkView } from './components/WiresharkView';

const TABS = [
  { id: 'arsenal', label: 'Arsenal', icon: Layers },
  { id: 'wireshark', label: 'Wireshark', icon: Wifi },
  { id: 'server-check', label: 'Server Check', icon: Activity },
  { id: 'builder', label: 'Command Builder', icon: Sliders },
  { id: 'terminal', label: 'Lab Terminal', icon: Terminal },
  { id: 'playbooks', label: 'Playbooks', icon: ClipboardCheck },
  { id: 'utilities', label: 'Utilities', icon: Wrench },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('arsenal');
  const [selectedTool, setSelectedTool] = useState(null);
  const [builderToolId, setBuilderToolId] = useState('nmap');
  const [queuedCommand, setQueuedCommand] = useState(null);

  const handleOpenBuilder = (toolId) => {
    setBuilderToolId(toolId);
    setActiveTab('builder');
  };

  const handleRunInTerminal = (cmd) => {
    setQueuedCommand(cmd);
    setActiveTab('terminal');
  };

  const handleSelectTab = (tabId) => {
    if (tabId !== 'terminal') {
      setQueuedCommand(null);
    }
    setActiveTab(tabId);
  };

  const handleInspectFromPlaybook = (toolObj) => {
    setSelectedTool(toolObj);
    setActiveTab('arsenal');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-badge">
            <Shield size={19} />
          </div>
          <div>
            <div className="brand-title">
              <span>KALI // ARSENAL</span>
            </div>
            <div className="brand-sub">
              {KALI_TOOLS.length} Tools • {KALI_CATEGORIES.length - 1} Categories
            </div>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Primary Navigation">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => handleSelectTab(tab.id)}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="status-pill" title="Sandboxed Training & Reference Environment">
          <span className="status-dot" />
          <span>LAB SANDBOX READY</span>
        </div>
      </header>

      <main className="main-content">
        {activeTab === 'arsenal' && (
          <ArsenalView
            selectedTool={selectedTool}
            setSelectedTool={setSelectedTool}
            onOpenBuilder={handleOpenBuilder}
            onRunInTerminal={handleRunInTerminal}
          />
        )}

        {activeTab === 'builder' && (
          <CommandBuilder
            key={builderToolId}
            initialToolId={builderToolId}
            onRunInTerminal={handleRunInTerminal}
          />
        )}

        {activeTab === 'terminal' && (
          <TerminalLab queuedCommand={queuedCommand} />
        )}

        {activeTab === 'playbooks' && (
          <PlaybooksView onInspectTool={handleInspectFromPlaybook} />
        )}

        {activeTab === 'wireshark' && (
          <WiresharkView onRunInTerminal={handleRunInTerminal} />
        )}

        {activeTab === 'server-check' && (
          <ServerCheckView onRunInTerminal={handleRunInTerminal} />
        )}

        {activeTab === 'utilities' && <UtilitiesView />}
      </main>
    </div>
  );
}
