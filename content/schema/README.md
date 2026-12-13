# Esquema de ítem — listas cerradas (crear item.schema.json a partir de esto)
- registro: estandar | neutro | coloquial | internet
- region: general | norte | norte-pekin | sur
- vigencia: estable | de-moda | en-declive   (jerga: campo revisado_en)
- funcion: reaccion | acuerdo | muletilla | conector | cortesia |
  situacional | particula | tratamiento | chengyu
- estado: borrador-ia | revisado-ia | revisado-humano | verificado-nativo
- nivel: 1 | 2 | 3 | 4  (= nivel más alto de sus palabras en el temario,
  salvo nivel_excepcion con motivo)
- Campos obligatorios: id, hanzi, pinyin, pinyin_habla, es, literal, nivel,
  registro, region, vigencia, funcion, uso, libro (puede ser ""), estado,
  fuente, licencia, ejemplos[] (con audio), audio.
- Una expresión por ítem.
- La semilla de content/seed/ está INCOMPLETA a propósito (sin ejemplos,
  audio, fuente ni licencia): el pipeline la completa.
