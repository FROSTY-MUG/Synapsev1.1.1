# Synapse Skills System

Synapse Skills are modular, inspectable AI workflows that run inside **Skills Studio** and **Velyra AI**.

## Skill Structure

Each skill in `lib/skills.ts` defines:

- `id`: Unique kebab-case identifier
- `name`: Human-readable title
- `version`: Semantic version string
- `category`: `Finance` | `Operations` | `Research` | `Custom`
- `command`: Slash trigger (e.g. `/audit`, `/forecast`)
- `permissions`: Declared capability scopes (e.g. `transactions:read`)
- `promptTemplate`: Deterministic prompt instructions

## Exporting as `SKILL.md`

Inside the **Skills** desktop app, any skill can be copied or downloaded as a portable `*-SKILL.md` file with YAML frontmatter for sharing across repositories and teams.
