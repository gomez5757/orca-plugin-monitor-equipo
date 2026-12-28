[English](README.md) · 简体中文

# 本机监控（Orca 插件）

在 Orca 底部状态栏实时显示 **CPU**、**内存（RAM）**、**磁盘占用**与**网络速率**，支持 **Windows**、**macOS** 和 **Linux**。

当使用率达到 **70%** 时显示警告色，达到 **90%** 时变为危险红色。

## 预览

![预览](assets/preview.png)

## 平台支持

| 指标 | Windows | macOS | Linux |
| :--- | :--- | :--- | :--- |
| CPU 与内存 | Node.js `os` | Node.js `os` | Node.js `os` |
| 磁盘 | `fs.statfs`（`%SystemDrive%\`，默认 `C:\`） | `fs.statfs`（`/`） | `fs.statfs`（`/`） |
| 网络 | `typeperf / netstat -e` | `netstat -ibn`（非回环 `<Link#>` 行） | `/proc/net/dev`（排除 `lo`） |

在西班牙语和英语 Windows 上，插件通过 typeperf 定期读取网络速率和已提交内存（VM）。计数器不可用时，网络速率回退至 netstat，内存只显示物理 RAM。

若某个系统上无法读取网络指标，其余监控项仍会正常运行，不会刷屏报错。

## 设置项

| 键名 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `diskPath` | 字符串 | `""` | 要监控的盘符或挂载点（如 `C:\`、`/`、`/home`）。留空则自动选择系统盘。 |
| `refreshSeconds` | 整数（2–30） | `3` | CPU、内存与网络的刷新间隔（秒）。磁盘固定每 30 秒刷新一次。 |
| `showNetwork` | 布尔值 | `true` | 是否在状态栏显示网络速率项。 |
| `language` | 字符串 | `"auto"` | 显示语言（`auto`、`en`、`zh-CN`、`es`、`ja`、`ko`、`pt-BR`、`de`、`fr`、`ru`）。 |

**支持 9 种语言：** `en`、`zh-CN`、`es`、`ja`、`ko`、`pt-BR`、`de`、`fr`、`ru`（默认 `auto` 自动检测）。

## 安装

```sh
orca plugin install https://github.com/gomez5757/orca-plugin-monitor-equipo
```

本地验证与加载：

```sh
orca plugin validate .
orca plugin dev watch .
```

## 权限

- `settings:own` — 读取插件自身设置（`diskPath`、`refreshSeconds`、`showNetwork`、`language`）。

## 许可证

MIT © 2026 gomez5757
