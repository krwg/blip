<div align="center">

<img src="docs/og-image.png" alt="BLIP — Интернета нет. Сеть есть." width="840" />

# BLIP

BLIP — десктопный мессенджер без серверов для машин в одной LAN или VPN: текст, файлы и звонки WebRTC без аккаунтов и инфраструктуры. Пиры находят друг друга через UDP-broadcast и mDNS; каждая пара говорит по одной зашифрованной TCP-сессии. До 64 участников в сети (ID 1–64).

[![Stable](https://img.shields.io/github/v/release/krwg/blip?label=stable)](https://github.com/krwg/blip/releases/latest)
[![beta](https://img.shields.io/github/v/release/krwg/blip?include_prereleases&filter=*beta*&label=beta)](https://github.com/krwg/blip/releases?q=prerelease%3Atrue)
[![Downloads](https://img.shields.io/github/downloads/krwg/blip/total)](https://github.com/krwg/blip/releases)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![CI](https://img.shields.io/github/actions/workflow/status/krwg/blip/ci.yml?branch=main)](https://github.com/krwg/blip/actions/workflows/ci.yml)
[![Windows](https://img.shields.io/badge/Windows-10%2F11-0078D6?logo=windows&logoColor=white)](https://github.com/krwg/blip/releases/latest)
[![macOS](https://img.shields.io/badge/macOS-12%2B-111111?logo=apple&logoColor=white)](https://github.com/krwg/blip/releases/latest)
[![Linux](https://img.shields.io/badge/Linux-AppImage%20%7C%20deb-FCC624?logo=linux&logoColor=black)](https://github.com/krwg/blip/releases/latest)

[English](README.md) · [Сайт](https://krwg.github.io/blip/) · [Issues](https://github.com/krwg/blip/issues) · [Релизы](https://github.com/krwg/blip/releases)

</div>

## Статус

| Линейка | Роль |
|---------|------|
| **[Stable / Spark](https://github.com/krwg/blip/releases/latest)** | Последний Electron-клиент — полный набор (группы, BEACON, SteamLAN, CraftUI/NestUI). Номер версии — на бейдже **stable**. |
| **Rust 3.x (Tauri)** | Пререлиз переписа mesh — актуальный тег на бейдже **beta** |

Для повседневной работы ставьте [последний stable](https://github.com/krwg/blip/releases/latest). Rust — только для раннего доступа; на этом пути пока нет групп / BEACON / SteamLAN.

## Быстрый старт

1. Скачайте последний stable с [Releases](https://github.com/krwg/blip/releases/latest) (Windows 10/11, macOS 12+, Linux `.AppImage` / `.deb`).
2. Разрешите в фаерволе **UDP 42069** и **TCP 42070**.
3. Запустите BLIP на двух устройствах в одной LAN или VPN и выберите разные ID (1–64).

Сборки не подписаны у Apple/Microsoft, поэтому SmartScreen / Gatekeeper могут ругаться (*Подробнее → Выполнить в любом случае* или ПКМ → *Открыть*). Рядом с установщиками в релизе лежит файл `SHA256SUMS`:

```bash
# скачайте ассет и SHA256SUMS с той же страницы релиза
sha256sum -c SHA256SUMS --ignore-missing
# Windows (PowerShell): Get-FileHash .\BLIP-Setup-*.exe -Algorithm SHA256
```

Хэш со страницы релиза ловит битую загрузку. Он **не** доказывает, что релиз не подменили при компрометации аккаунта или репозитория на GitHub. Для происхождения CI-артефактов смотрите [artifact attestations](https://docs.github.com/en/actions/security-guides/using-artifact-attestations-to-establish-provenance-for-builds) (`actions/attest-build-provenance`) и проверяйте через `gh attestation verify <файл> --repo krwg/blip`, когда к релизу приложена attestation.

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

BLIP ID 1–64 — это номер для набора, а не криптографическая личность: любой хост в подсети может занять свободный номер. Подпись мешает подделать анонс уже известного пира, но не защищает от злонамеренного узла в LAN; первый контакт уязвим к MITM, пока TOFU не закрепит ключ. Сессии со стеком Rust beta после TOFU идут по переходному plaintext-мосту — см. заметки Spark на [Releases](https://github.com/krwg/blip/releases/latest).

## Ограничения

- Фиксированные порты; один запущенный экземпляр на машину
- Нет релея и обхода NAT — один L2-сегмент или VPN, который связывает пиров
- Установщики без vendor-подписи; используйте `SHA256SUMS` / attestations выше
- Только десктоп (мобильного клиента нет)

## Сборка из исходников

Стабильный Electron собирается из Spark-ветки (`release/2.5.0-spark` / тег [latest stable](https://github.com/krwg/blip/releases/latest)). Текущий `main` — Tauri/Rust-бета:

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
