/**
 * Spanish for the skill-growth features (Skill Growth page, skill tags, avoid rules, career
 * planner, flyer reader, safety review). Merged into ES in es-dict.ts; entries there win.
 * Keys with {0}, {1}… are templates, same as es-dict.ts.
 */
export const ES_GROWTH: Record<string, string> = {
  // ── The 8 career skills ──
  "Career & self-development": "Carrera y desarrollo personal", "Communication": "Comunicación", "Critical thinking": "Pensamiento crítico",
  "Equity & inclusion": "Equidad e inclusión", "Leadership": "Liderazgo", "Professionalism": "Profesionalismo", "Teamwork": "Trabajo en equipo",
  "Technology": "Tecnología", "Self-dev.": "Desarrollo", "Inclusion": "Inclusión", "★ {0}": "★ {0}",
  "Learning about yourself, setting goals, and growing on purpose": "Conocerte, ponerte metas y crecer a propósito",
  "Talking, listening, and writing clearly with all kinds of people": "Hablar, escuchar y escribir con claridad con todo tipo de personas",
  "Spotting problems, weighing options, and making good calls": "Detectar problemas, comparar opciones y tomar buenas decisiones",
  "Working respectfully with people of every background and ability": "Trabajar con respeto con personas de todos los orígenes y capacidades",
  "Guiding, teaching, or organizing others toward a goal": "Guiar, enseñar u organizar a otros hacia una meta",
  "Being on time, dependable, and responsible": "Ser puntual, confiable y responsable",
  "Working well with others to get the job done": "Trabajar bien con otros para lograr el objetivo",
  "Using computers, apps, and tools to get work done": "Usar computadoras, apps y herramientas para hacer el trabajo",

  // ── Causes added when duplicate names were merged ──
  "Sports & Recreation": "Deportes y recreación", "Senior Assistance": "Ayuda a personas mayores", "Housing": "Vivienda",

  // ── Skill Growth page ──
  "Skill Growth": "Crecimiento de habilidades",
  "Other apps track your hours. ServiceHeroLink plans what you learn next.": "Otras apps registran tus horas. ServiceHeroLink planea lo que aprendes después.",
  "Skill balance": "Equilibrio de habilidades", "Verified hours": "Horas verificadas", "Goal skills reached": "Habilidades meta logradas",
  "Skill evidence": "Evidencia de habilidades", "Skills I want to build": "Habilidades que quiero desarrollar",
  "Pick 2 or 3. Your matches will favor opportunities that grow these, with less credit for skills you already have lots of hours in.":
    "Elige 2 o 3. Tus opciones darán prioridad a oportunidades que las desarrollen, con menos peso para habilidades en las que ya tienes muchas horas.",
  "Save my goal skills": "Guardar mis habilidades meta", "Saving…": "Guardando…", "Reading…": "Leyendo…",
  "Where your hours went": "En qué se fueron tus horas",
  "Verified hours, split across the skills each listing builds.": "Horas verificadas, repartidas entre las habilidades que desarrolla cada oportunidad.",
  "Log some hours to see your balance.": "Registra algunas horas para ver tu equilibrio.",
  "So far all your hours build one skill. Try something different next.": "Hasta ahora todas tus horas desarrollan una sola habilidad. Prueba algo diferente.",
  "Most of your hours build one or two skills. Try something different next.": "La mayoría de tus horas desarrollan una o dos habilidades. Prueba algo diferente.",
  "You're building a few different skills. Nice variety.": "Estás desarrollando varias habilidades. ¡Buena variedad!",
  "Your hours are spread across many skills. Great balance!": "Tus horas están repartidas entre muchas habilidades. ¡Gran equilibrio!",
  "{0} / {1} h · {2} evidence": "{0} / {1} h · evidencias: {2}",
  "No verified hours yet.": "Todavía no tienes horas verificadas.", "Find an opportunity": "Busca una oportunidad",
  "that builds your goal skills.": "que desarrolle tus habilidades meta.",
  "Reflect on a shift": "Reflexiona sobre un turno",
  "Write 2-3 sentences about what you actually did. We pick out the skills you used and quote the sentence that proves it.":
    "Escribe 2 o 3 oraciones sobre lo que hiciste. Identificamos las habilidades que usaste y citamos la oración que lo demuestra.",
  "Which opportunity?": "¿Qué oportunidad?", "Not linked to a listing": "Sin vincular a una oportunidad", "What did you do?": "¿Qué hiciste?",
  "e.g. I showed two new volunteers how to sort cans. A lady only spoke Spanish, so I helped her find what she needed.":
    "p. ej. Les enseñé a dos voluntarios nuevos a clasificar latas. Una señora solo hablaba español, así que la ayudé a encontrar lo que necesitaba.",
  "Save reflection": "Guardar reflexión", "Delete reflection": "Eliminar reflexión",
  "Found {0} skills you practiced. They're saved below.": "Encontramos {0} habilidades que practicaste. Están guardadas abajo.",
  "Found 1 skill you practiced. They're saved below.": "Encontramos 1 habilidad que practicaste. Está guardada abajo.",
  "We couldn't spot a specific skill in that one. Try describing one thing you did and how.":
    "No encontramos una habilidad específica. Intenta describir una cosa que hiciste y cómo la hiciste.",
  "Practiced {0}:": "Practicaste {0}:",
  "Career path planner": "Planificador de carrera",
  "Type a career you're curious about. We pick the 3 skills it needs and build a plan from real listings near you.":
    "Escribe una carrera que te interese. Elegimos las 3 habilidades que necesita y armamos un plan con oportunidades reales cerca de ti.",
  "e.g. I want to be a nurse": "p. ej. Quiero ser enfermera", "Build my plan": "Armar mi plan", "Planning…": "Planeando…",
  "Skills for this path:": "Habilidades para este camino:",
  "No open listings build these skills right now. Check back soon.": "Ahora no hay oportunidades abiertas que desarrollen estas habilidades. Vuelve pronto.",
  "Make these my goal skills": "Hacer de estas mis habilidades meta",
  "Written by AI using only listings our code found and checked.": "Escrito por IA usando solo oportunidades que nuestro código encontró y revisó.",
  "The AI's plan mentioned a listing we didn't give it, so we threw it out and built this one from your top matches.":
    "El plan de la IA mencionó una oportunidad que no le dimos, así que lo descartamos y armamos este con tus mejores opciones.",
  "Built from the listings that grow these skills the most for you.": "Armado con las oportunidades que más desarrollan estas habilidades para ti.",
  "Step {0}: {1}": "Paso {0}: {1}",
  "Résumé bullets": "Puntos para tu currículum",
  "Drafts from your verified hours and your own reflections. Edit them so they sound like you.":
    "Borradores a partir de tus horas verificadas y tus propias reflexiones. Edítalos para que suenen como tú.",
  "Draft my bullets": "Crear mis borradores", "Draft again": "Crear otra vez", "Drafting…": "Creando…",
  "You need some verified hours first. Once an organization confirms your hours, come back here.":
    "Primero necesitas horas verificadas. Cuando una organización confirme tus horas, vuelve aquí.",
  "Copy all": "Copiar todo", "Copied": "Copiado",
  "Hours are added by our code from your verified record, never by the AI.": "Las horas las agrega nuestro código desde tu registro verificado, nunca la IA.",
  "(Basic drafts: AI isn't turned on.)": "(Borradores básicos: la IA no está activada.)",
  "AI features are running in basic mode on this site. Everything still works with simpler rules.":
    "Las funciones de IA están en modo básico en este sitio. Todo sigue funcionando con reglas más simples.",
  "Sign in with a student account to see your skill growth.": "Inicia sesión con una cuenta de estudiante para ver el crecimiento de tus habilidades.",
  "Couldn't save that reflection.": "No se pudo guardar esa reflexión.", "Couldn't build a plan.": "No se pudo armar un plan.",
  "Write at least a sentence or two about what you did.": "Escribe al menos una o dos oraciones sobre lo que hiciste.",
  "Tell us a career you're curious about.": "Dinos una carrera que te interese.",

  // ── Reasons on cards ──
  "Builds {0}, one of your goal skills ({1} hours so far)": "Desarrolla {0}, una de tus habilidades meta ({1} horas hasta ahora)",
  "Builds {0}, one of your goal skills ({1} hour so far)": "Desarrolla {0}, una de tus habilidades meta ({1} hora hasta ahora)",
  "Uses what you're good at: {0}": "Usa lo que se te da bien: {0}",
  "Close to what you wrote about yourself": "Parecido a lo que escribiste sobre ti",
  "Builds {0}": "Desarrolla {0}",

  // ── My Hours ──
  "Skills your hours built": "Habilidades que desarrollaron tus horas",
  "Each shift's hours are split across the career skills that listing builds.": "Las horas de cada turno se reparten entre las habilidades que desarrolla esa oportunidad.",
  "Pick 2–3 skills you want to build": "Elige 2 o 3 habilidades que quieras desarrollar", "and we'll track them here.": "y las seguiremos aquí.",
  "Balance is 0 when every hour builds one skill and 100 when hours are spread evenly across all 8.":
    "El equilibrio es 0 cuando todas las horas desarrollan una sola habilidad y 100 cuando se reparten por igual entre las 8.",
  "Hours your organizations confirmed: completed shifts and hours they logged for you.":
    "Horas que confirmaron tus organizaciones: turnos completados y horas que registraron para ti.",
  "Track the skills you're building": "Sigue las habilidades que estás desarrollando",
  "Hours logged by the organization": "Horas registradas por la organización",

  // ── Profile: skills to build and avoid ──
  "Pick 2 or 3. Your matches will favor opportunities that grow these skills, and you can track them on":
    "Elige 2 o 3. Tus opciones darán prioridad a oportunidades que desarrollen estas habilidades, y puedes seguirlas en",
  "Anything you want to avoid?": "¿Algo que quieras evitar?",
  "Say it in your own words, like \"allergic to cats, nothing before 9, not on Sundays\". Listings that break these rules are never shown to you.":
    "Dilo con tus propias palabras, como \"alergia a los gatos, nada antes de las 9, los domingos no\". Nunca verás oportunidades que rompan estas reglas.",
  "e.g. I can't do mornings and I'm scared of dogs": "p. ej. No puedo en las mañanas y me dan miedo los perros",
  "We'll hide:": "Ocultaremos:", "Save to see the rules we understood.": "Guarda para ver las reglas que entendimos.",
  "No {0}": "Sin {0}", "Nothing before {0}": "Nada antes de las {0}", "Nothing after {0}": "Nada después de las {0}",
  "Not on Mondays": "Los lunes no", "Not on Tuesdays": "Los martes no", "Not on Wednesdays": "Los miércoles no",
  "Not on Thursdays": "Los jueves no", "Not on Fridays": "Los viernes no", "Not on Saturdays": "Los sábados no", "Not on Sundays": "Los domingos no",
  "Indoors only": "Solo bajo techo", "Outdoors only": "Solo al aire libre",

  // ── Find Opportunities ──
  "{0} listings are hidden because of what you asked to avoid.": "{0} oportunidades están ocultas por lo que pediste evitar.",
  "1 listing is hidden because of what you asked to avoid.": "1 oportunidad está oculta por lo que pediste evitar.",
  "Change that": "Cambiar eso",

  // ── Opportunity details ──
  "Skills this builds": "Habilidades que desarrolla", "Helpful skills to have": "Habilidades útiles",
  "Tagged by AI. Each quote was checked to really appear in this listing.": "Etiquetado por IA. Revisamos que cada cita aparezca de verdad en esta oportunidad.",
  "Tagged by keyword rules.": "Etiquetado con reglas de palabras clave.",
  "Fit {0}": "Ajuste {0}", "Growth {0}": "Crecimiento {0}",
  "(how well it suits you) and": "(qué tan bien te queda) y",
  "(how much it builds the skills you want) make {0}%.": "(cuánto desarrolla las habilidades que quieres) dan {0}%.",
  "(how much it builds the skills you want) make": "(cuánto desarrolla las habilidades que quieres) dan",
  "Each point on the chart is one part of the score. The further it reaches, the better that part fits.":
    "Cada punto del gráfico es una parte de la puntuación. Cuanto más lejos llega, mejor encaja esa parte.",
  "This listing is hidden from your recommendations because of your avoid rules:": "Esta oportunidad está oculta en tus recomendaciones por tus reglas para evitar:",
  "Change them": "Cambiarlas",

  // ── Create opportunity: flyer and safety review ──
  "Have a paper flyer? Snap it.": "¿Tienes un volante en papel? Tómale una foto.",
  "We'll read the photo and fill in the form below. Check everything before you post.": "Leeremos la foto y llenaremos el formulario. Revisa todo antes de publicar.",
  "Take or choose a photo": "Tomar o elegir una foto", "Reading flyer…": "Leyendo el volante…",
  "Filled in from your flyer. Please check every field.": "Llenado con tu volante. Revisa cada campo.",
  "Couldn't read that flyer.": "No se pudo leer ese volante.",
  "Street address (a public place)": "Dirección (un lugar público)",
  "Your listing was saved and is waiting for a quick safety review.": "Tu oportunidad se guardó y espera una revisión de seguridad rápida.",
  "Because students as young as 13 use ServiceHeroLink, listings that might ask for money or personal details, or that may not be safe for minors, are checked by a person before they go live. We noticed:":
    "Como estudiantes desde los 13 años usan ServiceHeroLink, una persona revisa antes de publicarlas las oportunidades que podrían pedir dinero o datos personales, o que podrían no ser seguras para menores. Notamos:",
  "Back to dashboard": "Volver al panel",
  "Asks volunteers for money": "Pide dinero a los voluntarios", "Asks for personal information": "Pide información personal",
  "May not be safe for minors": "Puede no ser seguro para menores", "Meeting place isn't public": "El lugar de encuentro no es público",
};
