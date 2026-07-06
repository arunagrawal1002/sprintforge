import './globals.css';
import { Analytics } from '@vercel/analytics/next';

export const metadata = {
  title: 'SprintForge',
  description: 'Plain-language feature idea in. A structured, sprint-ready plan out.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
