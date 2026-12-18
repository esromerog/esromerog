"use client";

import { flushSync } from "react-dom";

// The page prints as it is on screen. Tailored variants have a single "Print / Save as PDF";
// the master CV passes `showAll` (resets the filters for the print) and gets "Print filtered" + "Print all".
export default function PrintButton({ showAll }) {
  if (!showAll) {
    return (
      <button className="button-primary no-print" onClick={() => window.print()}>
        Print / Save as PDF
      </button>
    );
  }

  const printAll = () => {
    let restore;
    flushSync(() => { restore = showAll(); }); // render the unfiltered CV before the print dialog captures it
    window.addEventListener("afterprint", restore, { once: true });
    window.print();
  };

  return (
    <>
      <button className="button-primary no-print" onClick={() => window.print()}>
        Print filtered
      </button>
      <button className="button-primary cv-print-all no-print" onClick={printAll}>
        Print all
      </button>
    </>
  );
}
