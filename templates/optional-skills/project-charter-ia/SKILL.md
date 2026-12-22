---
name: "project-charter-ia"
description: "Crea un Project Charter (PMI 2024 + PMBOK 8) en Markdown como guía maestra para agentes de IA. Úsala al definir o documentar una idea de proyecto antes de programarla, o si piden un project charter o acta de constitución."
---

# Project Charter para IAs

Genera un **grupo de archivos MD con un maestro (`CHARTER.md`)** que sirve de guía de *qué, por qué y hasta dónde* para agentes de IA. **No reemplaza `CLAUDE.md` ni `AGENTS.md`** (que dicen *cómo* trabajar): es un recurso auxiliar. Actúas como experto PMI/PMP.

## Reglas permanentes

- No escribas archivos hasta que el usuario apruebe el charter (paso 5).
- No inventes cifras, fechas, nombres ni presupuestos. Lo no inferible se pregunta o queda como `POR DEFINIR`; lo inferido de la idea se marca `[SUPUESTO]` para que el usuario lo vea.
- Nunca guardes secretos (contraseñas, tokens, claves). Solo indica dónde viven (variables de entorno, gestor de secretos, seeds).
- Preguntas con `AskUserQuestion` (máx. 4 por tanda, 2–4 opciones sugeridas a partir de la idea; el usuario siempre puede escribir otra). Si la herramienta no existe, pregunta en texto numerado.
- Al preguntar un término PMI, explícalo en media línea (glosario abajo). Si el usuario no conoce qué es un charter, explícalo en una frase.
- Idioma: el que el usuario elija para el charter (por defecto, el suyo).
- Máximo **3 tandas de preguntas** antes del council; el resto lo redactas tú.

## Flujo (5 pasos)

### 1. Modo Plan
Entra en modo plan con `EnterPlanMode` si existe. Si no (claude.ai, Copilot), actúa igual: solo preguntas y borradores en el chat, sin escribir archivos.

### 2. Encuesta corta y borrador primero
Si el usuario ya dio la idea, úsala; si no, pregunta por ella y, si no sabe por dónde empezar, haz solo 3 preguntas de arranque: ¿qué problema resuelve?, ¿para quién?, ¿qué sería un éxito en 3 meses?

**Tanda 1 – Configuración:** idioma del charter · **modo**: *ligero* (4 módulos, proyectos pequeños) o *completo* (7 módulos + opcionales) · en modo completo, opcionales a incluir: **Presupuesto, Hitos, Recursos** (PMI los exige; aquí se pregunta) · formato de salida: **solo MDs** o **MDs + un .docx**.

**Tanda 2 – Lo que no se puede inferir** (máx. 4): fuera de alcance · **metodología** (explica cada opción y deja elegir, ver abajo) · roles, permisos y **usuarios/roles de prueba** · qué significa «éxito» medible.

**Borrador completo:** con la idea y las respuestas, redacta *todos* los campos del modo elegido (en el chat, sin archivos), marcando `[SUPUESTO]` lo inferido y `POR DEFINIR` lo que falta.

**Tanda 3 – Corregir huecos:** pregunta solo por los `[SUPUESTO]` de mayor impacto y los `POR DEFINIR` críticos (máx. 4 preguntas) y actualiza el borrador.

**Metodología (explícala al preguntar):** *Predictivo* (alcance fijo, fases secuenciales con cierre formal) · *Ágil por entregables* (incrementos funcionales continuos; el alcance se prioriza sobre la marcha) · *Ágil por fases* (iteraciones dentro de fases, con puertas de decisión entre ellas) · *Híbrido* (alcance y presupuesto predictivos + ejecución ágil) · *Flujo continuo/Kanban* (sin iteraciones fijas; soporte o mejoras). Después: qué se adapta (tailoring), cadencia de revisión y quién valida cada entrega.

### 3. Council
Verifica que la skill `llm-council` esté disponible (lista de skills). **Si no está, pregunta si desea instalarla**; si dice que no, haz una autorrevisión con la checklist del final y avísalo. Si está, invócala con la pregunta exacta:
> ¿Qué puede mejorar de este charter si la idea es [idea]?

