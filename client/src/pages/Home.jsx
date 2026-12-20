import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";
import { EventTypeCard, Loading, Error } from "../components";
import { Search, Calendar } from "lucide-react";
import toast from "react-hot-toast";

export default function Home() {
  const [eventTypes, setEventTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get("/event-types")
      .then((res) => setEventTypes(res.data.eventTypes || []))
      .catch(() => toast.error("No se pudieron cargar los tipos de evento"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = eventTypes.filter((et) =>
    et.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Elige un tipo de cita</h1>
              <p className="mt-2 text-gray-600">
                Selecciona el servicio que necesitas y elige un horario disponible
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                className="w-full pl-9 pr-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-zenit-500 focus:border-zenit-500 outline-none transition"
                placeholder="Buscar tipo de cita..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <Loading />
          ) : filtered.length === 0 ? (
            <Error message="No se encontraron tipos de cita" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((et) => (
                <EventTypeCard key={et.id} eventType={et} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
