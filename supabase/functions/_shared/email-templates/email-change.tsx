/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Text,
} from 'npm:@react-email/components@0.0.22'

import {
  Wordmark,
  accentBar,
  brandCss,
  button,
  container,
  footer,
  h1,
  link,
  main,
  text,
} from './brand.tsx'

interface EmailChangeEmailProps {
  siteName: string
  // oldEmail is the user's current address (HookData.OldEmail). For the
  // NEW-recipient half of a secure email_change fanout, `email` equals the
  // recipient (NEW), so the "from" line must render oldEmail to read
  // "de OLD a NEW" instead of "de NEW a NEW".
  oldEmail: string
  email: string
  newEmail: string
  confirmationUrl: string
}

export const EmailChangeEmail = ({
  siteName,
  oldEmail,
  newEmail,
  confirmationUrl,
}: EmailChangeEmailProps) => (
  <Html lang="es" dir="ltr">
    <Head>
      <style>{brandCss}</style>
    </Head>
    <Preview>Confirma tu cambio de correo en {siteName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Wordmark />
        <div style={accentBar} />
        <Heading style={h1}>Confirma tu cambio de correo</Heading>
        <Text style={text}>
          Has solicitado cambiar tu dirección de correo en {siteName} de{' '}
          <Link href={`mailto:${oldEmail}`} style={link}>
            {oldEmail}
          </Link>{' '}
          a{' '}
          <Link href={`mailto:${newEmail}`} style={link}>
            {newEmail}
          </Link>
          .
        </Text>
        <Text style={text}>
          Pulsa el botón siguiente para confirmar el cambio:
        </Text>
        <Button className="dm-btn" style={button} href={confirmationUrl}>
          Confirmar cambio de correo
        </Button>
        <Text style={footer}>
          Si no has solicitado este cambio, protege tu cuenta de inmediato.
        </Text>
      </Container>
    </Body>
  </Html>
)

export default EmailChangeEmail
