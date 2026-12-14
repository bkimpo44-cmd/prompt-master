import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Phase } from '../types'

const phase = atom({ plugin: 'prompt-master', key: 'phase' } as const, 'idle' as Phase)
const original = atom({ plugin: 'prompt-master', key: 'original' } as const, '')

const SYSTEM = `You are Prompt Master, an expert prompt engineer.
Rewrite the user's rough prompt into a clear, effective prompt for an AI assistant.
- Keep the user's intent, facts, names, and constraints exactly; invent nothing.
- State the goal up front, then relevant context, requirements, and the desired output format.
- Make vague asks specific where the draft implies how; where something essential is missing, add a short bracketed placeholder like [your audience] instead of guessing.
- Keep it concise: no filler, no meta commentary.
- Write in the same language and voice as the draft (first person, addressed to the assistant).
Reply with the rewritten prompt only, with no preamble, quotes, or explanation.`

async function rewrite($: EngineInterface, draft: string): Promise<string | undefined> {
  const r = await $.model.complete({
    model: 'sonnet',
    system: SYSTEM,
    prompt: `Rough prompt:\n<draft>\n${draft}\n</draft>`,
    maxTokens: 2048,
  })
  if (!r.isAnswered) {
    $.ui.toast(`Prompt Master couldn't reach the model (${r.reason}).`)
    return undefined
  }
  const text = r.text.trim()
  return text || undefined
}

async function run($: EngineInterface, given?: string): Promise<string> {
  if ((await read($, phase)) === 'working') return 'Prompt Master is already working.'
  const draft = (given ?? (await $.prompt.read()).text).trim()
  if (!draft) {
    $.ui.toast('Type a rough prompt first, then press Prompt Master.')
    return 'Nothing to rewrite: type a rough prompt first.'
  }
  await update($, phase, () => 'working')
  $.ui.status('✦ Prompt Master: rewriting…')
  try {
    const better = await rewrite($, draft)
    if (!better) {
      await update($, phase, () => 'idle')
      return 'Prompt Master got no rewrite back; your draft is unchanged.'
    }
    const filled = await $.prompt.fill({ text: better, mode: 'replace' })
    if (!filled.isFilled) {
      await update($, phase, () => 'idle')
      return `Prompt Master couldn't put the rewrite in your prompt box. Here it is:\n\n${better}`
    }
    await update($, original, () => draft)
    await update($, phase, () => 'undo')
    $.ui.toast('✦ Prompt rewritten. Review it, then send.')
    return 'Prompt rewritten in your prompt box. Review it, then send.'
  } finally {
    $.ui.status(undefined)
    if ((await read($, phase)) === 'working') await update($, phase, () => 'idle')
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'prompt-master',
      description: 'Rewrite your rough prompt (or the text after the command) into a better one',
    })
    return next(e)
  })

  on('command.run', { command: 'prompt-master' }, async ($, e) => {
    const text = await run($, e.args.trim() || undefined)
    return { text, isTextDisplayOnly: true as const }
  })

  // Once the person sends, the Undo offer no longer applies.
  on('prompt.submit', async ($, e, next) => {
    if ((await read($, phase)) === 'undo') await update($, phase, () => 'idle')
    return next(e)
  })

  // The one-click button, in the row directly above the prompt box.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const { Box, Button, Text } = $.ui.resolve(e)
    const now = await read($, phase)

    if (now === 'working') {
      return (
        <Box>
          <Text dimColor>✦ Prompt Master is rewriting your prompt…</Text>
        </Box>
      )
    }

    return (
      <Box flexDirection="row" gap={1}>
        <Button key="prompt-master" label="✦ Prompt Master" variant="primary" onPress={() => void run($)} />
        {now === 'undo' && (
          <Button
            key="prompt-master-undo"
            label="Undo"
            dimColor
            onPress={async () => {
              const before = await read($, original)
              await $.prompt.fill({ text: before, mode: 'replace' })
              await update($, phase, () => 'idle')
            }}
          />
        )}
      </Box>
    )
  })
}
