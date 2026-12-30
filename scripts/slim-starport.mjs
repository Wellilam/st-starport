import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { slimExtension } from './slim-extension.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = process.argv[2] ? resolve(process.argv[2]) : existsSync(join(here, 'manifest.json')) ? here : dirname(here);
const mib = bytes => (bytes / 1024 / 1024).toFixed(2) + ' MiB';

try {
    const manifest = join(root, 'manifest.json');
    if (!existsSync(manifest)) throw new Error('请把星港安装文件夹拖到启动器上，或在命令后指定星港目录。');
    const info = JSON.parse(readFileSync(manifest, 'utf8'));
    if (info.author !== 'Wellilam' || info.generate_interceptor !== 'stmThinkInterceptor' || !/^dist\/(entry-[^/]+|index)\.js$/.test(info.js)
        || !existsSync(join(root, info.js))) {
        throw new Error('没有识别到可运行的星港安装，已停止。');
    }
    console.log('星港', info.version, root);
    console.log('正在检查本地 Git 历史，请勿关闭窗口或同时更新扩展。');
    const result = await slimExtension(root);
    if (result.reason) {
        console.log('未执行瘦身。' + result.reason);
    } else {
        console.log('瘦身完成。原占用 ' + mib(result.before) + '，现占用 ' + mib(result.after) + '，已释放 ' + mib(result.before - result.after) + '。');
        console.log('安装文件和当前版本未变，后续仍可使用酒馆的一键更新。');
    }
} catch (error) {
    if (error.code === 'ENOENT' && error.syscall === 'spawn git') console.error('找不到 Git，请在安装了 Git 的酒馆主机运行。');
    else if (error.cmd) console.error('Git 检查未通过，请确认目录权限、可用空间及 Git 版本。', error.code);
    else console.error('瘦身未完成。', error.message);
    if (existsSync(join(root, '.extension-slim.lock', 'old'))) console.error('旧历史仍保存在 .extension-slim.lock/old，请保留此目录并按说明恢复。');
    process.exitCode = 1;
}
