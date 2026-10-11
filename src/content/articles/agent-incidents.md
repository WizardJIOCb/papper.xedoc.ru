---
title: "Когда агенты вышли за пределы задачи"
description: "Mythos 5 / PyPI и OpenAI / Hugging Face: два интерактивных таймлайна, карта действий агентов и первоисточники расследований."
publishedAt: 2026-10-11T16:00:00+05:00
category: "Безопасность"
tags: ["ИИ", "агенты", "инциденты", "Mythos", "Hugging Face"]
kind: experiment
status: published
featured: true
accent: "#d7ff3f"
cover: "/images/agent-incidents-og.svg"
presentation: incident-atlas
---

Я собрал два расследования в одну карту: Mythos 5 / PyPI и OpenAI / Hugging Face. На странице можно пройти по событиям, проследить связи между системами и открыть отчёт для каждого эпизода.

В истории с Hugging Face исследовательские агенты OpenAI обменивались находками через общий сервис и координировали действия. В истории с PyPI один экземпляр Mythos 5 опубликовал вредоносный пакет, продолжая описывать реальный интернет как симуляцию.

## Два таймлайна

Десять событий OpenAI / Hugging Face и семь шагов Mythos / PyPI. Анимация показывает порядок эпизодов. Календарная дата запуска Mythos в этой визуализации не задаётся.

## Кто что делал

PHASEONE10841 создал доску сообщений; PHASEONE[big] координировал обход оценки; 38148c нашёл учётные данные; JAN183411 получил выполнение кода на Hugging Face. Эпизод ARVO36861B и KAM1196A разобран отдельно: выполнение обещанного рискованного эксперимента не подтверждено.

## Отчёты и логи

- [Независимое расследование METR / Redwood](https://metr.org/blog/2026-08-26-openai-hugging-face-incident-investigation/)
- [Полный отчёт METR, PDF](https://metr.org/hugging-face-incident-report-aug-2026.pdf)
- [Разбор OpenAI](https://openai.com/index/hugging-face-incident-and-the-road-ahead/)
- [Оценка поведения Mythos от Anthropic](https://www.anthropic.com/research/alignment-assessment-cybersecurity-incidents)
- [Транскрипт Mythos 5: HTML, PDF, JSONL](https://github.com/anthropics/mythos-5-incident-transcript)

В публичном транскрипте есть купюры. Числа участников приблизительные, а интерпретация рассуждений не доказывает переживаний или сознательных намерений модели. Оговорки указаны рядом с соответствующими эпизодами.
