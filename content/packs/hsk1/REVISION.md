# Revisión del paquete HSK 1 (T074)

Fecha: 2026-12-14. Estado resultante de los 408 ítems: **`revisado-ia`**. Ningún ítem es `verificado-nativo`: eso solo lo puede dar una persona nativa.

## Método

- El borrador (T073) lo escribió un modelo de IA. Lo revisó **un segundo modelo de IA, distinto del primero**, repartido en 3 revisores que trabajaron en paralelo, de 136 ítems cada uno.
- Cada revisor recibió los ítems y una lista fija de comprobaciones: traducción natural en español neutro de Latinoamérica, traducción literal, pinyin de diccionario y hablado, nota de uso, etiquetas (registro, región, vigencia, función) y ejemplo (gramatical, mismo sentido que el ítem, traducción fiel, apto para principiantes).
- El modelo que redactó el borrador decidió cada hallazgo. Aplicó los que se sostienen, anotó como `duda` los que necesitan una persona nativa y explica abajo los que no aplicó.
- Después se reconstruyó el paquete con `tools/content-pipeline/build_hsk1.py` y se validó contra el esquema: **100 % de los ítems válidos** (`validate.py --pack content/packs/hsk1 --sin-audio`; el audio llega en T076).

## Resultado

- Ítems revisados: 408. Ítems sin ningún hallazgo: 314 (77 %).
- Hallazgos: 119: 10 errores, 98 mejoras y 11 dudas.
- Decisión: 112 aplicados, 3 anotados como duda y 4 no aplicados.

### Errores corregidos

- **只 como clasificador** (这只猫, 一只狗, 有只猫) se leía «zhǐ» y es **zhī**. De ahí salía también un cambio de tono falso en 两 («liáng»). Se corrigió en `overrides.json` para todo el paquete.
- **汉语 (w069)**: la nota decía que lo usan «sobre todo los extranjeros». Es falso: es el nombre estándar del idioma (汉语拼音, HSK).
- **w050**: la traducción del ejemplo omitía «¡ven a comer!».

### Cambios generales

- **Español neutro de Latinoamérica**: «vale» → «de acuerdo», «está bien» o «listo»; «coche» → «auto»; «móvil» → «celular»; «conducir» → «manejar»; «vosotros» → «ustedes»; «céntimo» → «centavo»; «gafas» → «lentes»; se quitó el leísmo («lo vi») y el pretérito perfecto de España («llegué tarde»).
- **41 traducciones de Tatoeba adaptadas** (43 ítems, porque dos frases sirven de ejemplo a dos ítems): las de la revisión y 5 más del mismo tipo (pretérito perfecto de España) encontradas al aplicarla. El campo `fuente` lo dice («traducción adaptada»), como permite su licencia CC BY 2.0 FR con atribución. Las frases en chino no se tocan, salvo la puntuación, que pasa a ancho completo (？！，。).
- **Funciones**: 去不去 y 要不要 → situacional; 想什么呢 → reacción; 好吧 → acuerdo.
- **Pinyin hablado** de las preguntas «V不V» con 不 neutro: hǎo bu hǎo, shì bu shì, qù bu qù, yào bu yào.
- **Ejemplos nuevos** donde se repetían (唱 y 好听, 我很好) o usaban otro sentido o un nivel alto (玩, 小).

## Dudas abiertas para un revisor nativo (15 ítems)

Están en el campo `duda` de cada ítem. La app no las muestra.

| Ítem | Hanzi | Duda |
|---|---|---|
| c199 | 拜拜 | Pronunciación: el generador da bàibài; en la calle se oye sobre todo báibái o bāibāi. Confirmar cuál se graba. |
| w241 | 谢谢 | Revisión T074: ¿es natural responder 没事儿 a 谢谢 o solo a 对不起? Confirmar con nativo. |
| w014 | 不客气 | Revisión T074: ¿es natural 没事儿 como respuesta a 谢谢 entre amigos? Confirmar con nativo. |
| c190 | 多大了 | 多大年纪 (en el uso) es de nivel superior: solo se menciona. |
| w006 | 百 | El ejemplo usa palabras por encima del nivel 2: 世纪 (4). |
| w157 | 便宜 | El ejemplo usa palabras por encima del nivel 2: 地方 (3). |
| w039 | 店 | El ejemplo usa palabras por encima del nivel 2: 报纸 (3), 杂志 (4). |
| w212 | 外 | El ejemplo usa palabras por encima del nivel 2: 窗 (4). |
| w231 | 先生 | El ejemplo usa palabras por encima del nivel 2: 安 (5), 田 (6). |
| w211 | 同学 | El ejemplo usa palabras por encima del nivel 2: 附近 (3). |
| w027 | 大学 | El ejemplo usa palabras por encima del nivel 2: 经济 (4). |
| w210 | 听见 | El ejemplo usa palabras por encima del nivel 2: 孩 (?). |
| c010 | 没问题 | Revisión T074: 可以 no es un equivalente «de libro» exacto de 没问题 (es permiso o aceptación). Revisar el campo libro. |
| w045 | 对不起 | El ejemplo usa palabras por encima del nivel 2: 迟到 (3). |
| w256 | 一点儿 | El ejemplo usa palabras por encima del nivel 2: 讲 (3). |

