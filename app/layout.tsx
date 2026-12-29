import "@fontsource-variable/inter/index.css";
import "./globals.css";
import { cookies } from "next/headers";
import Providers from "@/redux/provider";
export const metadata = {
  title: "CRM Control Center",
  robots: { index: false, follow: false },
};
export default async function Root({
  children,
}: {
  children: React.ReactNode;
}) {
  const jar = await cookies(),
    dark = jar.get("control_dark")?.value === "true";
  return (
    <html lang="en" className={dark ? "dark" : ""}>
      <body className="bg-canvas font-sans text-sm text-ink antialiased transition-colors duration-200">
        <Providers
          dark={dark}
          compact={jar.get("control_compact")?.value === "true"}
        >
          {children}
        </Providers>
      </body>
    </html>
  );
}
