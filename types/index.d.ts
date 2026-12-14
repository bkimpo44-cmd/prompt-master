export type Phase = 'idle' | 'working' | 'undo'

declare module 'claude-code' {
  interface PluginState {
    'prompt-master': { phase: Phase; original: string }
  }
}