## Todos los hallazgos

| Ítem | Campo | Tipo | Problema | Decisión |
|---|---|---|---|---|
| w071 | uso | mejora | «vale» es forma de España; en Latinoamérica se usa «de acuerdo» u «okey». | Aplicado |
| w147 | ejemplo.es | mejora | Tatoeba: 您 es singular y de respeto; «¿quieren comer algo?» está en plural. | Aplicado |
| w148 | ejemplo.es | mejora | «¿Tenéis…?» es de España (Tatoeba). | Aplicado |
| w148 | es | mejora | «vosotros» es forma solo de España en texto escrito por la IA; para un usuario peruano conviene quitarlo o indicarlo. | Aplicado |
| w057 | ejemplo.es | mejora | «conoceros» es de España (Tatoeba). | Aplicado |
| w241 | uso | duda | 没事儿 se usa sobre todo como respuesta a 对不起; como respuesta a 谢谢 es menos típico que 不客气 o 不用谢. Necesita nativo. | Anotado como duda: Queda en el campo `duda` del ítem para el revisor nativo. |
| w014 | uso | duda | Igual que en w241: 没事儿 como respuesta a 谢谢 es menos típico que 不用谢. | Anotado como duda: Queda en el campo `duda` del ítem para el revisor nativo. |
| w222 | uso | mejora | Redacción confusa: «Al hablar con quien escucha». | Aplicado |
| w182 | ejemplo.hanzi | mejora | Signo de interrogación ASCII (?) en lugar de ？ de ancho completo. | Aplicado |
| w085 | ejemplo.hanzi | mejora | Espacio y signo ASCII antes del cierre de interrogación. | Aplicado |
| w274 | ejemplo.hanzi | mejora | Signo ASCII (?) en lugar de ？. | Aplicado |
| w281 | ejemplo.hanzi | mejora | Signo ASCII (?) en lugar de ？. | Aplicado |
| w164 | ejemplo.hanzi | mejora | Coma ASCII en lugar de ，. | Aplicado |
| c185 | ejemplo.hanzi | mejora | El ejemplo es idéntico al de c129 (我很好，你呢？); conviene variarlo. | Aplicado |
| c106 | es | mejora | «¡Madre mía!» suena a España; en Latinoamérica es más neutro «¡Dios mío!». | Aplicado |
| c106 | ejemplo.es | mejora | Coherente con el cambio de es. | Aplicado |
| c186 | uso | mejora | La fórmula estándar y más natural es 很高兴认识你; 认识你很高兴 es menos frecuente. Conviene indicarlo. | Aplicado |
| w003 | ejemplo.es | mejora | «coche» es de España (Tatoeba); en Perú «auto» o «carro». | Aplicado |
| w123 | ejemplo.es | mejora | «coche» es de España (Tatoeba). | Aplicado |
| w279 | ejemplo.es | mejora | «coche» es de España y «éste» con tilde es ortografía antigua. | Aplicado |
| w284 | ejemplo.es | mejora | «Éstos» con tilde: la RAE recomienda sin tilde. | Aplicado |
| c137 | es | mejora | «¿Vale?» es forma de España. | Aplicado |
| c137 | ejemplo.es | mejora | «¿vale?» es de España. | Aplicado |
| c137 | pinyin_habla | duda | Al hablar 好不好 suele decirse con 不 neutro (hǎo bu hǎo); verificar la convención del proyecto. | Aplicado |
| w081 | ejemplo.es | mejora | «¿A qué hora te vas a ir a casa?» es un futuro perifrástico forzado; el chino es simple. | Aplicado |
| w295 | pinyin | error | En 有只猫, 只 es el clasificador de animales: zhī (1.er tono), no zhǐ. | Aplicado |
| w295 | ejemplo.pinyin_habla | error | Mismo error: 只 es zhī; además yǒu no cambia a yóu antes de 1.er tono. | Aplicado |
| w077 | ejemplo.es | mejora | 在喝茶 es acción en curso; la traducción en presente simple pierde ese matiz. | Aplicado |
| w050 | ejemplo.es | error | La traducción omite 来吃吧！ («¡ven a comer!»); no es fiel a la frase. | Aplicado |
| w216 | ejemplo.es | mejora | El chino no indica género de 朋友; «tu amiga» es una decisión de Tatoeba. | Aplicado |
| w090 | es | mejora | «empanadillas» es forma de España; en Latinoamérica sería más claro «dumplings chinos» o «empanaditas». | Aplicado |
| w126 | uso | duda | «El pan no es comida tradicional china» presentado como hecho: los 馒头 y 包子 al vapor sí son tradicionales; 面包 se refiere al pan de estilo occidental. Matizar. | Aplicado |
| w117 | ejemplo.es | mejora | «Yo no vendo» no refleja 不会…的 (no lo venderé / no lo haría). | Aplicado |
| w019 | uso | mejora | Es un calco (traducción literal de 超级市场), no un préstamo fonético. | Aplicado |
| w191 | uso | mejora | El uso no tiene traducción ni explicación. | Aplicado |
| w191 | ejemplo.pinyin_habla | mejora | 前边 se pronuncia qiánbian con 边 neutro; el pinyin separa las sílabas. | No aplicado: Pendiente: igual que el anterior (前边 → qiánbian, con 边 neutro). |
| w191 | ejemplo.pinyin | mejora | 前边 es una sola palabra: qiánbian. | No aplicado: Pendiente: 前边 no está en el temario, así que el segmentador lo separa (qián biān). Se corregirá con el diccionario de palabras. |
| c175 | uso | duda | «Más natural que 有…吗 al hablar» es una afirmación dudosa; ambas formas son naturales. Necesita nativo. | Aplicado |
| c199 | funcion | duda | 拜拜 es despedida; «cortesia» es discutible, tal vez «situacional». | No aplicado: Se mantiene «cortesia»: una despedida es una fórmula de cortesía. |
| w283 | ejemplo.es | mejora | Tatoeba: el chino no marca género; «sola» lo presupone. Además en Perú se usa más el pretérito simple. | Aplicado |
| w163 | ejemplo.es | mejora | «Le vi» (leísmo) es propio de España; en español latinoamericano se dice «lo vi». | Aplicado |
| w080 | ejemplo.es | mejora | Cifra en dígitos dentro de texto corrido; mejor en letras y más natural. | Aplicado |
| w011 | ejemplo.hanzi | mejora | El ejemplo usa 边…边… (acciones simultáneas), un sentido que ni «es» ni «uso» recogen (solo «lado» y compuestos). Falta consistencia. | Aplicado |
| w011 | ejemplo.es | mejora | Traducción con «Yo» innecesario y orden que enfatiza el libro, no la simultaneidad. | Aplicado |
| w137 | ejemplo.es | mejora | 女士 es «señora/dama» (trato formal), no «chicas». | Aplicado |
| w155 | ejemplo.es | mejora | 女士 es «señora/dama» (trato formal), no «chicas»; contradice el propio es/uso del ítem. | Aplicado |
| w020 | es | mejora | «coche» es uso de España; en Perú y Latinoamérica se dice «auto/carro». Afecta también a w175, w226 (uso), w098, w298 (uso), w020 (ejemplo). | Aplicado |
| w020 | ejemplo.es | mejora | «coche» (España) en traducción de Tatoeba. | Aplicado |
| w020 | uso | mejora | «ir en coche/bus»: «coche» es de España. | Aplicado |
| w175 | uso | mejora | «subir al coche»: «coche» es de España. | Aplicado |
| w226 | uso | mejora | «bajar del coche»: «coche» es de España. | Aplicado |
| w298 | uso | mejora | «ir en coche/bus»: «coche» es de España. | Aplicado |
| w098 | es | mejora | «(un coche)» es uso de España. | Aplicado |
| c139 | funcion | duda | «particula» no encaja: 去不去 es una pregunta afirmativo-negativa (V不V), no una partícula. Quizá «situacional». | Aplicado |
| c188 | funcion | duda | «particula» no encaja: 要不要 es una pregunta V不V para ofrecer algo. Quizá «situacional». | Aplicado |
| w093 | uso | mejora | Ejemplo del uso termina con punto ASCII «.» en vez de «。» y no lleva traducción (a diferencia de otros ítems). | Aplicado |
| w129 | ejemplo.hanzi | mejora | Termina con punto ASCII «.» en lugar de «。». | Aplicado |
| w168 | uso | mejora | Punto ASCII «.» en vez de «。» y sin traducción. | Aplicado |
| w055 | es | mejora | «céntimo» es de España; en Latinoamérica «centavo». | Aplicado |
| w007 | ejemplo.es | mejora | «Llamame» es voseo (Argentina/Uruguay); para español neutro/Perú «Llámame». | Aplicado |
| c196 | es | mejora | «¿Estás?» suena incompleto en español; el sentido es «¿estás ahí / estás disponible?». | Aplicado |
| w291 | uso | mejora | Ejemplo del uso sin traducción y sin puntuación china. | Aplicado |
| w215 | ejemplo.es | mejora | «Ya es muy de noche» es forzado; 太晚了 es «ya es muy tarde». | Aplicado |
| w063 | ejemplo.es | mejora | «pertenece a» no refleja 那是公司的钱 (Eso es el dinero de la empresa); además «compañía» vs «empresa» del es. | Aplicado |
| w161 | ejemplo.es | mejora | 不想 es presente («no quiero»), la traducción lo pone en pasado («quería»). | Aplicado |
| c179 | es | mejora | 老师好 es «hola, profesor/a», no «buenos días» (se usa a cualquier hora). Igual en el ejemplo con 同学们好. | Aplicado |
| c179 | ejemplo.es | mejora | «Buenos días» no está en el chino; 同学们好 = «hola, chicos/estudiantes». | Aplicado |
| w043 | ejemplo.es | mejora | 不会 es «no sabe», no «no puede»; además el ejemplo usa 读书 con sentido «leer», que no figura en es (solo «estudiar; ir a la escuela»). Orden invertido (读书写字 = leer y escribir). | Aplicado |
| w043 | es | mejora | Falta el sentido «leer (libros)» que usan uso y ejemplo. | Aplicado |
| w069 | uso | error | Afirmar que 汉语 lo dicen «sobre todo los extranjeros» es falso/engañoso: es término común entre los propios chinos (汉语拼音, HSK = 汉语水平考试, 汉语词典). | Aplicado |
| w069 | ejemplo.hanzi | mejora | Signo de interrogación ASCII «?» en vez de «？». | Aplicado |
| w025 | ejemplo.es | mejora | «vuestros» es de España; además 你的孩子 es singular («tu hijo/a»). | Aplicado |
| w234 | ejemplo.pinyin | mejora | Un nombre propio se escribe junto y con mayúscula (como en «es»: Xiǎoyǔ). | Aplicado |
| w166 | ejemplo.es | mejora | «ésta» con tilde diacrítica está desaconsejada por la RAE. | Aplicado |
| c010 | libro | duda | 可以 no es un equivalente «de libro» de 没问题, sino un sinónimo de significado algo distinto (permiso/aceptable). | Anotado como duda: Queda en el campo `duda` del ítem para el revisor nativo. |
| w101 | ejemplo.es | mejora | En Perú/Latinoamérica es más natural el pretérito simple con «hoy». | Aplicado |
| c198 | ejemplo.pinyin | error | En 这只猫 el clasificador 只 se lee zhī (1.er tono), no zhǐ. | Aplicado |
| c198 | ejemplo.pinyin_habla | error | Mismo error: 只 clasificador es zhī. | Aplicado |
| w287 | ejemplo.pinyin | error | Ejemplo con 只 como clasificador: se lee zhī, no zhǐ (contradice el propio ítem). | Aplicado |
| w287 | ejemplo.pinyin_habla | error | Mismo error de tono: zhī, no zhǐ. | Aplicado |
| w064 | ejemplo.pinyin | error | 只 clasificador es zhī, no zhǐ. | Aplicado |
| w064 | ejemplo.pinyin_habla | error | zhǐ debe ser zhī; además 两 (liǎng) delante de 1.er tono no cambia a liáng (el cambio solo ocurre ante otro 3.er tono). | Aplicado |
| w036 | ejemplo.es | mejora | «he visto» es un perfecto compuesto más peninsular; en Latinoamérica se usa el pretérito. | Aplicado |
| w189 | es | mejora | «teléfono móvil» y «móvil» son formas de España. | Aplicado |
| w189 | ejemplo.es | mejora | «móvil» es de España. | Aplicado |
| w097 | es | mejora | «conducir» es más peninsular; en Latinoamérica (Perú) se dice «manejar», como en el propio uso. | Aplicado |
| c122 | es | mejora | «Vale» es de España; para Perú es mejor «Está bien» / «Ya, ya». | Aplicado |
| c122 | ejemplo.es | mejora | «Vale, vale» es de España. | Aplicado |
| c121 | es | mejora | «Vale» es de España. | Aplicado |
| c121 | ejemplo.es | mejora | «Vale» es de España. | Aplicado |
| c195 | es | mejora | «Vale» es de España. | Aplicado |
| c195 | ejemplo.es | mejora | «Vale» es de España. | Aplicado |
| c120 | es | mejora | «vale» es de España. | Aplicado |
| c120 | ejemplo.es | mejora | «vale» es de España. | Aplicado |
| c197 | es | mejora | «Vale» es de España. | Aplicado |
| c197 | ejemplo.es | mejora | «Vale» es de España. | Aplicado |
| c123 | es | mejora | «Vale» es de España. | Aplicado |
| w001 | ejemplo.es | mejora | Leísmo («le conocen / le quieren»), propio de España; en Latinoamérica «lo». | Aplicado |
| w018 | ejemplo.hanzi | mejora | El ejemplo es idéntico al de w074 (好听); conviene uno distinto que muestre 唱. | Aplicado |
| w023 | uso | mejora | «gafas» es más de España; en Perú se dice «lentes». | Aplicado |
| c105 | uso | duda | «Sin connotación religiosa» es afirmación tajante; 天 es «cielo», y la expresión equivale al «Oh my God» pero no es claro que sea neutra del todo. Revisar con nativo. | Aplicado |
| w206 | ejemplo.hanzi | mejora | Signo de exclamación ASCII (!) en vez del chino (！). | Aplicado |
| w251 | uso | duda | El dato «En Pekín nieva poco» es impreciso y no aporta sobre la palabra; revisar si se mantiene. | No aplicado: Se mantiene: en Pekín el invierno es seco y nieva poco; queda para el revisor nativo. |
| c136 | funcion | mejora | 想什么呢 no es una partícula; funciona como reacción/pregunta coloquial. | Aplicado |
| w012 | ejemplo.es | mejora | «se había puesto malo» es poco natural/peninsular; mejor «enfermo/a». | Aplicado |
| w045 | ejemplo.es | mejora | «he llegado tarde» es perfecto compuesto peninsular; preferible el pretérito. | Aplicado |
| w044 | ejemplo.hanzi | mejora | Signo de interrogación ASCII (?) en vez de ？. | Aplicado |
| w041 | ejemplo.hanzi | mejora | Signo de interrogación ASCII (?) en vez de ？. | Aplicado |
| w054 | ejemplo.es | mejora | «le echamos de menos» es incorrecto (想你 = «te») y «echar de menos» es de España. | Aplicado |
| w115 | ejemplo.es | mejora | 一些 es «algunas», no «un par». | Aplicado |
| w144 | ejemplo.pinyin | mejora | El nombre propio 小雨 debe escribirse junto y con mayúscula (Xiǎoyǔ), como en la traducción. | Aplicado |
| w144 | ejemplo.pinyin_habla | mejora | Nombre propio junto y con mayúscula. | Aplicado |
| w030 | ejemplo.es | mejora | «conducir» es más peninsular; en Perú «manejar». | Aplicado |
| c015 | funcion | mejora | 好吧 expresa aceptación/concesión, como 那好吧 (acuerdo); «particula» no encaja. | Aplicado |
| c191 | es | mejora | «coche» es de España; en Perú «carro/auto». | Aplicado |
| c191 | ejemplo.es | mejora | «coche» es de España. | Aplicado |
| c127 | es | mejora | «me vale» es más coloquial peninsular/mexicano; opción más neutra. | Aplicado |
| c127 | ejemplo.es | mejora | Igual que es. | Aplicado |
| w214 | ejemplo.hanzi | mejora | Frase por encima del nivel (常, 公园), según la duda existente; poco apta para principiantes. | Aplicado |
