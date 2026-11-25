import { Link, NavLink, Outlet, useLocation } from "react-router";

export default function Authentication() {
  const { pathname } = useLocation();
  const isRegister = pathname.endsWith("/register");

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 font-inter text-[#222722] bg-[#FAFBF9]">
      <div className="w-full max-w-md border border-[#DEDFD7] rounded-2xl p-6 sm:p-8 bg-white">
        <div className="text-center">
          <Link to="/" className="font-itim text-[28px] text-[#222722]">
            huddle.
          </Link>
          <h1 className="mt-4 font-bold text-[26px] leading-tight">
            {isRegister ? "Register" : "Login"}
          </h1>
          <p className="mt-1 text-[14px] text-[#555E56]">
            {isRegister
              ? "Create an account"
              : "Welcome Back"}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 p-1 bg-[#F3F4F0] rounded-xl border border-[#DEDFD7]/60">
          <NavLink
            to="/authentication/login"
            className={({ isActive }) =>
              `py-2 text-center text-[14px] font-semibold rounded-lg transition-all ${
                isActive
                  ? "bg-white text-[#222722] shadow-xs"
                  : "text-[#555E56] hover:text-[#222722]"
              }`
            }
          >
            Sign In
          </NavLink>
          <NavLink
            to="/authentication/register"
            className={({ isActive }) =>
              `py-2 text-center text-[14px] font-semibold rounded-lg transition-all ${
                isActive
                  ? "bg-white text-[#222722] shadow-xs"
                  : "text-[#555E56] hover:text-[#222722]"
              }`
            }
          >
            Sign Up
          </NavLink>
        </div>

        <div className="mt-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
