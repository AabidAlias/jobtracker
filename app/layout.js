import "./globals.css";
import ThemeToggle from "./theme-toggle";
export const metadata = { title: "Job Memory" };
export default function Layout({ children }) {
  return <html lang="en"><body><ThemeToggle />{children}<footer className="site-footer">
    <span>All credit goes to <a href="https://www.linkedin.com/in/aabid431/" target="_blank" rel="noreferrer">Aabid Ali</a></span>
  </footer></body></html>;
}
