import { ChatInterface } from '../../components/ChatInterface';
import { Header } from '../../components/layout/Header';

export function MessagesPage() {
  return (
    <>
      <Header
        eyebrow="Коммуникации"
        title="Сообщения"
        subtitle="Общий чат клиента, мастера и прораба по объекту. Сообщения сохраняются в истории и доступны обеим сторонам."
      />
      <ChatInterface role="client" />
    </>
  );
}
