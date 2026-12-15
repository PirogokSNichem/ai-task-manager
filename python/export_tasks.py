
import csv
import sys
import os
from pathlib import Path

import pg8000
from dotenv import dotenv_values


project_directory = Path(__file__).resolve().parent.parent
env_file = project_directory / "backend" / ".env"
database_settings = {
    key: os.getenv(key) or value
    for key, value in dotenv_values(env_file).items()
}

for setting in [
    "DB_HOST",
    "DB_PORT",
    "DB_NAME",
    "DB_USER",
    "DB_PASSWORD",
]:
    database_settings[setting] = (
        os.getenv(setting) or database_settings.get(setting)
    )
    
required_settings = [
    "DB_HOST",
    "DB_PORT",
    "DB_NAME",
    "DB_USER",
    "DB_PASSWORD",
]

missing_settings = [
    setting
    for setting in required_settings
    if not database_settings.get(setting)
]

if missing_settings:
    print(
        f"Отсутствуют настройки: {', '.join(missing_settings)}",
        file=sys.stderr
    )
    sys.exit(1)

output_directory = Path(__file__).resolve().parent
file_number = 1

while True:
    csv_file = output_directory / f"tasks{file_number}.csv"

    if not csv_file.exists():
        break

    file_number += 1

connection = None

try:
    connection = pg8000.connect(
        host=database_settings["DB_HOST"],
        port=int(database_settings["DB_PORT"]),
        database=database_settings["DB_NAME"],
        user=database_settings["DB_USER"],
        password=database_settings["DB_PASSWORD"],
    )

    cursor = connection.cursor()

    cursor.execute("""
        SELECT id, title, description, status, created_at
        FROM tasks
        ORDER BY id;
    """)

    tasks = cursor.fetchall()
    cursor.close()

    columns = [
        "id",
        "title",
        "description",
        "status",
        "created_at",
    ]

    with open(csv_file, "w", newline="", encoding="utf-8-sig") as file:
        writer = csv.writer(file, delimiter=";")
        writer.writerow(columns)
        writer.writerows(tasks)

    print(f"CSV_FILE:{csv_file.resolve()}")

except Exception as error:
    print(f"Ошибка экспорта: {error}", file=sys.stderr)
    sys.exit(1)

finally:
    if connection is not None:
        connection.close()
