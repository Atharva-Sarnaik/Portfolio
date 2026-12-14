import { Github, Mail } from "lucide-react";

export const trailheadUrl = "https://www.salesforce.com/trailblazer/atharva-sarnaik";

export default function Footer() {
  return (
    <footer className="signoff">
      <div>
        &copy; {new Date().getFullYear()} Atharva Sarnaik &middot;{" "}
        <a href="#hero" aria-label="Portfolio home, back to top">portfolio-atharvas.vercel.app</a>
      </div>
      <nav aria-label="Footer">
        <a href="https://www.linkedin.com/in/atharva-sarnaik-b9a2b627b/">LinkedIn</a>
        <a href={trailheadUrl}>Trailhead</a>
        <a href="https://github.com/Atharva-Sarnaik" aria-label="GitHub">
          <Github size={20} aria-hidden="true" />
        </a>
        <a href="mailto:sarnaikatharva13@gmail.com" aria-label="Email Atharva">
          <Mail size={18} aria-hidden="true" />
        </a>
      </nav>
    </footer>
  );
}
