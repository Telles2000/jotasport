import "./globals.css";

export const metadata = {
  title: "JOTASPORT — Camisas de Time",
  description: "Camisas de time com a pegada JOTASPORT. Streetwear / sportlife.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
