export default function Sections({ news, results, tablesTitle, tables, scorers, src }) {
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
      {scorers && (
        <section id="s-scorers" className="block">
          <h2 className="sh"><span className="num">04</span>Бомбардиры</h2>
          {scorers}
        </section>
      )}
      <p className="note">
        {src === 'Supabase'
          ? 'Данные: база Supabase. Таблицы и новости посчитаны по сыгранным матчам.'
          : src.startsWith('API-Football')
            ? `Данные: ${src}. Это последний сезон, который API-Football отдаёт на бесплатном тарифе. Таблицы и новости посчитаны по сыгранным матчам. Время — по Бишкеку.`
          : src.startsWith('football')
            ? 'Данные: football-data.org. Таблицы и новости посчитаны по сыгранным матчам. Время матчей — по Бишкеку.'
            : 'Демо-данные: счета сгенерированы для примера, а таблицы и новости посчитаны по ним.'}
      </p>
    </div></main>
  );
}
