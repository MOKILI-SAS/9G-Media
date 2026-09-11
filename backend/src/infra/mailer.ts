export interface MailerPayload {
  to: string
  subject: string
  text: string
}

export interface Mailer {
  send(payload: MailerPayload): Promise<void>
}

export const consoleMailer: Mailer = {
  async send(payload) {
    console.log('[mailer]', payload.subject, payload.to)
    console.log(payload.text)
  },
}
