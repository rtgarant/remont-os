import { Building2, Camera, ListTodo, MessageSquare, Sun } from 'lucide-react';
import type { NavItem } from '../components/layout/Sidebar';
import { useAppStore } from '../store/useAppStore';
import { AppShell } from './AppShell';

export function WorkerLayout() {
  const messages = useAppStore((state) => state.messages);

  const unreadMessages = messages.filter(
    (message) => message.sender !== 'worker' && !message.readBy.includes('worker'),
  ).length;

  const navItems: NavItem[] = [
    { to: '/worker', label: 'Мой день', icon: Sun, end: true },
    { to: '/worker/tasks', label: 'Задачи', icon: ListTodo },
    { to: '/worker/photos', label: 'Фотоотчёты', icon: Camera },
    {
      to: '/worker/messages',
      label: 'Сообщения',
      icon: MessageSquare,
      badge: unreadMessages,
      badgeTone: 'forest',
    },
    { to: '/worker/site', label: 'Объект', icon: Building2 },
  ];

  return <AppShell role="worker" navItems={navItems} mobileItems={navItems} />;
}
