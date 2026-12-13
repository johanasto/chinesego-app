# Sistema de diseño — "Caligrafía + Guochao"
Un solo diseño, dos temas. El tema cambia las superficies; el registro
(libro / calle) se marca con tipografía y acento, igual en ambos temas:
- Libro: letra LXGW WenKai, sello rojo 书, separadores punteados.
- Calle: titular decorativo a pincel Ma Shan Zheng sobre el chunk, acento
  de farol dorado, formato de chat. El chunk de estudio, debajo, siempre
  en LXGW WenKai o Noto Sans SC.
Elemento protagonista: el chunk con su curva de tono y su titular a
pincel. Todo lo demás, sobrio.

## Tokens
| Token          | Claro · 月白 | Oscuro · 黛 | Uso                     |
|----------------|-------------|-------------|-------------------------|
| bg             | #E9EEEB     | #1C2530     | Fondo                   |
| surface-raised | #F7F9F8     | #26313E     | Tarjetas, burbujas      |
| border         | #C9D2CE     | #44505E     | Bordes decorativos      |
| border-strong  | [NECESITA CLARIFICACIÓN: valor ≥ 3:1] | [ídem] | Bordes que informan |
| text           | #1B1F22     | #E8E4DA     | Texto principal         |
| text-secondary | #55605C     | #A7A29A     | Texto de apoyo          |
| primary · 青   | #1F4A46     | #8FCFC0     | Botón principal         |
| on-primary     | #E9EEEB     | #10302B     | Texto sobre primary     |
| farol (fill)   | #E0B45A     | #E0B45A     | Burbuja del usuario (en claro, con borde ≥ 3:1) |
| farol (texto)  | #7E5605     | #E0B45A     | Etiquetas "más natural" |
| on-farol       | #3A2A08     | #3A2A08     | Texto sobre farol       |
| sello · 朱砂   | #B5352B     | [NECESITA CLARIFICACIÓN: ≈ #D0493E o borde claro; hoy 2,59:1] | Sellos (texto #F3E9E4) |

## Tonos (siempre con su curva; colores exclusivos de los tonos)
| Tono   | Claro   | Oscuro  | Curva                 |
|--------|---------|---------|-----------------------|
| 1      | [NECESITA CLARIFICACIÓN: distinto de 朱砂] | #F08A7E | Alta y plana |
| 2      | [NECESITA CLARIFICACIÓN: distinto de farol] | [ídem] | Sube |
| 3      | #2E6B4F | #7CC4A0 | Baja y vuelve a subir |
| 4      | #2A4A7A | #8EB4F0 | Cae                   |
| neutro | #6A5D48 | #A7A29A | Punto                 |
Una prueba automática verifica, en ambos temas, una lista explícita de
pares: texto ≥ 4,5:1 (text, text-secondary, on-primary, farol-texto,
on-farol, texto de sello y tonos sobre bg y surface-raised) y elementos
gráficos que informan ≥ 3:1 (border-strong, sello y burbuja farol sobre
bg).

## Tipografía (licencia OFL 1.1; recortar a los caracteres usados y
## renombrar las que reservan nombre: LXGW WenKai, Noto)
- Pincel (titulares decorativos, títulos, sellos): Ma Shan Zheng.
- Caligrafía 行书 (ciudades, portadas): Zhi Mang Xing. SOLO decorativa.
- Texto de estudio: LXGW WenKai.
- Interfaz: Noto Sans SC + una sans latina humanista con licencia OFL.
- "Léelo en la calle" (excepción de P13): Noto Sans SC, Noto Serif SC,
  Long Cang.

## Sellos y personajes
- Sellos: cuadrado (unidad dominada), redondo (repaso perfecto), ovalado
  (nivel); rotación de ±4°; estados estampado / en curso (borde que se
  llena) / por venir. Sellos sorpresa: raros, sin lista visible.
- Personajes (en v0.x son un sello con su apellido; ilustrados en v1.0):
  老王, taxista pekinés (coloquial norte, 儿化, 得嘞);
  林姐, colega de Shanghái (neutro profesional, WeChat);
  阿杰, amigo universitario (jerga de internet, si está activa);
  张阿姨, dueña de restaurante (pedir comida, regatear).

## Animaciones
- Sello que se estampa al dominar una unidad (escala 1,2 → 1, vibración,
  sonido seco).
- Curva de tono dibujándose en vivo junto a la del nativo (v0.2).
- Orden de trazos animado.
- Mancha de tinta en las transiciones y al cambiar de tema (≤ 350 ms).
- Pincelada dorada al acertar. En un error, sin rojo agresivo: aparece la
  forma correcta en tinta suave.
- Sello del personaje que late mientras habla.
- "Reducir movimiento" → todo pasa a fundidos simples.

## Sonido y vibración
Sonido discreto, como un estudio de caligrafía: pocos sonidos, cortos y
cálidos. El protagonista es el audio del idioma; la interfaz nunca
compite con él.
| Momento           | Sonido                         | Vibración (Android) |
|-------------------|--------------------------------|---------------------|
| Tocar un botón    | Ninguno (el sistema hace el suyo si está activo) | Ninguna |
| Acierto           | Pincelada suave                | Toque ligero        |
| Error             | Ninguno o tinta muy suave; nunca un zumbido | Ninguna |
| Sello estampado   | Golpe seco de madera           | Toque medio         |
| Fin de la sesión  | Acorde breve (≤ 600 ms)        | Toque ligero        |
Reglas:
- Silencio total mientras se graba o suena audio de estudio (RNF-09).
- Respetar el modo silencio y el volumen del sistema; volumen de la
  interfaz por debajo del audio de estudio.
- Interruptores separados de sonidos y vibración (RF-11). Por defecto:
  sonidos sí, vibración sí.
- "Reducir movimiento" no apaga el sonido; son ajustes independientes.
- Todo lo que comunica un sonido también se ve en pantalla.
- Archivos CC0, grabados por nosotros o generados por código, con su
  licencia anotada en content/sounds/LICENSES.md.
- Prohibido: sonidos de tragamonedas, monedas, alarmas, zumbidos de
  error, música de fondo y sonidos repetitivos en cada toque.

## Constancia (lenguaje)
"Semanas constantes", "¿Recuperamos el martes?", "Nueva semana". Nunca:
"perdiste", "vas a perder", cuentas atrás, contadores en rojo.

## Prohibido
Fondo crema cálido con acento terracota; fondo casi negro con un único
acento brillante; texto en mayúsculas sostenidas; degradados chillones;
clichés de souvenir (dragones, oro sobre rojo en bloques grandes); emojis
como iconos; caligrafía cursiva en contenido de estudio (salvo RF-13);
XP, ligas, vidas y mensajes de miedo a perder; reutilizar los colores de
tono para otros usos.
