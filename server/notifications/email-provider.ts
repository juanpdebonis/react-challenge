import { emailProvider } from "../config";

export type EmailMessage = {
  to: string;
  from: string;
  replyTo?: string;
  subject: string;
  text: string;
};

export type EmailDeliveryResult = {
  provider: string;
  messageId?: string;
};

export type EmailProvider = {
  send(message: EmailMessage): Promise<EmailDeliveryResult>;
};

const sentEmails: EmailMessage[] = [];

const consoleEmailProvider: EmailProvider = {
  async send(message) {
    sentEmails.push(message);

    if (process.env.NODE_ENV !== "test") {
      console.log("[email:console]", JSON.stringify(message));
    }

    return {
      provider: "console",
      messageId: "console-" + sentEmails.length,
    };
  },
};

export function getEmailProvider(): EmailProvider {
  if (emailProvider !== "console") {
    throw new Error(`Unsupported EMAIL_PROVIDER: ${emailProvider}`);
  }

  return consoleEmailProvider;
}

export function getSentEmailsForTests(): EmailMessage[] {
  return [...sentEmails];
}

export function resetSentEmailsForTests() {
  sentEmails.splice(0, sentEmails.length);
}
