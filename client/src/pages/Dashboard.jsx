import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import { Loading, Error } from "../components";
import { Calendar, Clock, User, LogOut, Mail, ChevronRight } from "lucide-react";
import toast from "react-hot-toast";
import { formatDate, formatTime } from "../utils/format";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [eventTypes, setEventTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("bookings");
  const [cancelLoading, setCancelLoading] = useState(new Set());

  useEffect(() => {
    api
      .get("/bookings?owner=true")
      .then((res) => setBookings(res.data.bookings || []))
      .catch(() => toast.error("No se pudieron cargar las reservas"));
    api
      .get("/event-types")
      .then((res) => setEventTypes(res.data.eventTypes || []))
      .catch(() => toast.error("No se pudieron cargar tus tipos de evento"))
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = async (id) => {
    setCancelLoading((prev) => new Set([...prev, id]));
    try {
      await api.patch(`/bookings/${id}`, { status: "cancelled" });
      setBookings(bookings.map((b) => (b.id === id ? { ...b, status: "cancelled" } : b)));
      toast.success("Reserva cancelada");
    } catch (err) {
      toast.error("No se pudo cancelar la reserva");
    } finally {
      setCancelLoading((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-zenit-600 flex items-center justify-center text-white font-bold">
                Z
              </div>
              <span className="font-bold text-xl tracking-tight text-zenit-600">ZENITCALENDER</span>
            </div>

            <div className="flex items-center gap-6 md:ml-10">
              <Link
                to="/dashboard"
                className={`flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-md transition ${
                  activeTab === "bookings"
                    ? "bg-zenit-50 text-zenit-600"
                    : "text-gray-600 hover:text-zenit-600 hover:bg-gray-50"
                }`}
              >
                <Calendar className="w-4 h-4" /> Mis reservas
              </Link>
              <Link
                to="/dashboard/event-types"
                className={`flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-md transition ${
                  activeTab === "event-types"
                    ? "bg-zenit-50 text-zenit-600"
                    : "text-gray-600 hover:text-zenit-600 hover:bg-gray-50"
                }`}
              >
                <Clock className="w-4 h-4" /> Tipos de evento
              </Link>
              <Link
                to="/dashboard/availability"
                className={`flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-md transition ${
                  activeTab === "availability"
                    ? "bg-zenit-50 text-zenit-600"
                    : "text-gray-600 hover:text-zenit-600 hover:bg-gray-50"
                }`}
              >
                <Clock className="w-4 h-4" /> Disponibilidad
              </Link>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden md:block">
                <p className="text-sm font-medium text-gray-900">{user.name}</p>
                <p className="text-xs text-gray-500">{user.email}</p>
              </div>
              <button onClick={handleLogout} className="text-gray-600 hover:text-red-600">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {activeTab === "bookings" && (
          <>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <h1 className="text-3xl font-bold text-gray-900">Mis reservas</h1>
              <Link
                to="/"
                className="inline-flex items-center gap-2 px-4 py-2 bg-zenit-600 text-white rounded-lg text-sm font-medium hover:bg-zenit-700 transition"
              >
                <Calendar className="w-4 h-4" /> Nueva reserva
              </Link>
            </div>

            {loading ? (
              <Loading />
            ) : bookings.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 mx-auto mb-4">
                  <Calendar className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No tienes reservas aún</h3>
                <p className="text-gray-600 max-w-sm mx-auto">Reserva tu primera cita desde la página principal.</p>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-sm font-semibold text-gray-900">Tipo de cita</th>
                      <th className="px-6 py-4 text-sm font-semibold text-gray-900">Fecha y hora</th>
                      <th className="px-6 py-4 text-sm font-semibold text-gray-900">Invitado</th>
                      <th className="px-6 py-4 text-sm font-semibold text-gray-900">Estado</th>
                      <th className="px-6 py-4 text-sm font-semibold text-gray-900 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {bookings.map((b) => (
                      <tr key={b.id} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">{b.eventType.title}</div>
                          <div className="text-sm text-gray-500">{b.eventType.duration} minutos</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">
                            {formatDate(b.startTime)} a las {formatTime(b.startTime)}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">{b.attendeeName}</div>
                          <div className="text-sm text-gray-500">{b.attendeeEmail}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              b.status === "confirmed"
                                ? "bg-green-100 text-green-800"
                                : b.status === "cancelled"
                                ? "bg-red-100 text-red-800"
                                : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {b.status === "confirmed" ? "Confirmada" : b.status === "cancelled" ? "Cancelada" : "Completada"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {b.status === "confirmed" && (
                            <button
                              onClick={() => handleCancel(b.id)}
                              disabled={cancelLoading.has(b.id)}
                              className="text-sm text-red-600 hover:text-red-800 font-medium flex items-center gap-1"
                            >
                              Cancelar <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                              </svg>
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {activeTab === "event-types" && (
          <>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Mis tipos de evento</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {eventTypes.map((et) => (
                <div key={et.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-bold text-gray-900">{et.title}</h3>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      et.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                    }`}>
                      {et.isActive ? "Activo" : "Inactivo"}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm mb-4">{et.description || "Sin descripción"}</p>
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                    <span>{et.duration} min</span>
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: et.color }} />
                  </div>
                  <Link
                    to={`/event-types/${et.id}/edit`}
                    className="text-sm text-zenit-600 font-medium hover:text-zenit-500 flex items-center gap-1"
                  >
                    Editar <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>
              ))}
              {eventTypes.length === 0 && (
                <div className="col-span-3 bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                  <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 mx-auto mb-4">
                    <Clock className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No tienes tipos de evento</h3>
                  <p className="text-gray-600 max-w-sm mx-auto">Crea tu primer tipo de evento para empezar a recibir reservas.</p>
                </div>
              )}
            </div>
            <Link
              to="/event-types/new"
              className="mt-8 inline-flex items-center gap-2 px-6 py-3 bg-zenit-600 text-white rounded-lg font-medium hover:bg-zenit-700 transition"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
              Crear tipo de evento
            </Link>
          </>
        )}

        {activeTab === "availability" && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Tu disponibilidad</h1>
            <p className="text-gray-600 mb-6">
              Configura los días y horarios en los que estás disponible para recibir citas.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[0, 1, 2, 3, 4, 5, 6].map((dow) => (
                <div key={dow} className="p-4 rounded-lg border border-gray-200 bg-gray-50">
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-medium text-gray-900">{["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"][dow]}</span>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="time"
                      className="flex-1 px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-zenit-500 outline-none"
                      defaultValue="09:00"
                    />
                    <input
                      type="time"
                      className="flex-1 px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-zenit-500 outline-none"
                      defaultValue="17:00"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
