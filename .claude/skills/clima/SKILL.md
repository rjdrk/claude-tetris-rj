---
name: clima
description: Obtiene el clima actual y el pronóstico de tu ubicación local (por defecto Ciudad de Guatemala) usando wttr.in. Úsalo cuando pidan el clima, la temperatura, si va a llover o el pronóstico.
argument-hint: "[ciudad opcional]"
allowed-tools: Bash(curl:*)
---

# Clima local

Ciudad: `$ARGUMENTS`; si está vacío, usa `Guatemala City`.

## Pasos

1. Reemplaza espacios por `+` en la ciudad y ejecuta:

```bash
curl -s "https://wttr.in/<CIUDAD>?format=j1&lang=es"
```

2. Del JSON, toma:
   - `current_condition[0]`: `temp_C`, `FeelsLikeC`, `humidity`, `windspeedKmph`, `precipMM`, `lang_es[0].value` (descripción).
   - `weather[0..2]`: `date`, `mintempC`, `maxtempC`, y `hourly[*].chanceofrain` (máximo del día).

3. Responde en español, corto:

```
📍 <ciudad> — <descripción>
🌡️ <temp>°C (sensación <feels>°C) · 💧 <humedad>% · 💨 <viento> km/h
Pronóstico: hoy <min>–<max>°C, lluvia <x>% | mañana ... | pasado ...
```

## Notas

- Si `curl` falla o no hay red, dilo en una línea; no inventes datos.
- Solo se envía la ciudad a wttr.in; no incluyas datos personales.
