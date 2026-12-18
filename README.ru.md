<div align="center">

# BLIP

**P2P-мессенджер для локальных сетей.** Без облака, без серверов, без аккаунтов.  
Текст, голос и видео между машинами в одной LAN или VPN. Выберите ID от 1 до 64, откройте BLIP на двух машинах — они найдут друг друга.

*You're on the grid. You're the signal.*

[![Release](https://img.shields.io/github/v/release/krwg/blip?style=for-the-badge&labelColor=0a0a0a&color=00ffc8)](https://github.com/krwg/blip/releases)
[![Downloads](https://img.shields.io/github/downloads/krwg/blip/total?style=for-the-badge&labelColor=0a0a0a&color=00ffc8&logo=github)](https://github.com/krwg/blip/releases)
[![License](https://img.shields.io/badge/License-MIT-00ffc8?style=for-the-badge&labelColor=0a0a0a)](LICENSE)
[![P2P](https://img.shields.io/badge/P2P-LAN%20%2F%20VPN-00ffc8?style=for-the-badge&labelColor=0a0a0a)]()
[![Platform](https://img.shields.io/badge/Windows%20%7C%20macOS%2012%2B%20%7C%20Linux-0078D6?style=for-the-badge&labelColor=0a0a0a)]()

[English](README.md) · [Сайт](https://krwg.github.io/blip/) · [Issues](https://github.com/krwg/blip/issues) · [Релизы](https://github.com/krwg/blip/releases)

</div>

**Переписывание на Rust.** Следующая крупная линейка носит кодовое имя **Rust**: оболочка и сетевой стек переносятся на **Tauri 2 + Rust** (NestUI остаётся в webview). **[3.0.0-beta.1](https://github.com/krwg/blip/releases/tag/v3.0.0-beta.1)** — открытая **тестовая** сборка, а не «готовый» публичный 3.0; ставьте её, если хотите ранний доступ и готовы к дырам. Последний **стабильный** релиз — **[2.0.3 «Morse»](https://github.com/krwg/blip/releases/tag/v2.0.3)** (Electron): для обычной работы ставьте его.

## Зачем BLIP

Большинству мессенджеров нужны аккаунт и сервер где-то в сети. Это плохо подходит, когда нужно поговорить с человеком за соседним столом, с друзьями в Hamachi или Radmin VPN, или когда LAN есть, а интернета нет.

BLIP обходится без сервера. Ваша личность — номер от 1 до 64. Участники находят друг друга в самой сети, сообщения идут напрямую.

## Возможности

То, ради чего сделан BLIP (стабильная **2.0.3**, если не сказано иначе). Платных подписок и гейтов больше нет — базовые mesh-инструменты бесплатны.

| Возможность | Описание |
|-------------|----------|
| **BLIP ID** | Номер на сетке **8×8** (1–64); конфликты проверяются по TCP |
| **Обнаружение** | UDP `42069` + запасной mDNS — без каталога серверов |
| **Чат** | Сообщения по TCP, квитанции (✓/✓✓), реакции, правка/пин, картинки по LAN, ссылки, эмодзи, поиск **Ctrl+F**, экспорт, набор, непрочитанные |
| **Группы** | Групповой чат, имя и аватар, **голосовые каналы** в community-виде |
| **Избранное** | Звезда у пиров локально; выше в Peers и Chat |
| **Присутствие** | Online / Away / Busy (+ свой статус в LAN) |
| **Звонки** | Отдельные окна **1:1** и **групповых** звонков; WebRTC голос/видео |
| **Демонстрация экрана** | Захват + theater, полноэкран (**F**), качество в Settings |
| **Mesh Pulse** | Пульс LAN — автопинг, задержка под каждым пиром |
| **Доверие и блок** | Подтверждение первого чата; локальный блок-лист; **Settings → Privacy** |
| **Аватары** | 8×8 из BLIP ID; своя картинка; перегенерация в Settings |
| **Темы / NestUI** | Pixel и Nest; светлая/тёмная; звуковые паки; DND глушит звуки UI |
| **Файлы** | P2P в чате (чанки, лимит в Settings); drag & drop; групповые передачи |
| **Буфер обмена** | Опциональная синхронизация по LAN — **Settings → Network** |
| **Handshake** | Подписанный announce (Ed25519) + TCP mesh; блок-лист на хосте |
| **Горячие клавиши** | В окне + опционально системные (**Alt+1–4**, из трея) |
| **Языки** | Полный UI **EN / RU** на стабильной Electron-линейке |
| **Settings** | Профиль, приватность, внешний вид, сеть, шорткаты, устройства, передачи, система |
| **Окно** | Свой title bar, трей, close-to-tray, автозапуск |
| **Обновления** | Автопроверка с GitHub Releases у упакованного Electron |
| **Signal Corps** | Опциональный **PROJECTS** (Developer): Pad / Board / Canvas / clipboard по mesh |
| **Overlay** | HUD звонка на стабильной линейке |
| **Платформы** | Windows, **macOS 12+**, Linux (AppImage / deb в 2.x) |

### Статус версий

| Линейка | Роль |
|---------|------|
| **2.0.3 Morse** | **Стабильная** — полный Electron-набор выше; для повседневной работы |
| **3.0.0-beta.1 Rust** | **Тестовый превью** — mesh на Tauri/Rust + NestUI; для фидбека, не feature-complete |

| Уже в Rust-бете | Пока только Electron / нет в бете |
|-----------------|-----------------------------------|
| Обнаружение, ЛС (текст, набор, реакции, правка/пин), чанки файлов | Группы, групповые звонки, voice channels |
| Звонки 1:1 (WebRTC + сигнализация), screen share через OS-picker | Overlay, Signal Corps Projects |
| Шифрованный TCP mesh, NestUI / CraftUI | Установщики Linux |
| Windows x64/x86 + macOS 12+ (Intel и Apple silicon) | Полный RU UI (бета пока EN-first) |

## Тестирование на одном ПК

| Способ | Чат/звонки? |
|--------|-------------|
| **Два окна BLIP на одном ПК** | **Нет** — оба занимают UDP `42069` и TCP `42070` |
| **ВМ** с bridged-сетью | **Да** |
| **Второе устройство** в той же Wi‑Fi | **Да** — лучше всего |
| **Hamachi / Radmin / Tailscale** | **Да** |
| **Телефон** | Мобильного приложения пока нет |

## Установка

1. Откройте [Releases](https://github.com/krwg/blip/releases).
2. Для обычной работы: **2.0.3**. Для раннего теста Rust: пререлиз **3.0.0-beta.1**.
3. Установите, запустите, выберите свободный BLIP ID (1–64).
4. Повторите на второй машине в той же LAN/VPN с другим ID.

Сборки пока не подписаны. Windows SmartScreen: *Подробнее → Выполнить в любом случае*. macOS Gatekeeper: правый клик → *Открыть* при первом запуске.

Разрешите **UDP 42069** и **TCP 42070**, если пиры не появляются.

## Как это устроено

```mermaid
flowchart LR
  subgraph Host["Десктоп-хост"]
    UDP[UDP Discovery :42069]
    TCP[TCP Mesh :42070]
    MDNS[mDNS]
    Bridge[IPC / events]
  end

  subgraph UI["NestUI webview"]
    Nest[Chat / Peers / Dial]
    RTC[WebRTC]
  end

  UDP --> Bridge
  TCP --> Bridge
  MDNS --> UDP
  Bridge <--> Nest
  Nest --> RTC
  TCP -. signalling .-> RTC
```

**Личность.** BLIP ID 1–64. У устройства ключ Ed25519; объявления подписаны.

**Обнаружение.** UDP `42069` + mDNS. В список — после валидного announce.

**Mesh.** Чат, сигнализация звонка и чанки файлов — одно TCP-соединение на пира, порт `42070`. После handshake — шифрование (X25519 + AES-GCM). Входящие типы по allowlist.

**Звонки.** Медиа — WebRTC. Offer / answer / ICE / hangup идут по mesh. Релея медиа нет — нужна прямая достижимость (LAN или VPN).

### Порты

| Порт | Назначение |
|------|------------|
| UDP `42069` | Объявление участников |
| TCP `42070` | Handshake, чат, сигнализация звонка, файлы |

## Использование

1. Запустите BLIP на каждой машине в одной сети (или VPN).
2. Выберите свободный номер на сетке **8×8**.
3. **SETTINGS** — имя, язык (стабильная сборка), тема, уведомления, устройства.
4. **DIAL** — введите BLIP ID; **MESSAGE** открывает чат, **CALL** — звонок.
5. **PEERS** — онлайн-список с Mesh Pulse; клик — чат; ПКМ — метка, ping, блок.
6. **CHAT** — набор, непрочитанные, поиск **Ctrl+F**; на стабильной линейке — группы в хабе.
7. **Звонки 1:1** — отдельное окно: **M** mute, **D** deafen, **S** screen share, **F** fullscreen, **Esc** сброс.
8. **Profile / System** — аватар; опционально автозапуск / close-to-tray.

## Горячие клавиши

| Область | Клавиши | Действие |
|---------|---------|----------|
| Главное | **Alt+1–4** | Dial / Peers / Chat / Settings |
| Главное | **Ctrl+,** | Settings |
| Главное | **Ctrl+F** | Поиск в открытом чате |
| Главное (опц. глобально) | То же + **Ctrl+Shift+D** (DND) | Из трея — в Settings → Shortcuts |
| Окно звонка | **M** / **D** / **S** / **F** | Mute / deafen / share / fullscreen |
| Окно звонка | **Enter** | Принять входящий |
| Окно звонка | **Esc** | Завершить |

## Стек

| Слой | Стабильная (2.0.3) | Rust-бета (3.0) |
|------|--------------------|-----------------|
| Оболочка | Electron | **Tauri 2** |
| Сеть | Node (main) | **Rust** (UDP / TCP / mDNS) |
| UI | NestUI (`renderer/`) | NestUI + CraftUI в webview |
| Сборщик | Vite | Vite (`ui/`) |
| Медиа | WebRTC | WebRTC |

## Сборка из исходников

**Rust-бета (текущий `main`):**

```bash
git clone https://github.com/krwg/blip.git
cd blip/ui
npm ci
npm run tauri:dev      # десктоп (dev)
npm run tauri:build    # установщики под вашу ОС
```

Нужны Rust stable, Node (см. `.nvmrc`) и [зависимости Tauri 2](https://v2.tauri.app/start/prerequisites/). См. [CONTRIBUTING.md](CONTRIBUTING.md).

### Состав репозитория

| Путь | Содержимое |
|------|------------|
| `ui/` | Хост Tauri 2 — npm/tauri отсюда |
| `renderer/` | NestUI (чат, звонки, настройки, стили) |
| `shared/` | Общие хелперы / контракты |
| `docs/` | Архитектура, упаковка, релиз-ноты |
| `build/` | Иконки и ассеты сборки |

## Токены дизайна

| Токен | Значение |
|-------|----------|
| Background | `#0a0a0a` |
| Accent | `#00ffc8` |
| Danger | `#ff3366` |
| Borders | `2px solid` |
| Radius | **0** (pixel); у NestUI — мягкое стекло |

## Известные шероховатости

- **Бета 3.0** — для теста: групп, overlay, Signal Corps и Linux в Tauri-сборке пока нет.
- Пиры должны достучаться по UDP `42069` и TCP `42070` (один L2 или объединяющий VPN).
- Один экземпляр на машину.
- Неподписанные установщики могут ругаться SmartScreen / Gatekeeper.

## Если что-то не работает

**Пиры не видны.** Один сегмент или одна VPN; разрешите UDP `42069` + TCP `42070`; не запускайте два экземпляра на одном ПК.

**Звонок не соединяется.** Оба онлайн с Mesh Pulse; один сегмент сети (на стабильном Electron при multi-subnet VPN — STUN/TURN в Settings).

**Установщик заблокирован.** См. заметки в «Установка».

**Нет функции в бете 3.0.** Смотрите таблицу версий. Для полного набора берите **2.0.3** или [откройте issue](https://github.com/krwg/blip/issues).

## Документы

| | |
|--|--|
| [CHANGELOG.md](CHANGELOG.md) | История версий |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Как участвовать |
| [SECURITY.md](SECURITY.md) | Уязвимости |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | Правила сообщества |
| [docs/](docs/) | Архитектура и заметки |
| [Releases](https://github.com/krwg/blip/releases) | Установщики и релиз-ноты |

## Лицензия

[MIT](LICENSE) · [krwg](https://github.com/krwg)
