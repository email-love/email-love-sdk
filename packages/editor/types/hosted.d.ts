import type { AI, TestEmail, EditorOptions, Collaboration } from './index.js'
export interface TokenResponse { token: string, expiresAt?: string, badge?: boolean, coEditing?: boolean }
export interface HostedOptions {
  getToken(): string | TokenResponse | Promise<string | TokenResponse>
  ai?: boolean
  coEditing?(client: HostedClient): Collaboration
  apiBase?: string
  request?: typeof fetch
  now?(): number
}
export interface HostedClient extends Required<AI> {
  showBadge(): Promise<boolean>
  collabRoom(): Promise<string | null>
  authorizeRoom(room: string): Promise<unknown>
  uploadImage(file: File): Promise<{url: string, alt: string}>
  sendTest(message: TestEmail): Promise<{sent: boolean, id: string, used: number, limit: number | null}>
}
export const HOSTED_API: string
export const HOSTED_MAX_IMAGE_BYTES: number
export function readTokenResponse(response: Response): Promise<TokenResponse>
export function hostedClient(options: HostedOptions): HostedClient
export function hostedEditor(options: HostedOptions): Required<Pick<EditorOptions,'images' | 'testSend' | 'hostedBadge'>> & Pick<EditorOptions,'ai' | 'collab'>
export function tokenClaims(token: string): Record<string, unknown> | null
export function tokenExpiry(token: string): number | null
export function tokenRoom(token: string): string | null
