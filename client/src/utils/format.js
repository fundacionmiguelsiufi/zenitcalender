import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";

export function formatDate(date, fmt = "dd/MM/yyyy") {
  return format(parseISO(date), fmt, { locale: es });
}

export function formatTime(date, fmt = "HH:mm") {
  return format(parseISO(date), fmt, { locale: es });
}

export function formatDateTime(date, fmt = "dd/MM/yyyy HH:mm") {
  return format(parseISO(date), fmt, { locale: es });
}

export function daysOfWeek() {
  return ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
}

export function shortDaysOfWeek() {
  return ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
}
