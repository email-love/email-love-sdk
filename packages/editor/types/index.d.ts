import type { ReactNode, ReactElement } from 'react'
import type { EmailDocument, Component, DesignSystem, Operation, FieldType } from './core.js'
export type { EmailDocument, Component, DesignSystem, Operation, Field, FieldType } from './core.js'
type Result<T> = T | Promise<T>
export type SaveStatus = 'loading' | 'load-failed' | 'saved' | 'unsaved' | 'saving' | 'save-failed'
export interface EditorError extends Error {
  code?: string
  status?: number
  retryAfter?: string | null
  retry?: boolean
  problems?: {component: string | null, message: string}[]
}
export interface CloseOptions { save?: boolean }
export interface Session {
  readonly editor: import('./core.js').Editor | null
  readonly status: SaveStatus
  readonly dirty: boolean
  readonly saves: number
  readonly error: EditorError | null
  readonly ready: Promise<Session>
  load(): Promise<Session>
  save(): Promise<void>
  close(options?: CloseOptions): Promise<void>
  replaceDocument(document: EmailDocument): void
  getJSON(): EmailDocument
  getHTML(): Promise<string>
  getMJML(): Promise<string>
  getText(): Promise<string>
  upload(file: File): Promise<{src: string, alt: string}>
  subscribe(fn: (state: {status: SaveStatus, error: EditorError | null, document: EmailDocument | null, saves: number}) => void): () => void
  receive(ops: Operation[]): boolean
  refresh(): Promise<Operation[] | false | 'reset'>
}
export interface TestEmail { to: string, subject: string, html: string }
export interface Suggestions { subject: string, preheader: string, text: string }
export interface DraftRequest {
  prompt: string
  document: EmailDocument
  designSystem: DesignSystem
  selected?: string | null
  history?: {role: 'user' | 'assistant', text: string}[]
}
export interface AI {
  writeAltText?(src: string, alt: string): Promise<{alt: string, decorative?: boolean}>
  suggestSubjects?(request: Suggestions): Promise<{options: {subject: string, preheader: string}[]}>
  assistant?(request: DraftRequest): Promise<{document: EmailDocument, message?: string, beforeYouSend?: string[]}>
}
type Presence = {blockId: string | null, editing: boolean}
export interface Collaboration {
  start(input: { session: Session, presence: Presence, report(update: {
    status: string, people?: (Presence & {id: string, name: string, isSelf?: boolean})[]
  }): void }): {select(presence: Presence): void, stop(): void}
}
export interface EditorOptions {
  name?: string
  designSystem?: DesignSystem
  components?: Component[]
  modules?: string[]
  readOnly?: boolean
  assetBase?: string
  autosaveAfter?: number | null
  leading?: ReactNode
  actions?: ReactNode
  email?: {open?(): Result<EmailDocument | null | undefined>, save?(document: EmailDocument): Result<void>, startFrom?: EmailDocument}
  images?: {upload(file: File): Result<string | {url: string, alt?: string}>, types?: string[], maxBytes?: number}
  onNameChange?(name: string): void
  onChange?(document: EmailDocument, meta: {remote: boolean}): void
  onOpen?(session: Session): void
  onError?(error: EditorError): void
  testSend?(input: TestEmail): Result<unknown>
  hostedBadge?(): Promise<boolean>
  ai?: AI
  collab?: Collaboration
}
export interface MountedEditor {
  ready: Promise<Session>
  update(next: Partial<EditorOptions>): void
  destroy(options?: CloseOptions): Promise<void>
}
export function EmailLoveEditor(options: EditorOptions): ReactElement
export default EmailLoveEditor
export function mountEmailLoveEditor(element: Element, options?: EditorOptions): MountedEditor
export function loadStarterDesignSystem(options?: {assetBase?: string}): Promise<DesignSystem>
export const CATEGORIES: readonly string[]
export const FIELD_TYPES: readonly FieldType[]
export function componentProblems(component: unknown): string[]
export function addComponents<D extends DesignSystem>(designSystem: D, components: Component | Component[]): {
  designSystem: D, added: string[], problems: {component: string | null, message: string}[]
}
