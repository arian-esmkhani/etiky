import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "./ui/toast";
import { AuthProvider } from "./ui/auth-provider";
import '@fontsource/vazirmatn'
import { AppNav } from "./components/nav";
import { NotificationProvider } from "./ui/notification-provider";
import { getSiteContent } from "./service/site-server";

export const metadata: Metadata = {
  title: "فروشگاه اینترنتی اکسسوری",
  description: "Transform your body with elite training",
  icons: {
    icon: '/etiky.svg',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { banner } = await getSiteContent();
  return (
    <html lang="fa">
      <head>
      </head>
      <body>
        <ToastProvider>
          <AuthProvider>
            <NotificationProvider>
              <AppNav banner={banner}/>
              <main>
                {children}
              </main>
              <footer>
              </footer>
            </NotificationProvider>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}