# Prompt Master

Prompt Master is a Claude Code plugin that turns a rough draft into a clear, effective prompt before you send it. Type what you want in your own words and press one button. Prompt Master rewrites it to put the goal first and add context, requirements and the output you want. It keeps your facts, names and constraints as they are and invents nothing. If something essential is missing, it adds a placeholder like `[your audience]` for you to fill in.

## Usage

1. Type a rough prompt in the prompt box. Don't send it yet.
2. Press **✦ Prompt Master** above the prompt box. The rewrite replaces your draft.
3. Review it and send it, or press **Undo** to get your draft back.

You can also run `/prompt-master` to rewrite what's in the prompt box, or `/prompt-master <your draft>` to rewrite the text you give it.

## Install

In Claude Code on your computer:

```
/plugin marketplace add bkimpo44-cmd/prompt-master
/plugin install prompt-master@prompt-master
```

From a terminal, the same commands are `claude plugin marketplace add bkimpo44-cmd/prompt-master` and `claude plugin install prompt-master@prompt-master`.

### Cloud sessions (web and mobile)

`/plugin` isn't available in cloud sessions. Instead, commit this `.claude/settings.json` to any repository you work in. Sessions started on that repository will then load Prompt Master automatically:

```json
{
  "extraKnownMarketplaces": {
    "prompt-master": {
      "source": { "source": "github", "repo": "bkimpo44-cmd/prompt-master" }
    }
  },
  "enabledPlugins": { "prompt-master@prompt-master": true }
}
```

## How it works

Prompt Master sends your draft to Claude (Sonnet) with instructions to act as a prompt engineer, then puts the result back in your prompt box. Nothing is sent to the conversation until you send it yourself.

## License

[MIT](LICENSE)
