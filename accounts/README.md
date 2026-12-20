# Accounts

Ein Ordner pro TikTok-Account, alle auf dem Hauptbranch `main`. Keine
eigenen Branches oder Repos pro Account: Verbesserungen an Skills und
Vorlagen gelten so automatisch für alle Accounts.

## Aufbau

```
accounts/
  README.md          ← diese Übersicht
  _vorlage/          ← Kopiervorlage für einen neuen Account
  account-1/         ← Account 1 (Thema noch offen)
    konzept.md       ← Nische, Name, Format, Posting-Plan
    serie.md         ← Logbuch: eine Zeile pro fertigem Video
    lernlog.md       ← Zahlen + Lehren nach jedem Upload
    branding/        ← Profilbild, Banner (wenn es so weit ist)
    videos/<slug>/   ← ein Ordner pro Video (Komposition, Audio, Render)
```

Was für alle Accounts gilt, bleibt außerhalb von `accounts/`:

- `.claude/skills/` – eigene Skills (Ablauf für ein Video, Stil, Stimme)
- `skills/`, `registry/` – HyperFrames-Skills und fertige Bausteine

## Neuen Account anlegen

1. `cp -r accounts/_vorlage accounts/<name>` (Name klein, mit Bindestrichen,
   z. B. `accounts/du-ueberlebst`).
2. `konzept.md` ausfüllen.
3. Zeile unten in die Übersicht eintragen.

## Übersicht

| Ordner                | Account (TikTok-Name) | Thema / Nische                         | Status                 |
| --------------------- | --------------------- | -------------------------------------- | ---------------------- |
| `accounts/account-1/` | noch offen            | Du-Perspektive-Serie, Thema noch offen | Planung, Start ~Januar |

## Frühere Accounts

Die früheren Accounts (Erklärvideos, YouTube-Geschichtsvideos) liegen nicht in
diesem Repo und werden nicht weiter genutzt.
