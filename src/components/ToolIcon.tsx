import {
  FileCheck2,
  FileText,
  GlobeLock,
  KeyRound,
  MailWarning,
  Radar,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { CyberTool } from '../data/cybershieldData';

interface ToolIconProps {
  name: CyberTool['iconName'];
  className?: string;
}

export function ToolIcon({ name, className = 'w-4 h-4' }: ToolIconProps) {
  switch (name) {
    case 'MailWarning':
      return <MailWarning className={className} aria-hidden="true" />;
    case 'Radar':
      return <Radar className={className} aria-hidden="true" />;
    case 'KeyRound':
      return <KeyRound className={className} aria-hidden="true" />;
    case 'FileText':
      return <FileText className={className} aria-hidden="true" />;
    case 'FileCheck2':
      return <FileCheck2 className={className} aria-hidden="true" />;
    case 'ShieldAlert':
      return <ShieldAlert className={className} aria-hidden="true" />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} aria-hidden="true" />;
    case 'GlobeLock':
      return <GlobeLock className={className} aria-hidden="true" />;
    default:
      return <ShieldCheck className={className} aria-hidden="true" />;
  }
}
