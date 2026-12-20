import { Link } from "react-router-dom";
import { Clock, Calendar, Users, MessageCircle } from "lucide-react";

export default function EventTypeCard({ eventType }) {
  return (
    <Link
      to={`/event/${eventType.id}`}
      className="group relative flex flex-col rounded-xl border border-gray-200 bg-white p-6 shadow-sm hover:border-zenit-500 hover:shadow-md transition-colors"
    >
      <div className="w-8 h-8 rounded-lg bg-zenit-100 flex items-center justify-center text-zenit-600 group-hover:bg-zenit-600 group-hover:text-white transition-colors">
        <Clock className="w-4 h-4" />
      </div>
      <div className="mt-4 flex justify-between items-start">
        <div>
          <h3 className="font-semibold text-gray-900 group-hover:text-zenit-600 transition-colors">
            {eventType.title}
          </h3>
          <p className="mt-1 text-sm text-gray-500">{eventType.description || "Sin descripción"}</p>
        </div>
        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-zenit-100 text-zenit-600">
          {eventType.duration} min
        </span>
      </div>
      <div className="mt-4 flex items-center gap-3 text-xs text-gray-400">
        <span className="flex items-center gap-1">
          <Calendar className="w-3 h-3" /> {eventType.user?.name || "Usuario"}
        </span>
      </div>
    </Link>
  );
}
