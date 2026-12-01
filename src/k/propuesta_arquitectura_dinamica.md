# Propuesta de arquitectura dinámica para V5

Soluciona Packs propuestos (essential, journey, inmersive), casos especiales custom Player & Studio y procesos de trabajo/simulación/supervisión.

## A. Axiomas

### A.1. Biblioteca de Componentes y loaders compilados en chunks independientes (versionado en cada avance del producto)

1. Cubre las piezas requeridas y carga de datos para los packs y studio, permite añadir elementos y lógica para nuevos requerimientos en cada avance de versión.

2. Uso de estandares shadcn/radix y Tailwind.

3. Desarrollo de componentes custom basados en el estandar.

### A.2. Esquema de aplicacion dinámico basado en JSON parseado en tiempo de ejecución

1. Estructura contenedora de los parámetros de definición, carga de datos, autenticación y visibilidad de rutas/subrutas de las apps.

2. Cero compilación y total flexibilidad para variaciones por tenant.

3. Conversión a definición nativa de TanStack Router.

4. Carga inicial y navegación ultraligera a partir de un bundle que solo contiene el núcleo de React, TanStack Router y los diccionarios de referencias.

5. Prefetching automático.

### A.3. Personalización dinámica del Design System

1. Vocabulario completo de semántia visual sincronizado con las versiones de A.1

2. Almacen de librerías de elementos gráficos

3. Generador IA de primitivas/semantica/theme custom por tenant y programa 

4. Integración de lenguaje visual en tiempo de ejecución en A.2

5. Propuestas visuales por tenant/programa previas en **formatos no IA!** como inspiración/boceto y generación de DesignSystem/Assets a partir de propuestas visuales. 

### A.4. Circuito de supervisión y aprobación basado en plataforma colaborativa

1. Plataforma colaborativa self-hosted open-source AI-ready.

2. Sincronización automática con componentes de A.1.

3. Creación automática de pantallas definidas en el esquema A.2.

4. Visualización de variaciones implementadas en el design system de A.3.

### A.5. Repositorio independiente de prototipos

1. Reproduce la arquitectura de V5 en un docker simplificado con datos simulados.

2. Permite ensayar elementos y esquemas aislados antes de ser integrados en el repositorio central

3. A evolucionar en https://github.com/Kaldeera/playmotiv.cloud.v5.prototypes

## B. MVP

### B.1. Elementos de FrontEnd en versión inicial mínima

#### B.1.1 Primitivas

**button**, **input**, **textarea**, **label**, **select**, **radio-group**, **dialog**, **alert-dialog**, **alert**, **card**, **badge**, **progress**, **podium**, **table**, **tabs**, **scroll-area**, **separator**, **skeleton**.

> `dialog` abre una ficha. `alert-dialog` pide confirmación. `radio-group` es la respuesta del quiz. 

#### B.1.2. Player 0.0.1

##### B.1.2.1 Árbol de componentes de versión inicial Player Tenant

```Player
Player
└─ Shell                          dock abajo
   ├─ Entrar
   │  ├─ Partidas                 card, una por partida
   │  └─ Bases                    dialog
   ├─ Inicio
   │  ├─ Progreso                 progress
   │  └─ Unidad                   card
   ├─ Actividad
   │  ├─ Quiz
   │  │  ├─ Pregunta
   │  │  ├─ Opcion                radio-group
   │  │  ├─ Feedback              alert
   │  │  └─ Resultado             card
   │  └─ Texto
   │     └─ Bloque                heading, parrafo, imagen, aviso, lista
   ├─ Ranking
   │  ├─ Podium                   podium
   │  └─ Fila                     table
   ├─ Puntos
   │  └─ Linea                    card: cuánto y por qué
   └─ Avisos
      └─ Aviso                    alert
```

#### B.1.3. Studio 0.0.1

##### B.1.3.1 Árbol de componentes de versión inicial Studio

```
Studio
└─ Shell                          barra lateral
   ├─ Conversacion                scroll-area
   │  ├─ Mensaje
   │  └─ Propuesta                card
   │     ├─ Diff
   │     └─ Aprobar               button
   ├─ Programa                    scroll-area, solo lectura
   │  ├─ Arbol
   │  │  └─ Nodo                  unidad, metrica, ranking o premio
   │  └─ Ficha                    card del cambio pendiente
   ├─ VistaPrevia
   │  └─ Marco                    el Player con el borrador
   ├─ DiaADia                     tabs
   │  ├─ Personas                 table
   │  ├─ Cargas                   table
   │  │  ├─ Subir                 input file, dentro de dialog
   │  │  └─ Diff                  dialog, con button de confirmar
   │  └─ Preguntas                table
   ├─ Acceso
   │  └─ Persona                  table
   │     └─ Rol                   dialog con select
   └─ Publicar                    alert-dialog
```
