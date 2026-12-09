import { Oswald, Inter } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import StadiumBg from '@/components/StadiumBg';
import './globals.css';

const oswald = Oswald({ subsets: ['latin', 'cyrillic'], weight: ['500', '700'], variable: '--fo' });
const inter = Inter({ subsets: ['latin', 'cyrillic'], weight: ['400', '600', '800'], variable: '--fi' });

export const metadata = {
  title: 'Гол-Таблица: футбол топ-5 лиг',
  description: 'Новости, результаты матчей и турнирные таблицы топ-5 лиг Европы и Лиги чемпионов.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru" className={`${oswald.variable} ${inter.variable}`}>
      <body>
        <StadiumBg />
        <div className="vignette" aria-hidden="true" />
        {children}
        <footer className="pad"><div className="wrap">Гол-Таблица · новости, результаты и таблицы топ-5 лиг и Лиги чемпионов</div></footer>
        <Analytics />
      </body>
    </html>
  );
}
