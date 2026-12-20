import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../services/api";
import { Loading, Error } from "../components";
import { Calendar, Clock, User, Mail, ArrowLeft, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";
import { formatDate, formatTime, shortDaysOfWeek } from "../utils/format";

export default function Event() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [eventType, setEventType] = useState(null);
  const [owner, setOwner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [attendeeName, setAttendeeName] = useState("");
  const [attendeeEmail, setAttendeeEmail] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [availabilities, setAvailabilities] = useState([]);
  const [availableTimes, setAvailableTimes] = useState([]);
  const [step, setStep] = useState("select"); // select | confirm | success

  useEffect(() => {
    api
      .get(`/event-types/${id}`)
      .then((res) => {
        setEventType(res.data.eventType);
        setOwner(res.data.eventType.user);
      })
      .catch(() => toast.error("No se pudo cargar el tipo de evento"))
      .finally(() => setLoading(false));

    api.get(`/availability/${id}`).then((res) => {
      setAvailabilities(res.data.availabilities || []);
    });
  }, [id]);

  const dayOfWeekName = (dow) => shortDaysOfWeek()[dow];
  const userAvailability = availabilities.find((a) => a.dayOfWeek === new Date(selectedDate || 0).getDay());

  useEffect(() => {
    if (!selectedDate || !userAvailability) {
      setAvailableTimes([]);
      return;
    }

    const times = [];
    const start = userAvailability.startTime.split(":");
    const end = userAvailability.endTime.split(":");
    let h = parseInt(start[0]);
    const endH = parseInt(end[0]);
    const endM = parseInt(end[1]);

    while (h < endH || (h === endH && endM > 0)) {
      const time = `${String(h).padStart(2, "0")}:00`;
      times.push({ time, label: `${time} hs`, available: true });
      h++;
    }

    setAvailableTimes(times);
  }, [selectedDate, userAvailability]);

  const handleSelectTime = (time) => {
    setSelectedTime(time);
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setBookingLoading(true);

    const startDateTime = new Date(`${selectedDate}T${selectedTime}`);
    const endDateTime = new Date(startDateTime.getTime() + eventType.duration * 60000);

    try {
      await api.post("/bookings", {
        eventTypeId: id,
        attendeeName,
        attendeeEmail,
        startTime: startDateTime.toISOString(),
        endTime: endDateTime.toISOString(),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
      setStep("success");
      toast.success("Cita reservada exitosamente");
    } catch (err) {
      toast.error(err.response?.data?.error || "Error al reservar la cita");
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50">
      <NavbarPlaceholder />

      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-zenit-600 mb-6"
          >
            <ArrowLeft className="w-4 h-4" /> Volver
          </Link>

          {step === "success" ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-green-600 mx-auto mb-6">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">¡Cita confirmada!</h2>
              <p className="text-gray-600 mb-8">Tu reserva ha sido registrada correctamente.</p>
              <Link to="/" className="px-6 py-2 bg-zenit-600 text-white rounded-lg font-medium hover:bg-zenit-700 transition">
                Reservar otra cita
              </Link>
            </div>
          ) : (
            <>
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-zenit-100 flex items-center justify-center text-zenit-600 font-bold">
                    {eventType.duration} min
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{eventType.title}</h2>
                    <p className="text-gray-600">{eventType.description || "Sin descripción"}</p>
                    <div className="mt-3 flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" /> {eventType.duration} minutos
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="w-4 h-4" /> Con {owner?.name || "El anfitrión"}
                      </span>
                      <span className="flex items-center gap-1">
                        <Mail className="w-4 h-4" /> {owner?.email}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-zenit-600" /> Seleccionar fecha
                    </h3>
                    <div className="flex flex-wrap gap-2" id="date-grid">
                      {Array.from({ length: 14 }).map((_, i) => {
                        const d = new Date();
                        d.setDate(d.getDate() + i);
                        const dateStr = d.toISOString().split("T")[0];
                        const dow = d.getDay();
                        const hasAvailability = availabilities.some((a) => a.dayOfWeek === dow);
                        const isSelected = selectedDate === dateStr;

                        return (
                          <button
                            key={dateStr}
                            onClick={() => {
                              setSelectedDate(dateStr);
                              setSelectedTime(null);
                            }}
                            className={`w-16 h-16 rounded-lg flex flex-col items-center justify-center gap-1 border transition ${
                              isSelected
                                ? "bg-zenit-600 text-white border-zenit-600"
                                : hasAvailability
                                ? "bg-white text-gray-900 border-gray-200 hover:border-zenit-300 hover:bg-gray-50"
                                : "bg-gray-100 text-gray-400 border-gray-100 cursor-not-allowed"
                            }`}
                            disabled={!hasAvailability}
                          >
                            <span className="text-xs font-medium">{dayOfWeekName(dow)}</span>
                            <span className="text-sm font-semibold">{d.getDate()}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-1">
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 h-fit">
                    {selectedDate && userAvailability ? (
                      <>
                        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                          <Clock className="w-4 h-4 text-zenit-600" /> Horario disponible
                        </h3>
                        <div className="grid grid-cols-3 gap-2 mb-6">
                          {availableTimes.map((slot) => (
                            <button
                              key={slot.time}
                              onClick={() => handleSelectTime(slot.time)}
                              className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                                selectedTime === slot.time
                                  ? "bg-zenit-600 text-white"
                                  : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100"
                              }`}
                            >
                              {slot.label}
                            </button>
                          ))}
                        </div>

                        <form onSubmit={handleBook} className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Tu nombre
                            </label>
                            <input
                              type="text"
                              required
                              className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-zenit-500 outline-none transition"
                              value={attendeeName}
                              onChange={(e) => setAttendeeName(e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Tu correo
                            </label>
                            <input
                              type="email"
                              required
                              className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-zenit-500 outline-none transition"
                              value={attendeeEmail}
                              onChange={(e) => setAttendeeEmail(e.target.value)}
                            />
                          </div>
                          <button
                            type="submit"
                            disabled={!selectedTime || !attendeeName || !attendeeEmail || bookingLoading}
                            className="w-full py-3 bg-zenit-600 text-white rounded-lg font-medium hover:bg-zenit-700 disabled:opacity-70 transition flex items-center justify-center gap-2"
                          >
                            {bookingLoading ? (
                              <>
                                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                Reservando...
                              </>
                            ) : (
                              <>
                                Confirmar cita <ArrowRight className="w-4 h-4" />
                              </>
                            )}
                          </button>
                        </form>
                      </>
                    ) : (
                      <div className="text-center py-10 text-gray-500">
                        <p>Selecciona una fecha para ver los horarios disponibles</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

function NavbarPlaceholder() {
  return null;
}
