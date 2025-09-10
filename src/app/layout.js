import "./globals.css";
import ReduxProvider from "@/components/ReduxProvider";
import ThemeProviderWrapper from "@/components/ThemeProviderWrapper";
import Header from "@/components/Header";

export const metadata = {
  title: "Crypto Checker",
  description: "Track cryptocurrency prices in multiple currencies",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ReduxProvider>
          <ThemeProviderWrapper>
            <Header />
            <main className="p-6">{children}</main>
          </ThemeProviderWrapper>
        </ReduxProvider>
      </body>
    </html>
  );
}
