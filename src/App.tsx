import { useEffect, useState } from 'react';
import { AboutAndResources } from './components/AboutAndResources';
import { ContactAndFooter } from './components/ContactAndFooter';
import { HeroSection } from './components/HeroSection';
import { LoginModal } from './components/LoginModal';
import { Navbar, type NavSection } from './components/Navbar';
import { ToolsShowcase } from './components/ToolsShowcase';
import { PhishingDetectionPage } from './components/phishing/PhishingDetectionPage';
import { PortScannerPage } from './components/portscanner/PortScannerPage';
import { PasswordCheckerPage } from './components/passwordchecker/PasswordCheckerPage';
import { LogAnalyzerPage } from './components/loganalyzer/LogAnalyzerPage';
import { FileIntegrityMonitorPage } from './components/fim/FileIntegrityMonitorPage';
import { FirewallLabPage } from './components/firewall/FirewallLabPage';
import { VulnerabilityAssessmentPage } from './components/vulnerability/VulnerabilityAssessmentPage';
import { IpReputationPage } from './components/ipreputation/IpReputationPage';
import {
  CYBER_TOOLS,
  type CyberTool,
  type ResourceTabId,
} from './data/cybershieldData';

type ActivePage =
  | 'home'
  | 'phishing-detection'
  | 'port-scanner'
  | 'password-checker'
  | 'log-analyzer'
  | 'file-integrity-monitor'
  | 'firewall-lab'
  | 'vulnerability-assessment'
  | 'ip-reputation-checker';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [selectedTool, setSelectedTool] = useState<CyberTool | null>(null);
  const [activeResourceTab, setActiveResourceTab] =
    useState<ResourceTabId>('articles');
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    if (activePage !== 'home') return;

    const sectionIds: NavSection[] = [
      'home',
      'tools',
      'about',
      'resources',
      'contact',
    ];

    const handleScroll = () => {
      const scrollPos = window.scrollY + 140;
      let current: NavSection = 'home';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activePage]);

  const scrollToSection = (sectionId: NavSection) => {
    setActivePage('home');
    setActiveSection(sectionId);

    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        if (sectionId === 'home') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        const target = document.getElementById(sectionId);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 20);
    });
  };

  const openPhishingDetection = () => {
    setSelectedTool(CYBER_TOOLS[0]);
    setActivePage('phishing-detection');
    setActiveSection('tools');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPortScanner = () => {
    setSelectedTool(CYBER_TOOLS[1]);
    setActivePage('port-scanner');
    setActiveSection('tools');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPasswordChecker = () => {
    setSelectedTool(CYBER_TOOLS[2]);
    setActivePage('password-checker');
    setActiveSection('tools');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLogAnalyzer = () => {
    setSelectedTool(CYBER_TOOLS[3]);
    setActivePage('log-analyzer');
    setActiveSection('tools');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openFileIntegrityMonitor = () => {
    setSelectedTool(CYBER_TOOLS[4]);
    setActivePage('file-integrity-monitor');
    setActiveSection('tools');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openFirewallLab = () => {
    setSelectedTool(CYBER_TOOLS[5]);
    setActivePage('firewall-lab');
    setActiveSection('tools');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openVulnerabilityAssessment = () => {
    setSelectedTool(CYBER_TOOLS[6]);
    setActivePage('vulnerability-assessment');
    setActiveSection('tools');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openIpReputationChecker = () => {
    setSelectedTool(CYBER_TOOLS[7]);
    setActivePage('ip-reputation-checker');
    setActiveSection('tools');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTool = (tool: CyberTool) => {
    if (tool.id === 'phishing-detection') {
      openPhishingDetection();
      return;
    }
    if (tool.id === 'port-scanner') {
      openPortScanner();
      return;
    }
    if (tool.id === 'password-checker') {
      openPasswordChecker();
      return;
    }
    if (tool.id === 'log-analyzer') {
      openLogAnalyzer();
      return;
    }
    if (tool.id === 'file-integrity-monitor') {
      openFileIntegrityMonitor();
      return;
    }
    if (tool.id === 'firewall-lab') {
      openFirewallLab();
      return;
    }
    if (tool.id === 'vulnerability-assessment') {
      openVulnerabilityAssessment();
      return;
    }
    if (tool.id === 'ip-reputation-checker') {
      openIpReputationChecker();
      return;
    }
    setSelectedTool(tool);
    scrollToSection('tools');
  };

  const handleGetStarted = () => {
    setSelectedTool(CYBER_TOOLS[0]);
    scrollToSection('tools');
  };

  const handleExploreTools = () => {
    scrollToSection('tools');
  };

  const handleSelectResource = (tabId: ResourceTabId) => {
    setActiveResourceTab(tabId);
    scrollToSection('resources');
  };

  return (
    <div className="min-h-screen bg-[#F5F9FF] text-[#172554] transition-colors duration-200 dark:bg-[#0B1026] dark:text-slate-100">
      <Navbar
        activeSection={activeSection}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onNavigateSection={scrollToSection}
        onSelectTool={handleSelectTool}
        onSelectResource={handleSelectResource}
        onOpenLogin={() => setLoginModalOpen(true)}
        loggedInUser={loggedInUser}
        onLogout={() => setLoggedInUser(null)}
      />

      <main>
        {activePage === 'phishing-detection' ? (
          <PhishingDetectionPage onBackHome={() => scrollToSection('home')} />
        ) : activePage === 'port-scanner' ? (
          <PortScannerPage onBackHome={() => scrollToSection('home')} />
        ) : activePage === 'password-checker' ? (
          <PasswordCheckerPage onBackHome={() => scrollToSection('home')} />
        ) : activePage === 'log-analyzer' ? (
          <LogAnalyzerPage onBackHome={() => scrollToSection('home')} />
        ) : activePage === 'file-integrity-monitor' ? (
          <FileIntegrityMonitorPage onBackHome={() => scrollToSection('home')} />
        ) : activePage === 'firewall-lab' ? (
          <FirewallLabPage onBackHome={() => scrollToSection('home')} />
        ) : activePage === 'vulnerability-assessment' ? (
          <VulnerabilityAssessmentPage
            onBackHome={() => scrollToSection('home')}
          />
        ) : activePage === 'ip-reputation-checker' ? (
          <IpReputationPage onBackHome={() => scrollToSection('home')} />
        ) : (
          <>
            <HeroSection
              onGetStarted={handleGetStarted}
              onExploreTools={handleExploreTools}
              onSelectTool={handleSelectTool}
              activeToolId={selectedTool?.id ?? null}
            />

            <ToolsShowcase
              selectedTool={selectedTool}
              onSelectTool={setSelectedTool}
              onLaunchPhishingDetection={openPhishingDetection}
              onLaunchPortScanner={openPortScanner}
              onLaunchPasswordChecker={openPasswordChecker}
              onLaunchLogAnalyzer={openLogAnalyzer}
              onLaunchFileIntegrityMonitor={openFileIntegrityMonitor}
              onLaunchFirewallLab={openFirewallLab}
              onLaunchVulnerabilityAssessment={openVulnerabilityAssessment}
              onLaunchIpReputationChecker={openIpReputationChecker}
            />

            <AboutAndResources
              activeResourceTab={activeResourceTab}
              onChangeResourceTab={setActiveResourceTab}
            />

            <ContactAndFooter onNavigateSection={scrollToSection} />
          </>
        )}
      </main>

      <LoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onLoginSuccess={(name) => {
          setLoggedInUser(name);
          setLoginModalOpen(false);
        }}
      />
    </div>
  );
}
