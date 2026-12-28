// The PostToolUse hook in .claude/settings.json: formats the one file Claude
// just wrote or edited, whose path is in the hook's input on stdin. Only files
// inside the project: Prettier runs any config it finds above the file, so a
// file elsewhere could run code from a folder the project doesn't control.
import { spawnSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';

const project = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const input = JSON.parse(readFileSync(0, 'utf8')).tool_input ?? {};
const path = input.file_path ?? input.notebook_path;

// Both resolved through symlinks, so a link can't lead the file out
function insideProject(path) {
    try {
        const rel = relative(
            realpathSync(project),
            realpathSync(resolve(project, path))
        );
        return (
            rel !== '' &&
            rel !== '..' &&
            !rel.startsWith(`..${sep}`) &&
            !isAbsolute(rel)
        );
    } catch {
        return false;
    }
}

if (path && insideProject(path)) {
    spawnSync(
        'npx',
        ['--no-install', 'prettier', '--write', '--ignore-unknown', '--', path],
        { cwd: project, stdio: 'ignore' }
    );
}
