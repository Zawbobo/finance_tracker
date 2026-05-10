import Navbar from "@/components/Navbar";
import "./globals.css";

export const metadata = {
  title: "Finance Tracker",
  description: "Track income, expenses, budgets, and categories.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
