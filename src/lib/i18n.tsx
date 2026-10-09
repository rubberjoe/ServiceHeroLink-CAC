"use client";

import { createContext, useContext, useEffect, useState } from "react";

type Lang = "en" | "es";

const en = {
  ai_title: "Or just tell us about yourself", ai_ph: "e.g. I'm 16, I love animals and the outdoors, I'm free Saturday mornings and can bike about 5 miles from 60187.",
  ai_go: "Fill it in for me", ai_busy: "Reading…", ai_also: "We also picked up:", ai_age: "Age {n}", ai_zip: "ZIP {z}", ai_check: "Check the choices below, change anything, then save.",
  hello_m: "Good morning", hello_a: "Good afternoon", hello_e: "Good evening",
  discover_sub: "Here are a few things picked for you. No forms, just tap.",
  count: "{n} of {total}", not_for_me: "Not for me", save: "Save", im_in: "I'm in!",
  stamp_in: "I'M IN", stamp_out: "NOT FOR ME", swipe_hint: "Swipe right to join, left to skip, or use the buttons.",
  why_fits: "Why it fits", more_details: "More details",
  f_Interests: "Interests", f_Skills: "Skills", f_Age: "Age", f_Distance: "Distance", f_Days: "Days", f_Times: "Times",
  msg_joined: "You're in! {org} will take a look. 🎉", msg_already: "You've already applied to that one. Here's another!",
  msg_saved: "Saved for later. 💚", msg_skip: "No problem. Next one!", msg_err: "Something went wrong. Give it another try.",
  caught_up: "You're all caught up!", caught_sub: "Check back soon, or look at everything on the map.",
  joined_summary: "You joined {j} and saved {s}. ", open_map: "Open the map", see_all: "See all",
  qs_title: "Quick start", qs_sub: "Three taps and you will see matches picked for you.",
  qs_1: "1. What do you care about?", qs_2: "2. Which days are you free?", qs_3: "3. How far will you travel?",
  miles: "miles", show_matches: "Show my matches", saving: "Saving…",
  tab_Discover: "Discover", tab_Find: "Find", tab_Map: "Map", tab_Shifts: "Shifts", tab_Hours: "Hours", tab_Profile: "Profile",
  tab_Home: "Home", tab_Applicants: "Applicants", "tab_Check-in": "Check-in", tab_Impact: "Impact",
  a_title: "Make it easier to read", a_large: "Larger text", a_contrast: "High contrast", a_motion: "Reduce motion", a_lang: "Language",
  c_Animals: "Animals", c_Environment: "Environment", c_Education: "Education", c_Youth: "Youth", "c_Food Assistance": "Food Assistance",
  "c_Community Service": "Community Service", c_Healthcare: "Healthcare", "c_Family Support": "Family Support",
  "c_Disability Services": "Disability Services", c_History: "History", "c_Arts & Culture": "Arts & Culture", c_Recreation: "Recreation", c_Veterans: "Veterans",
  d_Monday: "Monday", d_Tuesday: "Tuesday", d_Wednesday: "Wednesday", d_Thursday: "Thursday", d_Friday: "Friday", d_Saturday: "Saturday", d_Sunday: "Sunday",
};

const es: Record<keyof typeof en, string> = {
  ai_title: "O simplemente cuéntanos sobre ti", ai_ph: "p. ej. Tengo 16 años, me encantan los animales y la naturaleza, estoy libre los sábados por la mañana y puedo ir en bici unas 5 millas desde 60187.",
  ai_go: "Rellénalo por mí", ai_busy: "Leyendo…", ai_also: "También entendimos:", ai_age: "{n} años", ai_zip: "Código postal {z}", ai_check: "Revisa las opciones de abajo, cambia lo que quieras y guarda.",
  hello_m: "Buenos días", hello_a: "Buenas tardes", hello_e: "Buenas noches",
  discover_sub: "Estas son algunas opciones elegidas para ti. Sin formularios, solo toca.",
  count: "{n} de {total}", not_for_me: "No es para mí", save: "Guardar", im_in: "¡Me apunto!",
  stamp_in: "¡ME APUNTO!", stamp_out: "NO ES PARA MÍ", swipe_hint: "Desliza a la derecha para unirte, a la izquierda para omitir, o usa los botones.",
  why_fits: "Por qué te queda bien", more_details: "Más detalles",
  f_Interests: "Intereses", f_Skills: "Habilidades", f_Age: "Edad", f_Distance: "Distancia", f_Days: "Días", f_Times: "Horarios",
  msg_joined: "¡Listo! {org} revisará tu solicitud. 🎉", msg_already: "Ya te postulaste a esta. ¡Aquí tienes otra!",
  msg_saved: "Guardado para después. 💚", msg_skip: "Sin problema. ¡La siguiente!", msg_err: "Algo salió mal. Inténtalo de nuevo.",
  caught_up: "¡Estás al día!", caught_sub: "Vuelve pronto o mira todo en el mapa.",
  joined_summary: "Te uniste a {j} y guardaste {s}. ", open_map: "Abrir el mapa", see_all: "Ver todo",
  qs_title: "Inicio rápido", qs_sub: "Con tres toques verás opciones elegidas para ti.",
  qs_1: "1. ¿Qué te importa?", qs_2: "2. ¿Qué días estás libre?", qs_3: "3. ¿Qué tan lejos puedes ir?",
  miles: "millas", show_matches: "Mostrar mis opciones", saving: "Guardando…",
  tab_Discover: "Descubrir", tab_Find: "Buscar", tab_Map: "Mapa", tab_Shifts: "Turnos", tab_Hours: "Horas", tab_Profile: "Perfil",
  tab_Home: "Inicio", tab_Applicants: "Solicitantes", "tab_Check-in": "Registro", tab_Impact: "Impacto",
  a_title: "Hazlo más fácil de leer", a_large: "Texto más grande", a_contrast: "Alto contraste", a_motion: "Menos movimiento", a_lang: "Idioma",
  c_Animals: "Animales", c_Environment: "Medio ambiente", c_Education: "Educación", c_Youth: "Juventud", "c_Food Assistance": "Ayuda alimentaria",
  "c_Community Service": "Servicio comunitario", c_Healthcare: "Salud", "c_Family Support": "Apoyo a familias",
  "c_Disability Services": "Servicios para discapacidad", c_History: "Historia", "c_Arts & Culture": "Arte y cultura", c_Recreation: "Recreación", c_Veterans: "Veteranos",
  d_Monday: "Lunes", d_Tuesday: "Martes", d_Wednesday: "Miércoles", d_Thursday: "Jueves", d_Friday: "Viernes", d_Saturday: "Sábado", d_Sunday: "Domingo",
};

const DICT = { en, es };
type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (key: string, vars?: Record<string, string | number>) => string };
const C = createContext<Ctx>({ lang: "en", setLang: () => {}, t: (k) => k });

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("vm_lang");
      if (saved === "en" || saved === "es") setLangState(saved);
      else if (navigator.language?.toLowerCase().startsWith("es")) setLangState("es");
    } catch {}
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  const setLang = (l: Lang) => {
    setLangState(l);
    try { localStorage.setItem("vm_lang", l); } catch {}
  };
  const t = (key: string, vars?: Record<string, string | number>) => {
    const raw = (DICT[lang] as Record<string, string>)[key] ?? (DICT.en as Record<string, string>)[key] ?? key;
    return vars ? raw.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? "")) : raw;
  };
  return <C.Provider value={{ lang, setLang, t }}>{children}</C.Provider>;
}

export const useT = () => useContext(C);
