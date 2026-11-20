import { Google, decodeIdToken } from 'arctic';

/** O que a API precisa do provedor de login. Nos testes, um falso faz esse papel. */
export interface OAuthProvider {
  /** URL do Google para escolher a conta. `hint` pré-seleciona um e-mail (trocar de conta). */
  authorizationUrl(state: string, codeVerifier: string, hint?: string): URL;
  /** Troca o código do callback pelo e-mail da conta escolhida. */
  exchange(code: string, codeVerifier: string): Promise<{ email: string; emailVerified: boolean }>;
}

interface GoogleClaims {
  iss: string;
  aud: string;
  exp: number;
  email?: string;
  email_verified?: boolean;
}

/**
 * Login com Google (OAuth 2.0 + OpenID Connect, fluxo com PKCE), escopos só de identificação.
 * O id_token vem direto do endpoint de token do Google por HTTPS, então pela especificação OIDC basta
 * conferir emissor, destinatário e validade, sem baixar as chaves públicas.
 */
export function googleProvider(clientId: string, clientSecret: string, redirectUri: string): OAuthProvider {
  const google = new Google(clientId, clientSecret, redirectUri);
  return {
    authorizationUrl(state, codeVerifier, hint) {
      const url = google.createAuthorizationURL(state, codeVerifier, ['openid', 'email', 'profile']);
      url.searchParams.set('prompt', 'select_account');
      if (hint) url.searchParams.set('login_hint', hint);
      return url;
    },
    async exchange(code, codeVerifier) {
      const tokens = await google.validateAuthorizationCode(code, codeVerifier);
      const claims = decodeIdToken(tokens.idToken()) as GoogleClaims;
      const issuerOk = claims.iss === 'https://accounts.google.com' || claims.iss === 'accounts.google.com';
      if (!issuerOk || claims.aud !== clientId || claims.exp * 1000 < Date.now() || !claims.email) {
        throw new Error('id_token do Google inválido');
      }
      return { email: claims.email, emailVerified: claims.email_verified === true };
    },
  };
}
