# Husky guide (for beginners)

This guide explains **what Husky is**, **how it works in iProduce**, and **how to use or change it** — even if you have never used Git hooks before.

---

## What problem does Husky solve?

When you commit code with Git, nothing checks your work by default. You can accidentally commit:

- broken lint rules
- messy formatting
- files that would fail CI later

**Husky** lets the project run small scripts **automatically** at Git moments (like “before a commit”). Those scripts are called **Git hooks**.

Think of it like a bouncer at the door:

```
You:  git commit -m "fix login"
Git:  “Any hooks before I save this?”
Husky: runs .husky/pre-commit
       → lint-staged → ESLint on staged files
       → OK? commit succeeds
       → Fail? commit is blocked
```

---

## Key terms (plain English)

| Term | Meaning |
| --- | --- |
| **Git hook** | A script Git runs at a specific event (commit, push, etc.) |
| **Husky** | A tool that makes Git hooks easy to share in a repo |
| **pre-commit** | Hook that runs *before* a commit is created |
| **lint-staged** | Runs linters only on **staged** files (not the whole repo) |
| **staged files** | Files you added with `git add` that will be in the next commit |
| **prepare script** | An npm script that runs after `npm install` — we use it to turn Husky on |

---

## How Husky is set up in this project

You do **not** need to install Husky from scratch unless you are recreating the setup. It is already configured.

### 1. Packages

In `package.json` (devDependencies):

- `husky` — manages hooks
- `lint-staged` — runs checks on staged files only

### 2. The `prepare` script

```json
"scripts": {
  "prepare": "husky"
}
```

After anyone runs `npm install`, npm runs `prepare`, which activates Husky for that clone.

### 3. The hook file

File: `.husky/pre-commit`

```bash
npx lint-staged
```

Every time you commit, this file runs.

### 4. What lint-staged does

Also in `package.json`:

```json
"lint-staged": {
  "*.{js,jsx,ts,tsx}": [
    "eslint --fix --max-warnings=0"
  ]
}
```

Meaning:

1. Look at staged JS/TS files only
2. Run ESLint and auto-fix what it can (`--fix`)
3. Fail the commit if there are errors **or** warnings left (`--max-warnings=0`)

---

## Day-to-day usage (what you actually do)

### Normal workflow

```bash
# 1. Change code
# 2. Stage files
git add src/components/ui/Button.tsx

# 3. Commit as usual
git commit -m "Update Button styles"
```

Husky runs in the background. If lint passes, the commit completes. If not, Git stops and shows ESLint output.

### If the commit is blocked

1. Read the ESLint errors in the terminal
2. Fix them (or let `--fix` handle auto-fixable ones, then re-stage)
3. Stage again if files changed:

```bash
git add .
git commit -m "Update Button styles"
```

### Run the same checks without committing

```bash
# Whole project lint
npm run lint

# Same as the pre-commit hook
npx lint-staged
```

Useful when you want to clean things up before staging.

---

## First-time setup after cloning

If you just cloned the repo:

```bash
npm install
```

That installs dependencies **and** runs `prepare` → Husky is ready.

### Check that hooks are active

```bash
git config core.hooksPath
```

You should see something like:

```text
.husky/_
```

That means Git is using Husky’s hooks folder.

### If hooks are not running

```bash
npm run prepare
```

Still nothing? Confirm you are in the repo root and that `.husky/pre-commit` exists.

---

## How to set up Husky from scratch (reference)

Use this if you are learning, or recreating the setup in another project.

### Step 1 — Install

```bash
npm install --save-dev husky lint-staged
```

### Step 2 — Initialize Husky

```bash
npx husky init
```

This typically:

- creates `.husky/`
- adds `"prepare": "husky"` to `package.json`
- creates a sample `.husky/pre-commit`

### Step 3 — Edit the pre-commit hook

Replace the sample contents of `.husky/pre-commit` with:

```bash
npx lint-staged
```

### Step 4 — Configure lint-staged

Add to `package.json`:

```json
"lint-staged": {
  "*.{js,jsx,ts,tsx}": [
    "eslint --fix --max-warnings=0"
  ]
}
```

### Step 5 — Commit the config

Commit these so teammates get the same hooks:

- `.husky/pre-commit`
- `package.json` (scripts + lint-staged + deps)
- `package-lock.json`

---

## Adding or changing hooks

### Change what runs on commit

Edit `.husky/pre-commit`. Examples:

```bash
# Current setup
npx lint-staged

# Also run full lint (slower)
npx lint-staged
npm run lint
```

### Add a pre-push hook

Create `.husky/pre-push` (example: block push if build fails):

```bash
npm run build
```

Git will run this before `git push`. Keep it fast if you can — slow hooks frustrate the team.

### Change which files lint-staged checks

Edit the `lint-staged` block in `package.json`. Example adding CSS later:

```json
"lint-staged": {
  "*.{js,jsx,ts,tsx}": [
    "eslint --fix --max-warnings=0"
  ],
  "*.css": [
    "echo \"CSS staged — add a formatter here if needed\""
  ]
}
```

---

## Skipping hooks (use rarely)

Sometimes you need an emergency commit. You *can* skip hooks:

```bash
git commit -m "WIP" --no-verify
```

**Avoid this in normal work.** It bypasses the safety net the team relies on. Prefer fixing the lint issue instead.

---

## Common questions

### “Why only staged files?”

Linting the whole repo on every commit is slow. `lint-staged` checks only what you are about to commit — faster and more focused.

### “Will Husky run on CI (GitHub Actions)?”

Usually you still run `npm run lint` / `npm run build` in CI. Husky protects **local commits**; CI protects the **shared branch**. Both are useful.

### “Do I commit the `.husky/_` folder?”

Husky manages internal files under `.husky/_`. You mainly care about hook files you create, like `.husky/pre-commit`. Keep those in Git so everyone shares the same rules.

### “I’m on Windows — does this work?”

Yes. This project uses Husky 9 with `core.hooksPath` pointing at `.husky/_`. Use Git Bash, or a terminal that can run the hook scripts. If something fails, run `npm run prepare` again from the project root.

### “The hook fixed my file — why is my commit empty / weird?”

ESLint `--fix` may change files after you staged them. lint-staged usually re-stages fixes. If a commit looks wrong:

```bash
git status
git diff
git add <fixed-files>
git commit -m "your message"
```

---

## Quick cheat sheet

| Goal | Command / action |
| --- | --- |
| Install deps + enable hooks | `npm install` |
| Re-enable hooks | `npm run prepare` |
| Commit (hooks run automatically) | `git commit -m "..."` |
| Lint whole project | `npm run lint` |
| Run pre-commit checks manually | `npx lint-staged` |
| Edit commit checks | Edit `.husky/pre-commit` and/or `lint-staged` in `package.json` |
| Skip hooks (emergency only) | `git commit --no-verify` |

---

## Related files in this repo

| Path | Role |
| --- | --- |
| `.husky/pre-commit` | Runs before each commit |
| `package.json` → `prepare` | Activates Husky after install |
| `package.json` → `lint-staged` | Defines which checks run on staged files |
| `eslint.config.mjs` | ESLint rules used by those checks |
| [README.md](../README.md) | Short summary of scripts and hooks |

For official docs, see [Husky](https://typicode.github.io/husky/) and [lint-staged](https://github.com/lint-staged/lint-staged).
