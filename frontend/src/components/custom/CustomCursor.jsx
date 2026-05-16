import { useEffect, useState } from "react";

export default function CustomCursor() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (window.innerWidth <= 768 || 'ontouchstart' in window) {
      setIsMobile(true);
      return;
    }

    const cursor = document.getElementById("premium-cursor");
    if (!cursor) return;

    // Use direct DOM manipulation for absolute zero lag (bypassing React state)
    const moveCursor = (e) => {
      cursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    };

    const lastTarget = { current: null };
    const handleMouseOver = (e) => {
      const target = e.target;
      // Skip if same element — avoid redundant closest() traversal
      if (target === lastTarget.current) return;
      lastTarget.current = target;

      const isClickable = target.tagName.toLowerCase() === 'button' ||
                          target.tagName.toLowerCase() === 'a' ||
                          target.closest('button') ||
                          target.closest('a') ||
                          target.classList.contains('selection-card');
      
      if (isClickable) {
        cursor.classList.add("cursor-hover");
      } else {
        cursor.classList.remove("cursor-hover");
      }
    };

    window.addEventListener("mousemove", moveCursor, { passive: true });
    window.addEventListener("mouseover", handleMouseOver, { passive: true });

    return () => {
      window.removeEventListener("mousemove", moveCursor);
      window.removeEventListener("mouseover", handleMouseOver);
    };
  }, []);

  if (isMobile) return null;

  return (
    <div
      id="premium-cursor"
      className="fixed top-0 left-0 pointer-events-none z-[999999]"
      style={{
        width: "24px",
        height: "24px",
        marginLeft: "-2px", // align arrow tip with actual cursor coordinate
        marginTop: "-2px",
        willChange: "transform",
      }}
    >
      <svg
        className="w-full h-full text-cyan-400 drop-shadow-[0_0_6px_rgba(34,211,238,0.5)] transition-all duration-200 ease-out"
        viewBox="0 0 24 24"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
        style={{ transformOrigin: "top left" }}
      >
        <path d="M4 2L11.5 22L14.5 14.5L22 11.5L4 2Z" stroke="rgba(255,255,255,0.2)" strokeWidth="1" strokeLinejoin="round" />
      </svg>
      <style>{`
        .cursor-hover svg {
          transform: scale(0.85) rotate(-5deg);
          color: #a855f7;
          filter: drop-shadow(0 0 8px rgba(168, 85, 247, 0.7));
        }
      `}</style>
    </div>
  );
}