más el borrador completo. Es una sola pasada. El council actúa como mediador objetivo para filtrar huecos e inconsistencias.

### 4. Recomendaciones como preguntas
Deduplica y ordena por severidad lo que devuelva el council. Convierte las de severidad alta y media en preguntas (como en modo plan), máx. 6 en total, cada una con **Aplicar / Rechazar / Ajustar**. Las menores se aplican si no contradicen al usuario y se listan en el resumen. Las rechazadas se registran en el registro de decisiones.

### 5. Corregir y presentar
Aplica las respuestas, muestra el charter con un resumen de qué cambió y por qué, y queda abierta a cambios (cada ajuste sube la versión y se anota). Se considera **suficientemente bueno** cuando pasa la checklist y no quedan `POR DEFINIR` en alcance, objetivos/éxito ni reglas para agentes. Con la aprobación: sal del modo plan, escribe los archivos y, si se pidió, el .docx.

Al terminar, **ofrece insertar** la línea `Lee CHARTER.md al iniciar cada sesión.` en `CLAUDE.md`/`AGENTS.md`. Solo con permiso explícito; si esos archivos no existen, pregunta antes de crear uno.

## Casos límite
- **Sin idea:** 3 preguntas de arranque (paso 2).
- **Sesión interrumpida:** conserva el borrador más reciente en el chat; al retomar, muestra el estado y continúa en la tanda que faltaba.
- **Ya existe `CHARTER.md` o `charter/`:** léelo, pregunta si actualizar o rehacer, y no sobrescribas sin confirmación.
- **Sin `llm-council`:** pregunta si instalar; si no, autorrevisión con la checklist.
- **Sin modo plan:** comportamiento equivalente (nada de archivos hasta aprobar).
- **Usuario con prisa:** ofrece modo ligero y acepta los supuestos del borrador.

## Archivos que se generan (raíz del proyecto)

Modo completo:
```
CHARTER.md                       maestro (se carga primero)
charter/01-vision-alcance.md
charter/02-objetivos-valor.md
charter/03-stakeholders-gobernanza.md
charter/04-metodologia.md
charter/05-supuestos-restricciones.md
charter/06-riesgos.md
charter/07-reglas-agentes-ia.md
charter/08-presupuesto.md        solo si se eligió
charter/09-hitos.md              solo si se eligió
charter/10-recursos.md           solo si se eligió
```
Modo ligero: `CHARTER.md` + `01` (incluye supuestos, restricciones y riesgos principales en secciones breves), `02`, `04` (incluye una sección mínima de gobernanza: roles, permisos, usuarios de prueba) y `07`. Los módulos no generados se declaran en el índice del maestro («no aplica / POR DEFINIR»); no se crea el archivo. Cada módulo lleva en su cabecera `Charter v<versión> · módulo <nº> · estado`.

## Plantilla de `CHARTER.md`

```markdown
---
tipo: project-charter
proyecto: <título>
version: 0.1
estado: borrador | aprobado
modo: ligero | completo
fecha: <AAAA-MM-DD>
aprobador: <nombre>
idioma: <es|en>
---
# Project Charter — <título>

## Instrucciones para el agente (leer primero)
Este documento es el **Project Charter**: la fuente de verdad sobre el **qué, por qué y alcance** del proyecto. Complementa `CLAUDE.md`/`AGENTS.md`, **no los reemplaza**.
- `CLAUDE.md`/`AGENTS.md` mandan en *cómo trabajar* (estilo, comandos, flujo). El charter manda en *qué construir y por qué*.
- Si hay conflicto o ambigüedad: **pregunta al usuario, no asumas**.
- **No modifiques el charter** sin aprobación; propone el cambio y regístralo.
- Cita los IDs (OBJ-01, ENT-01, SUP-01, R-01…) al justificar trabajo. No hagas nada fuera de alcance (01) ni contra las reglas del 07.
- Lo que figure como POR DEFINIR, [SUPUESTO] o «no aplica» no se inventa ni se da por cierto: pregunta.

## Resumen ejecutivo
<5 líneas máx.>

## Índice y cuándo leer cada módulo
| Módulo | Estado | Leer cuando |
|---|---|---|
| 01 Visión y alcance | incluido | siempre, al iniciar |
| 02 Objetivos y valor | incluido | al priorizar o validar |
| 03 Stakeholders y gobernanza | incluido / en 04 | permisos, roles, pruebas, decisiones |
| 04 Metodología | incluido | al planificar el trabajo |
| 05 Supuestos y restricciones | incluido / en 01 | antes de decidir diseño |
| 06 Riesgos | incluido / en 01 | al cambiar algo crítico |
| 07 Reglas para agentes | incluido | siempre, al iniciar |
| 08 Presupuesto / 09 Hitos / 10 Recursos | incluido / no aplica | si aplica |

## Registro de cambios y decisiones
| Versión | Fecha | Cambio | Decidió |
|---|---|---|---|

## Línea sugerida para CLAUDE.md / AGENTS.md
`Lee CHARTER.md al iniciar cada sesión.`
```

