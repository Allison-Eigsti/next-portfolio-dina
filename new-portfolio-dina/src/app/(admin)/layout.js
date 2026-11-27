import { connection } from "next/server";

// The admin area is always request-rendered: there is no useful static shell
// behind a login gate, so blocking navigation is acceptable here.
export const instant = false;

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }) {
  await connection();

  return children;
}
