"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Icons } from "@/components/ui/icons";

type CountrySelectProps = {
  id: string;
  value: string;
  onChange: (country: string) => void;
  countries: readonly string[];
  placeholder?: string;
  disabled?: boolean;
};

export function CountrySelect({
  id,
  value,
  onChange,
  countries,
  placeholder = "Select Country",
  disabled = false,
}: CountrySelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const frame = requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });

    const handleClickOutside = (event: MouseEvent) => {
      if (!rootRef.current) return;
      if (!rootRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setQuery("");
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        setQuery("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  const filteredCountries = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return countries;
    return countries.filter((country) => country.toLowerCase().includes(trimmed));
  }, [countries, query]);

  return (
    <div ref={rootRef} className="relative">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => {
          setIsOpen((prev) => {
            const next = !prev;
            if (!next) setQuery("");
            return next;
          });
        }}
        disabled={disabled}
        className="w-full h-12 px-4 rounded-sm border border-white/5 bg-qt-matte focus:bg-black focus:ring-1 focus:ring-qt-gold focus:border-qt-gold transition-all outline-none text-left text-white disabled:opacity-50"
      >
        <span className={value ? "text-white" : "text-neutral-500"}>{value || placeholder}</span>
        <Icons.chevronDown
          className={`absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen ? (
        <div className="absolute z-50 mt-2 w-full bg-qt-dark border border-white/10 rounded-sm shadow-2xl overflow-hidden">
          <div className="p-3 border-b border-white/10">
            <input
              ref={searchInputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search country..."
              className="w-full h-10 px-3 rounded-sm border border-white/10 bg-black/30 outline-none focus:border-qt-gold text-white text-sm"
            />
          </div>

          <div role="listbox" className="max-h-64 overflow-y-auto py-1">
            {filteredCountries.length === 0 ? (
              <div className="px-4 py-3 text-sm text-neutral-500">No countries found.</div>
            ) : (
              filteredCountries.map((country) => (
                <button
                  key={country}
                  type="button"
                  role="option"
                  aria-selected={country === value}
                  onClick={() => {
                    onChange(country);
                    setIsOpen(false);
                    setQuery("");
                  }}
                  className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                    country === value
                      ? "bg-qt-gold/20 text-qt-gold"
                      : "text-neutral-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {country}
                </button>
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
