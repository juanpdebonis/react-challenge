type BookingMessageProps = {
  message: {
    kind: "ok" | "err";
    text: string;
  } | null;
};

export function BookingMessage({ message }: BookingMessageProps) {
  if (!message) {
    return null;
  }

  return (
    <p className={`message ${message.kind}`} role="status">
      {message.text}
    </p>
  );
}
