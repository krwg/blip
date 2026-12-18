<div align="center">

# BLIP

BLIP — десктопный мессенджер без серверов для машин в одной LAN или VPN: текст, файлы и звонки WebRTC без аккаунтов и инфраструктуры. Пиры находят друг друга через UDP-broadcast и mDNS; каждая пара говорит по одной зашифрованной TCP-сессии. До 64 участников в сети (ID 1–64).

[![Stable](https://img.shields.io/github/v/release/krwg/blip?label=stable)](https://github.com/krwg/blip/releases/latest)
[![Rust beta](https://img.shields.io/github/v/release/krwg/blip?include_prereleases&filter=*beta*&label=Rust%20beta)](https://github.com/krwg/blip/releases?q=prerelease%3Atrue)
[![Downloads](https://img.shields.io/github/downloads/krwg/blip/total)](https://github.com/krwg/blip/releases)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![CI](https://img.shields.io/github/actions/workflow/status/krwg/blip/ci.yml?branch=main)](https://github.com/krwg/blip/actions/workflows/ci.yml)

[English](README.md) · [Сайт](https://krwg.github.io/blip/) · [Issues](https://github.com/krwg/blip/issues) · [Релизы](https://github.com/krwg/blip/releases)

</div>

## Статус

| Линейка | Роль |
|---------|------|
| **[2.5.0 Spark](https://github.com/krwg/blip/releases/tag/v2.5.0)** | Стабильная — последний Electron-клиент; полный набор (группы, BEACON, SteamLAN, CraftUI/NestUI) |
| **Rust 3.x (Tauri)** | Пререлиз — перепис mesh; актуальный тег смотрите на бейдже **Rust beta** |

Для повседневной работы ставьте **2.5.0**. Rust — только если нужен ранний доступ и вы готовы к пробелам (на этом пути пока нет групп / BEACON / SteamLAN).

## Быстрый старт

1. Скачайте **2.5.0** с [Releases](https://github.com/krwg/blip/releases/tag/v2.5.0) (Windows 10/11, macOS 12+, Linux `.AppImage` / `.deb`).
2. Разрешите в фаерволе **UDP 42069** и **TCP 42070**.
3. Запустите BLIP на двух устройствах в одной LAN или VPN и выберите разные ID (1–64).

Сборки пока без цифровой подписи. Windows SmartScreen / macOS Gatekeeper могут ругаться — *Подробнее → Выполнить в любом случае* или ПКМ → *Открыть*. Проверяйте загрузки по SHA-256:

| Файл | SHA-256 |
|------|---------|
| `BLIP-Setup-2.5.0.exe` | `3dd355ecb6809a73aa2fb4d37d284e70722f85b926342e77bd81ac6db83b75a6` |
| `BLIP-2.5.0-Portable.exe` | `d72868d2050b4c4739bd197b25f4aece7e19c4c95c54e8163782bfafe579462e` |
| `BLIP-2.5.0-linux-x86_64.AppImage` | `4161a4fb1531093899ccaaaf9e3a3ca8a617902c3bde5853791f1f5c67a79069` |
| `BLIP_2.5.0_linux_amd64.deb` | `aeb750b007a5291f1e1d17361073fab7b9207a8cd8d88c0cbb9a56fe340034c3` |

Два процесса BLIP на одном ПК не заработают — оба занимают одни и те же порты. Нужна вторая машина, ВМ с bridged-сетью или VPN между хостами.

## Чем BLIP отличается

- Нет аккаунтов и центральных серверов — обнаружение только в вашей сети
- Прямой mesh: чат, файлы и сигнализация звонков в одной TCP-сессии на пира
- Звонки WebRTC без медиа-релея (пиры должны доставать друг друга)
- Скины CraftUI (pixel) и NestUI; UI EN/RU на Electron-линейке
- Опционально по LAN: группы, BEACON, SteamLAN, Signal Corps Projects

Полный каталог: [docs/features.md](docs/features.md) (на английском).

## Как это устроено

```mermaid
flowchart LR
  subgraph Host["Хост"]
    UDP[UDP Discovery :42069]
    TCP[TCP Mesh :42070]
    MDNS[mDNS]
  end
  subgraph UI["Интерфейс"]
    Nest[Chat / Peers / Dial]
    RTC[WebRTC]
  end
  UDP --> Nest
  TCP --> Nest
  MDNS --> UDP
  Nest --> RTC
  TCP -. сигнализация .-> RTC
```

| Порт | Назначение |
|------|------------|
| UDP `42069` | Анонс пиров |
| TCP `42070` | Handshake, чат, сигнализация звонков, файлы |

**Безопасность (Electron Spark).** У каждого устройства ключ Ed25519: им подписываются UDP-анонсы и TCP handshake. После handshake между Electron-пирами полезные данные идут через X25519 + AES-GCM. Доверие — TOFU: первый принятый ключ для BLIP ID запоминается; смена ключа у того же ID отклоняется, пока не сбросите known peers / не подтвердите заново.

BLIP ID 1–64 — это номер для набора, а не криптографическая личность: любой хост в подсети может занять свободный номер. Подпись мешает подделать анонс уже известного пира, но не защищает от злонамеренного узла в LAN; первый контакт уязвим к MITM, пока TOFU не закрепит ключ. Сессии со стеком Rust beta после TOFU идут по переходному plaintext-мосту — см. заметки к 2.5.0.

## Ограничения

- Фиксированные порты; один запущенный экземпляр на машину
- Нет релея и обхода NAT — один L2-сегмент или VPN, который связывает пиров
- Установщики без подписи (см. таблицу SHA-256 выше)
- Только десктоп (мобильного клиента нет)

## Сборка из исходников

Стабильный Electron — тег [`v2.5.0`](https://github.com/krwg/blip/tree/v2.5.0) / ветка `release/2.5.0-spark`. Текущий `main` — Tauri/Rust-бета:

```bash
git clone https://github.com/krwg/blip.git
cd blip/ui
npm ci
npm run tauri:dev
```

Нужны Rust stable, Node (см. `.nvmrc`) и [зависимости Tauri 2](https://v2.tauri.app/start/prerequisites/). См. [CONTRIBUTING.md](CONTRIBUTING.md).

## Документация

| | |
|--|--|
| [docs/features.md](docs/features.md) | Каталог возможностей (Spark) |
| [docs/usage.md](docs/usage.md) | Обход интерфейса |
| [docs/shortcuts.md](docs/shortcuts.md) | Горячие клавиши |
| [docs/troubleshooting.md](docs/troubleshooting.md) | Типовые сбои |
| [docs/stack.md](docs/stack.md) | Electron vs Tauri |
| [docs/design-tokens.md](docs/design-tokens.md) | Токены CraftUI |
| [CHANGELOG.md](CHANGELOG.md) | История версий |
| [SECURITY.md](SECURITY.md) | Сообщения об уязвимостях |

## Лицензия

[MIT](LICENSE) · [krwg](https://github.com/krwg)