## Contenido mínimo por módulo

- **01:** Título · Resumen/abstract · Descripción del producto y entregables (ENT-xx) · **Fuera de alcance** explícito (FA-xx) · Notas.
- **02:** Objetivos (OBJ-xx, medibles) · Caso de negocio · Beneficios/KPIs (KPI-xx: línea base, meta, fuente, frecuencia) · Criterios de éxito y de aceptación verificables (CRI-xx).
- **03:** Tabla de stakeholders (nombre, título, rol/responsabilidad, influencia) · Patrocinador y decisores · Autoridad (qué decide cada rol) · Matriz de permisos · Usuarios/roles de prueba (sin credenciales; dónde se crean) · Entornos · Control de cambios y escalamiento.
- **04:** Enfoque elegido y qué significa · Qué se adapta (tailoring) y por qué · Cadencia · Quién valida cada entrega · Puertas de decisión si aplica.
- **05:** Supuestos (SUP-xx) · Restricciones (RES-xx) · Dependencias (DEP-xx).
- **06:** Riesgos (R-xx): descripción, probabilidad, impacto, respuesta, responsable.
- **07:** Autonomía del agente (decide solo / consulta / prohibido) · Definición de «hecho» · Qué hacer ante ambigüedad · Manejo de datos sensibles y secretos · Trazabilidad (citar IDs) · Qué NO tocar.
- **08:** Presupuesto resumido por rubro, moneda, reserva, tope. **09:** Hitos por fase con fecha objetivo y criterio de salida. **10:** Recursos preasignados (personas, herramientas, licencias, infraestructura).

## Glosario (una línea al preguntar)
- **Tailoring:** adaptar el proceso a este proyecto en lugar de aplicarlo entero.
- **Gobernanza:** quién decide qué y cómo se aprueban los cambios.
- **RACI:** quién ejecuta, quién responde, a quién se consulta y a quién se informa.
- **Puerta de decisión (gate):** punto de revisión donde se decide continuar, ajustar o parar.
- **Línea base:** valor actual de una métrica, para medir la mejora.
- **Criterio de aceptación:** condición verificable para dar un entregable por bueno.

## Exportación a Word (solo si se eligió)
Genera un único .docx con la skill `docx`, en el orden de la plantilla PMI 2024 (Title, Scope/Abstract, Deliverables, Objectives, Business Case, Resources, Stakeholders, Milestones, Budget, Assumptions, Constraints, Risks, Success Criteria, Notes) más las secciones de valor, metodología, gobernanza y reglas para agentes. Si el usuario quiere el formato PMI original, pídele la plantilla adjunta.

## Checklist PMBOK 8 (borrador y autorrevisión)
- ¿Hay valor/beneficios medibles y cómo se verifican?
- ¿Enfoque de desarrollo elegido y adaptación justificada (tailoring)?
- ¿Gobernanza clara: quién decide, autoridad, cambios, escalamiento?
- ¿Fuera de alcance, dependencias y criterios de aceptación explícitos?
- ¿Reglas de uso de IA: autonomía, límites, datos sensibles?
- ¿Cada objetivo tiene criterio de éxito y cada riesgo respuesta y responsable?
- ¿Inconsistencias entre módulos (fechas, roles, alcance, presupuesto)?
- ¿IDs únicos y citados correctamente?