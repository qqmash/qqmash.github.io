# Эпоха империй Tensai — интерактивная карта

## Публикация на GitHub Pages
1. Создайте репозиторий и загрузите в него проект (папка `admin/` в `.gitignore` и не попадёт на GitHub).
2. Settings → Pages → Source: `Deploy from a branch`, ветка `main`, папка `/ (root)`.
3. Карта откроется по адресу `https://<ник>.github.io/<репозиторий>/`.

## Редактирование (только у вас, локально)
Нужен Python 3. Запустите `admin/start-admin.bat` (Windows) или `admin/start-admin.sh`.
Откроется `http://127.0.0.1:8000/admin/`. Правки сохраняются в `data/*.geojson`
(старые версии — в `admin/backups/`). Затем `git commit` + `git push` — карта обновится.
