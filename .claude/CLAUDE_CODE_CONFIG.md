# ⚙️ Claude Code - Configuração Recomendada

## Instalar plugins no Claude Code

```bash
# No terminal, rode:
npx claude plugin install commit-commands
npx claude plugin install pr-review-toolkit
npx claude plugin install plugin-dev
npx claude plugin install agent-sdk-dev
npx claude plugin install update-config
npx claude plugin install keybindings-help
npx claude plugin install fewer-permission-prompts
npx claude plugin install claude-api
npx claude plugin install claude-in-chrome
npx claude plugin install run
npx claude plugin install init
npx claude plugin install security-review
```

## Instalar skills no Claude Code

```bash
npx skills add anthropic-skills/docx
npx skills add anthropic-skills/pptx
npx skills add anthropic-skills/pdf
npx skills add anthropic-skills/xlsx
npx skills add anthropic-skills/docs
npx skills add anthropic-skills/learn
```

## Configurações .claude/settings.json

```json
{
  "permissions": {
    "bash": ["git", "npm", "sqlite3"],
    "mcp": {
      "node": true,
      "python": true
    }
  },
  "hooks": {
    "before-commit": "npm run lint || true",
    "after-merge": "npm install"
  }
}
```

## Fluxo recomendado

1. **Editar código**: use `claude code` ou IDE integrado
2. **Testar**: rode `npm run dev` para ver mudanças em tempo real
3. **Revisar**: use `/code-review` antes de PR
4. **Commit**: `git commit` com bom message
5. **PR**: use `gh pr create` para abrir no GitHub

## Atalhos úteis

| Comando | O que faz |
|---------|-----------|
| `/code-review` | Revisar código da branch |
| `/simplify` | Simplificar código |
| `/run` | Executar o app localmente |
| `/help` | Ajuda do Claude Code |

---

**Tudo configurado!** 🚀
