export default function Sections({ news, results, tablesTitle, tables, src }) {
  return (
    <main className="pad"><div className="wrap">
      <section id="s-news" className="block">
        <h2 className="sh"><span className="num">01</span>Новости</h2>
        {news}
      </section>
      <section id="s-results" className="block">
        <h2 className="sh"><span className="num">02</span>Результаты матчей</h2>
        {results}
      </section>
      <section id="s-tables" className="block">
        <h2 className="sh"><span className="num">03</span>{tablesTitle}</h2>
        {tables}
      </section>
      <p className="note">
        {src.startsWith('football')
          ? 'Данные: football-data.org. Таблицы и новости посчитаны по сыгранным матчам.'
          : 'Демо-данные: счета сгенерированы для примера, а таблицы и новости посчитаны по ним. Для реальных данных добавьте FOOTBALL_DATA_KEY в файл .env.local.'}
      </p>
    </div></main>
  );
}
