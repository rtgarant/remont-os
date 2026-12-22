import { CheckCheck, MessageSquare, Send } from 'lucide-react';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { CLIENT, FOREMAN, WORKER } from '../data/seed';
import { useAppStore } from '../store/useAppStore';
import type { Message, Role, SenderRole } from '../types';
import { cn, dateKeyMoscow, formatChatDay, formatTime } from '../utils/format';
import { Avatar } from './ui/Avatar';
import { Button } from './ui/Button';
import { EmptyState } from './ui/EmptyState';
import { StatusBadge } from './ui/StatusBadge';

interface ChatInterfaceProps {
  role: Role;
}

const SENDER_LABEL: Record<SenderRole, string> = {
  client: 'Клиент',
  worker: 'Мастер',
  foreman: 'Прораб',
};

const AVATAR_TONE: Record<SenderRole, 'cream' | 'forest' | 'blue'> = {
  client: 'cream',
  worker: 'forest',
  foreman: 'blue',
};

interface MessageGroup {
  key: string;
  label: string;
  items: Message[];
}

const MAX_MESSAGE_LENGTH = 1500;

export function ChatInterface({ role }: ChatInterfaceProps) {
  const messages = useAppStore((state) => state.messages);
  const sendMessage = useAppStore((state) => state.sendMessage);
  const markThreadRead = useAppStore((state) => state.markThreadRead);

  const [value, setValue] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const previousCountRef = useRef(0);

  const otherRole: Role = role === 'client' ? 'worker' : 'client';

  const sorted = useMemo(
    () =>
      [...messages].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      ),
    [messages],
  );

  const groups = useMemo(() => {
    const result: MessageGroup[] = [];
    for (const message of sorted) {
      const key = dateKeyMoscow(message.createdAt);
      const last = result[result.length - 1];
      if (last && last.key === key) {
        last.items.push(message);
      } else {
        result.push({ key, label: formatChatDay(message.createdAt), items: [message] });
      }
    }
    return result;
  }, [sorted]);

  // Открытый чат считается прочитанным для текущей роли.
  useEffect(() => {
    markThreadRead(role);
  }, [role, markThreadRead, messages.length]);

  // Прокручиваем к последнему сообщению при первом открытии и при новом сообщении.
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const firstRender = previousCountRef.current === 0;
    previousCountRef.current = sorted.length;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: firstRender ? 'auto' : 'smooth',
    });
  }, [sorted.length]);

  const resetTextareaHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleChange = (next: string) => {
    setValue(next);
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 128)}px`;
  };

  const submitMessage = () => {
    const text = value.trim();
    if (!text) return;
    sendMessage(role, text);
    setValue('');
    resetTextareaHeight();
    markThreadRead(role);
    textareaRef.current?.focus();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitMessage();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submitMessage();
    }
  };

  return (
    <section
      className="card flex h-[calc(100dvh-17rem)] min-h-[440px] flex-col overflow-hidden lg:h-[calc(100dvh-13.5rem)] lg:min-h-[540px] lg:max-h-[820px]"
      aria-label="Чат объекта"
    >
      {/* Участники чата */}
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-line bg-white px-4 py-3.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex shrink-0 -space-x-2.5" aria-hidden="true">
            <Avatar name={FOREMAN.name} tone="blue" size="md" className="ring-2 ring-white" />
            <Avatar name={WORKER.name} tone="forest" size="md" className="ring-2 ring-white" />
            <Avatar name={CLIENT.name} tone="cream" size="md" className="ring-2 ring-white" />
          </div>
          <div className="min-w-0">
            <h2 className="truncate font-display text-[16px] font-semibold tracking-[-0.012em] text-ink">
              Чат объекта
            </h2>
            <p className="truncate text-[12px] text-muted">
              Андрей, Александр и прораб Михаил · ЖК «Архитектор», кв. 124
            </p>
          </div>
        </div>
        <StatusBadge
          label="Общий чат"
          tone="success"
          size="sm"
          className="hidden shrink-0 sm:inline-flex"
        />
      </header>

      {/* История сообщений */}
      <div
        ref={scrollRef}
        className="min-h-0 flex-1 overflow-y-auto bg-[#FAF9F6] px-4 py-5 sm:px-6"
        role="log"
        aria-live="polite"
        aria-label="История сообщений"
      >
        {sorted.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <EmptyState
              icon={MessageSquare}
              title="Сообщений пока нет"
              description="Начните диалог — сообщение сразу увидят все участники ремонта."
            />
          </div>
        ) : (
          <div className="space-y-5">
            {groups.map((group) => (
              <div key={group.key} className="space-y-3">
                <div className="flex justify-center">
                  <span className="rounded-full border border-line bg-white px-3 py-1 text-[11px] font-medium text-muted shadow-card">
                    {group.label}
                  </span>
                </div>

                {group.items.map((message) => {
                  const own = message.sender === role;
                  const readByOther = message.readBy.includes(otherRole);
                  return (
                    <div
                      key={message.id}
                      className={cn('flex items-end gap-2.5', own && 'flex-row-reverse')}
                    >
                      {!own && (
                        <Avatar
                          name={message.senderName}
                          tone={AVATAR_TONE[message.sender]}
                          size="sm"
                          className="mb-5"
                        />
                      )}
                      <div
                        className={cn(
                          'flex max-w-[86%] flex-col sm:max-w-[72%]',
                          own ? 'items-end' : 'items-start',
                        )}
                      >
                        {!own && (
                          <p className="mb-1 px-1 text-[11.5px] leading-none text-muted">
                            <span className="font-medium text-[#5F5F59]">
                              {message.senderName}
                            </span>{' '}
                            · {SENDER_LABEL[message.sender]}
                          </p>
                        )}
                        <div
                          className={cn(
                            'rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed shadow-card',
                            own
                              ? 'rounded-br-md bg-forest text-cream'
                              : 'rounded-bl-md border border-line bg-white text-ink',
                          )}
                        >
                          <p className="whitespace-pre-wrap break-words">{message.text}</p>
                        </div>
                        <div
                          className={cn(
                            'mt-1 flex items-center gap-1.5 px-1 text-[11px] text-muted',
                            own && 'flex-row-reverse',
                          )}
                        >
                          <span className="tabular-nums">{formatTime(message.createdAt)}</span>
                          {own && (
                            <span
                              className={cn(
                                'inline-flex items-center gap-1',
                                readByOther ? 'text-success' : 'text-[#A3A29B]',
                              )}
                            >
                              <CheckCheck size={13} aria-hidden="true" />
                              {readByOther ? 'Прочитано' : 'Отправлено'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Поле ввода */}
      <form
        onSubmit={handleSubmit}
        className="shrink-0 border-t border-line bg-white px-3 py-3 sm:px-6 sm:py-4"
      >
        <div className="flex items-end gap-2">
          <label htmlFor={`chat-input-${role}`} className="sr-only">
            Текст сообщения
          </label>
          <textarea
            id={`chat-input-${role}`}
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(event) => handleChange(event.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={MAX_MESSAGE_LENGTH}
            placeholder="Напишите сообщение..."
            className="input-base max-h-32 min-h-[42px] flex-1 resize-none leading-relaxed"
          />
          <Button
            type="submit"
            size="md"
            disabled={!value.trim()}
            aria-label="Отправить сообщение"
            className="shrink-0"
          >
            <Send size={15} aria-hidden="true" />
            <span className="hidden sm:inline">Отправить</span>
          </Button>
        </div>
        <div className="mt-2 hidden items-center justify-between text-[11.5px] text-muted sm:flex">
          <span>Enter — отправить · Shift + Enter — новая строка</span>
          {value.length > 1200 && (
            <span className="tabular-nums">
              {value.length} / {MAX_MESSAGE_LENGTH}
            </span>
          )}
        </div>
      </form>
    </section>
  );
}
