"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Search, Check, X } from "lucide-react";

export interface SearchableSelectProps {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  tone?: "dark" | "light";
  className?: string;
}

export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  label,
  options,
  value,
  onChange,
  placeholder = "Select option...",
  disabled = false,
  tone = "light",
  className = "",
}) => {
  const isLight = tone === "light";
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const filteredOptions = options.filter((opt) =>
    opt.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(() => searchInputRef.current?.focus(), 50);

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setSearch("");
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        setSearch("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (opt: string) => {
    onChange(opt);
    setIsOpen(false);
    setSearch("");
  };

  const handleToggle = () => {
    setIsOpen((prev) => {
      if (prev) setSearch("");
      return !prev;
    });
  };

  return (
    <div ref={containerRef} className={`relative space-y-1.5 ${className}`}>
      <label
        className={`block text-[11px] font-mono uppercase tracking-[0.14em] ${
          isLight ? "text-[#355243]" : "text-[#A7BDB0]"
        }`}
      >
        {label}
      </label>

      {/* Select Trigger */}
      <button
        type="button"
        disabled={disabled}
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-colors cursor-pointer focus-ring disabled:opacity-50 disabled:cursor-not-allowed ${
          isLight
            ? "bg-[#F4F0E6] border-[#0C1F17]/15 hover:border-[#2D5E0D]/55"
            : "bg-[#07120D] border-[#F4F1E8]/14 hover:border-[#B6F25B]/45"
        }`}
      >
        <span
          className={`text-sm font-sans truncate ${
            value
              ? isLight
                ? "text-[#0C1F17]"
                : "text-[#F4F1E8]"
              : isLight
              ? "text-[#6B8074]"
              : "text-[#8EA496]"
          }`}
        >
          {value || placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 transition-transform duration-200 shrink-0 ml-2 ${
            isOpen
              ? isLight
                ? "rotate-180 text-[#2D5E0D]"
                : "rotate-180 text-[#B6F25B]"
              : isLight
              ? "text-[#526B5D]"
              : "text-[#8EA496]"
          }`}
        />
      </button>

      {/* Dropdown Popover */}
      {isOpen && (
        <div
          role="listbox"
          className={`absolute top-full left-0 right-0 z-50 mt-1.5 rounded-xl border overflow-hidden p-2 space-y-2 select-none ${
            isLight
              ? "bg-[#FAF7F0] border-[#0C1F17]/18 shadow-[0_24px_60px_rgba(12,31,23,0.22)]"
              : "bg-[#0B1B14] border-[#B6F25B]/25 shadow-[0_24px_60px_rgba(2,8,5,0.85)]"
          }`}
        >
          {/* Search input */}
          <div className="relative">
            <Search
              className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${
                isLight ? "text-[#526B5D]" : "text-[#8EA496]"
              }`}
            />
            <input
              ref={searchInputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className={`w-full pl-8 pr-7 py-2 rounded-lg border text-xs focus:outline-none font-mono ${
                isLight
                  ? "bg-[#F4F0E6] border-[#0C1F17]/14 text-[#0C1F17] placeholder-[#6B8074] focus:border-[#2D5E0D]"
                  : "bg-[#07120D] border-[#F4F1E8]/12 text-[#F4F1E8] placeholder-[#7C9284] focus:border-[#B6F25B]"
              }`}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className={`absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer ${
                  isLight ? "text-[#526B5D] hover:text-[#0C1F17]" : "text-[#8EA496] hover:text-[#F4F1E8]"
                }`}
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Options list */}
          <div className="max-h-56 overflow-y-auto space-y-0.5 pr-1">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => {
                const isSelected = opt === value;
                return (
                  <button
                    key={opt}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(opt)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-sans text-left transition-colors cursor-pointer ${
                      isSelected
                        ? isLight
                          ? "bg-[#B6F25B]/40 text-[#0C1F17] font-semibold"
                          : "bg-[#B6F25B]/15 text-[#B6F25B] font-semibold"
                        : isLight
                        ? "text-[#355243] hover:bg-[#EAE4D6] hover:text-[#0C1F17]"
                        : "text-[#B1C2B6] hover:bg-[#F4F1E8]/[0.05] hover:text-[#F4F1E8]"
                    }`}
                  >
                    <span className="truncate">{opt}</span>
                    {isSelected && (
                      <Check
                        className={`w-3.5 h-3.5 flex-shrink-0 ${
                          isLight ? "text-[#2D5E0D]" : "text-[#B6F25B]"
                        }`}
                      />
                    )}
                  </button>
                );
              })
            ) : (
              <div
                className={`py-4 text-center text-xs font-mono ${
                  isLight ? "text-[#526B5D]" : "text-[#8EA496]"
                }`}
              >
                No matching options
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
