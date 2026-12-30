// Shared verbatim by the standalone StarPort tool and Astra's server.
// Only the local repository is read. Never check out a file or execute an extension.
import { execFile } from 'node:child_process';
import fs, { existsSync, lstatSync } from 'node:fs';
import { cp, lstat, mkdir, readdir, rename, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile);
const workName = '.extension-slim.lock';
const disposable = new Set(['objects', 'logs', 'shallow', 'FETCH_HEAD', 'ORIG_HEAD']);

async function git(dir, ...args) {
    const { stdout } = await run('git', ['--no-optional-locks', '-c', 'core.fsmonitor=false', '-C', dir, ...args], {
        windowsHide: true, timeout: 120000,
        env: { ...process.env, GIT_ALLOW_PROTOCOL: 'file', GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0' },
    });
    return stdout.trim();
}

async function sizeOf(directory) {
    let bytes = 0;
    for (const entry of await readdir(directory, { withFileTypes: true })) {
        const path = join(directory, entry.name);
        if (entry.isDirectory()) bytes += await sizeOf(path);
        else if (entry.isFile()) bytes += (await lstat(path)).size;
        else throw new Error('Git 目录含链接或特殊文件，已停止。');
    }
    return bytes;
}

// A standard installation has one local branch tracking the matching origin branch.
// Keep tags, including annotated tags. Do not discard other refs or local-only objects.
async function inspect(root, meta) {
    const keys = (await git(root, 'config', '--local', '--no-includes', '--name-only', '--list')).split('\n');
    const branch = await git(root, 'branch', '--show-current');
    const local = 'refs/heads/' + branch;
    const remote = 'refs/remotes/origin/' + branch;
    if (!branch || branch.startsWith('-') || keys.some(key =>
        !/^(core\.(repositoryformatversion|filemode|bare|logallrefupdates|symlinks|ignorecase|precomposeunicode)|remote\.origin\.(url|fetch|tagopt))$/.test(key)
        && key !== 'branch.' + branch + '.remote' && key !== 'branch.' + branch + '.merge')) {
        return { reason: '分支或 Git 配置经过自定义' };
    }
    const refs = await git(root, 'for-each-ref', '--format=%(refname) %(objectname)');
    const head = await git(root, 'rev-parse', 'HEAD');
    const lines = refs.split('\n');
    if (!lines.includes(remote + ' ' + head) || await git(root, 'rev-parse', '--symbolic-full-name', '@{u}') !== remote
        || lines.some(line => !line.startsWith('refs/tags/') && ![local, remote, 'refs/remotes/origin/HEAD'].includes(line.split(' ')[0]))) {
        return { reason: '有其他分支、暂存记录或尚未同步的提交' };
    }
    if (await git(root, 'status', '--porcelain', '--untracked-files=no')) return { reason: '存在未提交的修改' };
    if (await git(root, 'ls-files', '--stage', '--', '.gitmodules')) return { reason: '仓库使用了子模块' };
    const busy = ['worktrees', 'modules', 'objects/info/alternates', 'rebase-apply', 'rebase-merge', 'sequencer',
        'MERGE_HEAD', 'CHERRY_PICK_HEAD', 'REVERT_HEAD', 'BISECT_START', 'config.worktree'];
    if (busy.some(name => existsSync(join(meta, name))) || (await readdir(meta)).some(name => name.endsWith('.lock'))) {
        return { reason: 'Git 正在操作或使用了特殊工作树' };
    }
    if (existsSync(join(meta, 'hooks')) && (await readdir(join(meta, 'hooks'))).some(name => !name.endsWith('.sample'))) {
        return { reason: '存在自定义 Git 钩子' };
    }
    return { branch, refs, head };
}

export async function slimExtension(folder, minimumBytes = 0) {
    const root = resolve(folder);
    const original = join(root, '.git');
    const work = join(root, workName);
    if (process.env.GIT_DIR || process.env.GIT_WORK_TREE || process.env.GIT_INDEX_FILE || process.env.GIT_OBJECT_DIRECTORY || process.env.GIT_COMMON_DIR) {
        return { reason: '检测到外部 Git 工作环境' };
    }
    if (existsSync(work)) return { reason: '正在瘦身或存在未完成的备份，请检查 ' + workName };
    if (!lstatSync(root).isDirectory() || !lstatSync(original, { throwIfNoEntry: false })?.isDirectory()) {
        return { reason: '仅支持独立 Git 安装目录' };
    }
    const before = await sizeOf(original);
    if (before < minimumBytes) return { reason: '未达到自动瘦身阈值', before };
    const state = await inspect(root, original);
    if (state.reason) return { reason: state.reason, before };
    if (await git(root, 'fsck', '--connectivity-only', '--no-reflogs', '--unreachable', '--no-progress')) {
        return { reason: '存在仅保留在本地历史中的对象', before };
    }

    const candidate = join(work, 'new');
    const backup = join(work, 'old');
    const pack = join(work, 'pack');
    await mkdir(work, { mode: 0o700 });
    try {
        await git(root, 'init', '--bare', '--quiet', pack);
        await git(pack, 'fetch', '--quiet', '--depth=1', '--no-tags', '--no-write-fetch-head', '--no-auto-maintenance',
            pathToFileURL(root).href, 'refs/heads/' + state.branch, '+refs/tags/*:refs/tags/*');
        // Retain the original index, config, refs and local exclusions verbatim.
        await mkdir(candidate, { mode: lstatSync(original).mode });
        for (const name of await readdir(original)) {
            if (!disposable.has(name)) await cp(join(original, name), join(candidate, name), { recursive: true, verbatimSymlinks: true });
        }
        await rename(join(pack, 'objects'), join(candidate, 'objects'));
        if (existsSync(join(pack, 'shallow'))) await rename(join(pack, 'shallow'), join(candidate, 'shallow'));
        const check = (...args) => git(root, '--git-dir=' + candidate, '--work-tree=' + root, ...args);
        await check('fsck', '--connectivity-only', '--no-progress');
        if (await check('rev-parse', 'HEAD') !== state.head || await check('status', '--porcelain', '--untracked-files=no')) {
            throw new Error('新索引与安装文件不一致。');
        }
        const after = await sizeOf(candidate);
        if (after >= before) return { reason: '已没有可释放的历史空间', before };
        const current = await inspect(root, original);
        if (current.head !== state.head || current.refs !== state.refs || current.branch !== state.branch) {
            throw new Error('准备期间仓库发生变化，已取消。');
        }
        // External Git processes do not participate in the host's queue.
        for (const name of ['config', 'HEAD', 'index']) {
            if (!fs.readFileSync(join(original, name)).equals(fs.readFileSync(join(candidate, name)))) {
                throw new Error('准备期间 Git 配置或索引发生变化，已取消。');
            }
        }
        // No await between renames. Keep the old directory until the live Git checks pass.
        fs.renameSync(original, backup);
        try {
            fs.renameSync(candidate, original);
            if (fs.readdirSync(backup).some(name => name.endsWith('.lock'))
                || await git(root, 'rev-parse', 'HEAD') !== state.head || await git(root, 'status', '--porcelain', '--untracked-files=no')) {
                throw new Error('切换后的版本检查未通过。');
            }
        } catch (error) {
            if (existsSync(original)) fs.renameSync(original, candidate);
            fs.renameSync(backup, original);
            throw error;
        }
        await rm(backup, { recursive: true });
        return { before, after };
    } finally {
        // If rollback itself failed, leave both copies for recovery.
        if (!existsSync(backup)) await rm(work, { recursive: true });
    }
}
