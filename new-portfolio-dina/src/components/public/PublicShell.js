import Footer from "@/components/public/Footer";
import Navbar from "@/components/public/Navbar";
import { getSettings } from "@/lib/public-data";

// Shared chrome for every public page, including the global 404.
export default async function PublicShell({ children }) {
  const settings = await getSettings();

  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <main className="flex flex-1 flex-col">{children}</main>
      <Footer settings={settings} />
    </div>
  );
}
