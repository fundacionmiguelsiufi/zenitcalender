import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Calendar, LogOut, User, Plus } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur supports-[backdrop-blur]:bg-white/80">
      <div className="flex flex-1 items-center justify-between px-4 py-3 md:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-zenit-600 flex items-center justify-center text-white font-bold">
            Z
          </div>
          <span className="font-bold text-xl tracking-tight text-zenit-600">ZENITCALENDER</span>
        </Link>

        <div className="flex items-center gap-4 md:gap-6">
          {!user ? (
            <>
              <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-zenit-600">
                Iniciar sesión
              </Link>
              <Link to="/register" className="px-4 py-2 bg-zenit-600 text-white rounded-md text-sm font-medium hover:bg-zenit-700 transition">
                Regístrate gratis
              </Link>
            </>
          ) : (
            <>
              <Link to="/dashboard" className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-zenit-600">
                <User className="w-4 h-4" /> Panel
              </Link>
              <Link to="/event-types/new" className="px-4 py-2 bg-zenit-600 text-white rounded-md text-sm font-medium hover:bg-zenit-700 transition flex items-center gap-2">
                <Plus className="w-4 h-4" /> Nuevo tipo de evento
              </Link>
              <button
                onClick={logout}
                className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-zenit-600"
              >
                <LogOut className="w-4 h-4" /> Cerrar sesión
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
