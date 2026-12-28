# Host Monitor for Orca

[English](README.md) · [简体中文](README.zh-CN.md)

Shows live **CPU**, **RAM**, **disk usage**, and **network throughput** in Orca's bottom status bar on **Windows**, **macOS**, and **Linux**.

Items turn warning color at **70%** usage and danger (red) at **90%**.

## Preview

![Host Monitor for Orca preview](assets/preview.png)

## Platform support

| Metric | Windows | macOS | Linux |
| :--- | :--- | :--- | :--- |
| CPU & RAM | Node.js `os` | Node.js `os` | Node.js `os` |
| Disk | `fs.statfs` (`%SystemDrive%\`, default `C:\`) | `fs.statfs` (`/`) | `fs.statfs` (`/`) |
| Network | `typeperf / netstat -e` | `netstat -ibn` (non-loopback `<Link#>` rows) | `/proc/net/dev` (excluding `lo`) |

Windows uses a bounded typeperf stream for network rates and committed memory (VM) on Spanish and English Windows. When those counters are unavailable, the panel uses netstat for network rates and displays physical RAM alone.

If network metrics are unavailable on a system, the rest of the monitor keeps running without spamming logs.

## Settings

| Key | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `diskPath` | string | `""` | Drive or mount point to monitor (`C:\`, `/`, `/home`, etc.). Empty = automatic. |
| `refreshSeconds` | integer (2–30) | `3` | Refresh cadence in seconds for CPU, RAM, and network. Disk refreshes every 30 s. |
| `showNetwork` | boolean | `true` | Toggle the network speed status bar item. |
| `language` | string | `"auto"` | Display language (`auto`, `en`, `zh-CN`, `es`, `ja`, `ko`, `pt-BR`, `de`, `fr`, `ru`). |

Supported languages: `en`, `zh-CN`, `es`, `ja`, `ko`, `pt-BR`, `de`, `fr`, `ru`.

## Install

```sh
orca plugin install https://github.com/gomez5757/orca-plugin-monitor-equipo
```

Or validate and load locally:

```sh
orca plugin validate .
orca plugin dev watch .
```

## Capabilities

- `settings:own` — reads the plugin's own settings (`diskPath`, `refreshSeconds`, `showNetwork`, `language`).

## Resumen en español

Plugin para Orca que muestra **CPU**, **RAM**, **espacio en disco** y **velocidad de red** en la barra inferior. Funciona en **Windows**, **macOS** y **Linux** sin rutas fijas (`diskPath` vacío detecta automáticamente el disco del sistema). Permite ajustar el disco, los segundos de actualización (2–30, por defecto 3) y ocultar o mostrar la red.

## License

MIT © 2026 gomez5757
