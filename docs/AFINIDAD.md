# Niveles de afinidad

Los dos modelos que ordenan la búsqueda, para después del MVP (D-029). Lo que quieren Arnaldo y Felipe está en "Qué queremos". El resto es una propuesta de Claude, para decidirla cuando la app esté terminada.

## Qué queremos

Buscar sin elegir etiquetas. "Ingeniero civil en computación", "Ingeniero en computación" e "Ingeniero en programación" son casi lo mismo, y quien estudió eso también puede trabajar en procesos, en IA o como Project Manager. La app tiene que saberlo sola.

Hay un modelo por lado, y cada persona lo puede apagar o cambiarle el nivel:

| | Empresa | Candidato |
|---|---|---|
| Qué ordena | Quienes ya postularon a cada oferta | Las ofertas de Explorar |
| Dónde se ajusta | En los postulantes de esa oferta | En Filtros |
| Apagado | Se ven todos | Se ven todas |

Los niveles van uno dentro del otro: lo que entra en el 3 también está en el 2, y lo del 2, en el 1.

| Nivel | Quién entra | Si se busca a alguien que programe en JavaScript con React |
|---|---|---|
| 3 | Cumple todo lo que se pide | Solo quien sabe React |
| 2 | Es del área específica, con alguna diferencia | También quien usa Vue o Angular |
| 1 | Es del área general | También quien hace desarrollo web en PHP |

Del lado del candidato, a un desarrollador web no le aparecen avisos de bodega ni de caja en ningún nivel. El sueldo, la distancia y los demás filtros siguen aparte y se aplican igual.

## Propuesta

**Un solo cálculo, usado de los dos lados.** Los dos modelos responden la misma pregunta: cuánto calza esta persona con esta oferta. Con uno solo se etiqueta la mitad de los datos, y no pasa que la oferta le aparezca a alguien que la empresa ve fuera de nivel.

**En dos pasos:**

1. *Entender el texto.* Del aviso y del perfil se sacan el oficio y las habilidades, y se llevan a nombres comunes. Ahí "Ingeniero en computación" y "Ingeniero civil en computación" quedan juntos.
2. *Asignar el nivel.* Un clasificador simple mira cuántas de las habilidades pedidas tiene la persona, qué tan cerca están las que le faltan (Vue está cerca de React; Excel, no), el oficio, la experiencia y los estudios.

El nivel 3 no debería adivinarse. "Cumple todo" se puede comprobar, habilidad por habilidad.

Así se puede decir por qué aparece alguien: "Calza en JavaScript y CSS. No menciona React." Un modelo que solo entrega un número no puede.

Los vectores se calculan al guardar la oferta o el perfil, no al buscar. Con los modelos chicos de la tabla no hace falta una GPU.

## Con qué datos

En este orden:

1. **Un modelo ya entrenado y una lista pública de oficios.** Funciona desde el primer día, sin datos propios.

   | Qué | Para qué | Licencia |
   |---|---|---|
   | [ESCO](https://esco.ec.europa.eu/es) | Unas 3.000 ocupaciones con sus otros nombres en español, y las habilidades esenciales y opcionales de cada una | Libre para cualquier uso, citando a la Comisión Europea |
   | [JobBERT-v3](https://huggingface.co/TechWolf/JobBERT-v3) | Comparar cargos y habilidades. Lee hasta 64 tokens: sirve para un título, no para un aviso entero | MIT |
   | [multilingual-e5-small](https://huggingface.co/intfloat/multilingual-e5-small) | Comparar textos más largos | MIT |

   ESCO es europea. Los títulos chilenos, como "Ingeniero civil en" o "Ingeniero de ejecución", hay que sumarlos a mano.

2. **Ejemplos etiquetados por ustedes.** Entre 300 y 500 parejas de oferta y persona, cada una con su nivel de 0 a 3 (el número es una estimación). Las etiquetan los dos por separado: donde no coincidan, la definición del nivel está floja y hay que afinarla antes de entrenar. Esta es la vara para saber si el modelo sirve.

   Para partir sirve [TalentCLEF 2026](https://zenodo.org/records/19652670): ofertas y currículums en español para esta misma tarea, con 10 ofertas y 472 currículums en su parte de desarrollo. Son sintéticos, no de personas reales, y traen licencia CC BY 4.0. Solo dicen si calza o no, así que el nivel hay que ponerlo.

3. **Lo que pase en la app.** Deslizar, postular, aceptar y rechazar muestran qué le interesa a cada uno, pero solo ayudan cuando hay volumen. También enseñan sesgos: si una empresa rechaza por la edad, el modelo aprende a rechazar por la edad.

No conviene sacar avisos de otros portales: sus condiciones suelen prohibirlo.

## Qué cuidar desde ahora

- **No hace falta cambiar nada en los datos.** El aviso, el perfil, la experiencia y los estudios ya se guardan tal como los escribe cada persona, y también cada decisión con su fecha. No hay que pedir más etiquetas.
- **Nadie desaparece en silencio.** Con un nivel puesto, la pantalla dice cuántos quedaron fuera y deja ampliar. Si no, alguien postula, la empresa nunca lo ve y su postulación queda pendiente para siempre.
- **El modelo no mira** nombre, foto, edad, sexo, nacionalidad ni comuna.
- **Hay que avisarlo.** La nueva ley de datos personales, la 21.719, rige [desde el 15 de octubre de 2027](https://www.dmcia.cl/insights/ley-21855-vigencia-ley-datos-personales). Pide informar cuando hay decisiones automatizadas o perfiles, y da [derecho a una explicación](https://www.diarioconstitucional.cl/2026/07/17/la-nueva-ley-de-proteccion-de-datos-y-sus-impactos-inadvertidos-para-los-sindicatos-por-diego-varas-villalon/). Si se va a entrenar con datos de la app, el registro tiene que decirlo desde antes de juntarlos. Conviene que lo revise un abogado.

## Por decidir

1. Cómo parte cada lado. Propuesta: el candidato en nivel 1, para que no vea avisos de otro rubro, y la empresa apagado, para que nadie quede fuera sin que ella lo haya elegido.
2. Si la empresa marca qué es indispensable para el nivel 3. Propuesta: la app muestra lo que encontró en el aviso ("JavaScript, React") y ella toca lo que no puede faltar.
3. Si el modelo es parte de un ramo o de la tesis. En ese caso puede que tengan que entrenar uno propio y mostrar sus métricas, y la propuesta cambia.
