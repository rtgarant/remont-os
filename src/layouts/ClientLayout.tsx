import {
  ClipboardCheck,
  FileText,
  Images,
  LayoutDashboard,
  ListChecks,
  MessageSquare,
  Wallet,
} from 'lucide-react';
import type { NavItem } from '../components/layout/Sidebar';
import { useAppStore } from '../store/useAppStore';
import { AppShell } from './AppShell';

export function ClientLayout() {
  const messages = useAppStore((state) => state.messages);
  const approvals = useAppStore((state) => state.approvals);

  const unreadMessages = messages.filter(
    (message) => message.sender !== 'client' && !message.readBy.includes('client'),
  ).length;
  const pendingApprovals = approvals.filter((approval) => approval.status === 'pending').length;

  const navItems: NavItem[] = [
    { to: '/client', label: 'Обзор', icon: LayoutDashboard, end: true },
    { to: '/client/stages', label: 'Этапы ремонта', icon: ListChecks },
    { to: '/client/photos', label: 'Фотоотчёты', icon: Images },
    { to: '/client/finances', label: 'Финансы', icon: Wallet },
    {
      to: '/client/approvals',
      label: 'Согласования',
      icon: ClipboardCheck,
      badge: pendingApprovals,
      badgeTone: 'amber',
    },
    { to: '/client/documents', label: 'Документы', icon: FileText },
    {
      to: '/client/messages',
      label: 'Сообщения',
      icon: MessageSquare,
      badge: unreadMessages,
      badgeTone: 'forest',
    },
  ];

  // На мобильных внизу — 4 главных раздела и лист «Ещё» с остальными.
  const mobileItems: NavItem[] = [
    { to: '/client', label: 'Обзор', icon: LayoutDashboard, end: true },
    { to: '/client/stages', label: 'Этапы', icon: ListChecks },
    { to: '/client/photos', label: 'Фото', icon: Images },
    {
      to: '/client/approvals',
      label: 'Согласования',
      icon: ClipboardCheck,
      badge: pendingApprovals,
      badgeTone: 'amber',
    },
  ];

  const mobileExtraItems: NavItem[] = [
    {
      to: '/client/finances',
      label: 'Финансы',
      icon: Wallet,
      description: 'Смета, платежи и доплаты',
    },
    {
      to: '/client/documents',
      label: 'Документы',
      icon: FileText,
      description: 'Договор, смета, акты и гарантия',
    },
    {
      to: '/client/messages',
      label: 'Сообщения',
      icon: MessageSquare,
      badge: unreadMessages,
      badgeTone: 'forest',
      description: 'Общий чат с прорабом и мастером',
    },
  ];

  return (
    <AppShell
      role="client"
      navItems={navItems}
      mobileItems={mobileItems}
      mobileExtraItems={mobileExtraItems}
    />
  );
}
