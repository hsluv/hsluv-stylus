const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { mkdtempSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');

const project = mkdtempSync(join(tmpdir(), 'hsluv-stylus-package-'));
const npm = (args, cwd) => execFileSync(process.execPath, [process.env.npm_execpath, ...args], {
    cwd,
    encoding: 'utf8',
});

try {
    const [{ filename }] = JSON.parse(npm(['pack', '--json', '--pack-destination', project], __dirname));
    writeFileSync(join(project, 'package.json'), JSON.stringify({ private: true }));
    npm(['install', '--ignore-scripts', '--no-audit', './' + filename], project);

    const css = execFileSync(process.execPath, ['-e', `
        const stylus = require('stylus');
        const plugin = require('hsluv-stylus');
        process.stdout.write(stylus('.example\\n  color hsluv(60deg, 10%, 10%)').use(plugin()).render());
    `], { cwd: project, encoding: 'utf8' });
    assert.equal(css, '.example {\n  color: #1d1b19;\n}\n');
    console.log('packed install rendered successfully');
} finally {
    rmSync(project, { recursive: true, force: true });
}
