/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'

import {
  Body,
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
  codeStyle,
  container,
  footer,
  h1,
  main,
  text,
} from './brand.tsx'

interface ReauthenticationEmailProps {
  token: string
}

export const ReauthenticationEmail = ({
  token,
}: ReauthenticationEmailProps) => (
  <Html lang="es" dir="ltr">
    <Head>
      <style>{brandCss}</style>
    </Head>
    <Preview>Tu código de verificación</Preview>
    <Body style={main}>
      <Container style={container}>
        <Wordmark />
        <div style={accentBar} />
        <Heading style={h1}>Confirma tu identidad</Heading>
        <Text style={text}>Usa el código siguiente para confirmar tu identidad:</Text>
        <Text style={codeStyle}>{token}</Text>
        <Text style={footer}>
          Este código caducará en breve. Si no lo has solicitado, puedes
          ignorar este correo sin problema.
        </Text>
      </Container>
    </Body>
  </Html>
)

export default ReauthenticationEmail
