import { Link } from "react-router";
export interface HeaderProps {
  showFeatures: boolean;
  to: string;
  showButton: boolean;
}
export default function Header({ showFeatures, to, showButton }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
        <a
          href={to}
          className="font-itim text-[#222722] text-[25px] sm:text-[27px]"
        >
          huddle.
        </a>
        {showFeatures && (
          <nav className="hidden sm:flex items-center gap-6 font-inter text-[14px] text-[#555E56] font-semibold">
            <a
              href="#how-it-works"
              className="hover:text-[#222722] transition-colors"
            >
              How it works
            </a>
            <a
              href="#features"
              className="hover:text-[#222722] transition-colors"
            >
              Features
            </a>
          </nav>
        )}
        {showButton && (
          <Link
            to="/authentication/login"
            className="inline-flex items-center justify-center border-[#D5DACF] border rounded-md px-3 sm:px-4 font-semibold text-[13px] sm:text-[14px] text-[#222722] h-9.5 sm:h-10.25 hover:bg-gray-50 transition-colors"
          >
            Join a meeting
          </Link>
        )}
      </div>
      <hr className="mx-auto max-w-7xl border-[#DEDFD7]" />
    </header>
  );
}
