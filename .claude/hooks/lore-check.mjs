// The SessionStart hook in .claude/settings.json: once a day, asks lore's repo
// for the tip of main and, if it isn't the commit in .lore.json, says there are
// changes to pull. It never pulls, never fails a session, and keeps the date it
// last asked in .claude/lore/, which git ignores. docs/features/update-check.md
// in lore holds why.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const project = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const checked = join(project, '.claude/lore/checked');

const read = (path) => {
    try {
        return readFileSync(path, 'utf8');
    } catch {
        return null;
    }
};

function check() {
    const state = JSON.parse(read(join(project, '.lore.json')) ?? 'null');
    if (!state?.commit || !state.repo || state.startupCheck === false) return;

    const now = new Date();
    const today = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, '0'),
        String(now.getDate()).padStart(2, '0')
    ].join('-');
    if (read(checked)?.trim() === today) return;

    const asked = spawnSync('git', ['ls-remote', '--', state.repo, 'HEAD'], {
        encoding: 'utf8',
        timeout: 5000,
        stdio: ['ignore', 'pipe', 'ignore'],
        env: { ...process.env, GIT_TERMINAL_PROMPT: '0' }
    });
    const tip = asked.status === 0 && asked.stdout.split(/\s/)[0];
    if (!tip) return;

    mkdirSync(join(project, '.claude/lore'), { recursive: true });
    writeFileSync(checked, `${today}\n`);
    if (tip === state.commit) return;

    const line = 'lore has changes: run `lore pull`';
    console.log(
        JSON.stringify({
            systemMessage: line,
            hookSpecificOutput: {
                hookEventName: 'SessionStart',
                additionalContext: `${line}. Mention it if it is relevant, but don't pull unless the user asks.`
            }
        })
    );
}

try {
    check();
} catch {
    // Quiet about its own errors: the check must never get in the way
}
