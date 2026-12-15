/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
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
  main,
  text,
} from './brand.tsx'

interface MagicLinkEmailProps {
  siteName: string
  confirmationUrl: string
}

export const MagicLinkEmail = ({
  siteName,
  confirmationUrl,
}: MagicLinkEmailProps) => (
  <Html lang="es" dir="ltr">
    <Head>
      <style>{brandCss}</style>
    </Head>
    <Preview>Tu enlace de acceso a {siteName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Wordmark />
        <div style={accentBar} />
        <Heading style={h1}>Tu enlace de acceso</Heading>
        <Text style={text}>
          Pulsa el botón siguiente para entrar en {siteName}. Este enlace
          caducará en breve.
        </Text>
        <Button className="dm-btn" style={button} href={confirmationUrl}>
          Entrar
        </Button>
        <Text style={footer}>
          Si no has solicitado este enlace, puedes ignorar este correo sin
          problema.
        </Text>
      </Container>
    </Body>
  </Html>
)

export default MagicLinkEmail
