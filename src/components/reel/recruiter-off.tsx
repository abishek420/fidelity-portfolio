"use client";
import { setPref } from "@/lib/prefs";

export function RecruiterOff() {
  return <button type="button" className="btn" onClick={() => setPref("recruiter", "off")}>Back to the full experience</button>;
}
