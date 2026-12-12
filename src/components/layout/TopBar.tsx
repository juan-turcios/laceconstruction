import { FaEnvelope, FaFacebookF, FaInstagram, FaMapMarkerAlt } from "react-icons/fa";
import type { SiteContent } from "@/lib/content";
import SearchButton from "./SearchButton";

export default function TopBar({ topbar, searchPlaceholder }: { topbar: SiteContent["topbar"]; searchPlaceholder: string }) {
  return (
    <div className="relative z-30 hidden h-9 bg-white/[0.99] px-3 shadow-header md:block">
      <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between font-vietnam text-[13px] text-[#424242]">
        <ul className="flex items-center">
          {topbar.emails.map((email) => (
            <li key={email} className="flex items-center border-r border-[#d5d8dc] px-5 first:pl-0">
              <a href={`mailto:${email}`} className="flex items-center gap-2 hover:text-primary">
                <FaEnvelope className="text-[15px] text-[#424242]" aria-hidden />
                {email}
              </a>
            </li>
          ))}
          <li className="flex items-center gap-2 px-5">
            <FaMapMarkerAlt className="text-[15px] text-[#424242]" aria-hidden />
            {topbar.address}
          </li>
        </ul>
        <div className="flex items-center gap-[18px]">
          <SearchButton placeholder={searchPlaceholder} />
          {topbar.facebook && (
            <a href={topbar.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="text-[#69727d] hover:text-primary">
              <FaFacebookF className="text-[16px]" />
            </a>
          )}
          <a
            href={topbar.instagram || "#"}
            target={topbar.instagram ? "_blank" : undefined}
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="text-[#69727d] hover:text-primary"
          >
            <FaInstagram className="text-[17px]" />
          </a>
        </div>
      </div>
    </div>
  );
}
