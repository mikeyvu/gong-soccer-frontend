# Rules for Claude

## Committing and pushing

- **Never commit or push plan docs.** Plans (implementation plans, rebuild plans, phase plans) stay local.
- Write plans under `docs/plans/` (or `plans/`, or name them `*.plan.md`). These paths are in `.gitignore`.
- If you write a plan anywhere else, add its path to `.gitignore` before committing.
- Before every commit, check `git status` and make sure no plan doc is staged.
