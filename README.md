# StarPort

## 待发布：聊天保存保护恢复

- 单聊或群聊重新读取成功后，立即撤下该聊天的旧保存保护提示，无需等待下一次保存；其他插件的提示不受影响。
- 切换聊天或插件主动取消读取请求时，不将取消误记成存档损坏，避免拦截已加载聊天的 MVU 变量保存；先前真实读取失败的保护继续保留。
- 3.7.30 的后台读取误判及假成功保存问题已由 3.7.31 修复，本次补齐恢复与取消路径。

[星港 3.7.19 更新说明](docs/release-3.7.19.md)

[星港 3.7.18 更新说明](docs/release-3.7.18.md)

[星港 3.7.17 更新说明](docs/release-3.7.17.md)

[星港 3.7.16 更新说明](docs/release-3.7.16.md)

[星港 3.7.15 更新说明](docs/release-3.7.15.md)

[星港 3.7.13 更新说明](docs/release-3.7.13.md)

[星港 3.7.12 更新说明](docs/release-3.7.12.md)

[星港 3.7.11 更新说明](docs/release-3.7.11.md)

[星港 3.7.10 更新说明](docs/release-3.7.10.md)

[星港 3.7.9 更新说明](docs/release-3.7.9.md)

[星港 3.7.8 更新说明](docs/release-3.7.8.md)

[星港 3.7.7 更新说明](docs/release-3.7.7.md)

Personal UI & workflow utility bundle.

## Build & Test

```bash
npm install
npm test
npm run typecheck
npm run build
```

## License

GNU Affero General Public License v3.0 — see [LICENSE](./LICENSE).
