import { ChatInterface } from '../../components/ChatInterface';
import { Header } from '../../components/layout/Header';

export function WorkerMessagesPage() {
  return (
    <>
      <Header
        eyebrow="Коммуникации"
        title="Сообщения"
        subtitle="Общий чат объекта: вы, клиент и прораб. Сообщения сразу видны клиенту в его кабинете, а непрочитанные отмечены счётчиком."
      />
      <ChatInterface role="worker" />
    </>
  );
}
