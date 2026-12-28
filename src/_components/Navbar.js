"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import clsx from "clsx";
import { links } from "@/content/cv/profile.json";

export default function NavBar() {
  const [fullScreenNav, setFullScreenNav] = useState(false);
  const pathname = usePathname();
  const menuButton = useRef(null);
  const restoreFocus = useRef(false);

  useEffect(() => {
    // Also shows behind iOS Safari's toolbar and when overscrolling
    document.body.style.backgroundColor = "var(--color-paper)";
  }, []);

  // The remount below drops focus, so hand it back if the button had it (keyboard use)
  useEffect(() => {
    if (restoreFocus.current) menuButton.current?.focus({ preventScroll: true });
  }, [fullScreenNav]);

  const toggleMenu = () => {
    restoreFocus.current = document.activeElement === menuButton.current;
    setFullScreenNav(!fullScreenNav);
  };

  // `key` remounts the navbar on toggle: iOS Safari keeps tinting its toolbar with
  // the open menu's color for as long as the same fixed element exists.
  return (
    <div
      key={fullScreenNav ? "open" : "closed"}
      className={clsx("navbar-container", fullScreenNav && "active")}
    >
      <div className={clsx("navbar", fullScreenNav && "active")}>
        <Link href="/" className="name-label">
          esteban romero
        </Link>
        <div className={clsx("navigation", fullScreenNav && "active")}>
          <Link
            href="/projects"
            className={clsx(
              "navbar-link",
              pathname.startsWith("/projects") && "active",
            )}
          >
            My work
          </Link>
          <Link
            href="/me"
            className={clsx(
              "navbar-link",
              pathname.startsWith("/me") && "active",
            )}
          >
            Me
          </Link>
          <Link
            href="/cv"
            className={clsx(
              "navbar-link",
              pathname.startsWith("/cv") && "active",
            )}
          >
            CV
          </Link>
          <a
            href={links.itch}
            target="_blank"
            rel="noopener noreferrer"
            className={clsx(
              "navbar-link",
              pathname.startsWith("https://immortaicarus.itch.io") && "active",
            )}
          >
            Itch
          </a>
        </div>
        <button
          className="icon material-symbols-outlined"
          ref={menuButton}
          onClick={toggleMenu}
        >
          {fullScreenNav ? "expand_less" : "more_vert"}
        </button>
      </div>
    </div>
  );
}
