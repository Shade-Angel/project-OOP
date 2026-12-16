import { useWatchlist } from "@/features/watchlist/hooks";
import { NavLink, Outlet } from "react-router-dom";

export function Layout() {
    const { data } = useWatchlist();

    return (
        <div className="shell">
            <header className="topbar">
                <NavLink to="/" className="brand" aria-label="На главную">
                    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden>
                        <path
                            d="M1 15h5l3-8 4 12 3-7 2 3h7"
                            fill="none"
                            stroke="#ffb454"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                    Приложения для анализа активов
                </NavLink>
                <nav className="nav" aria-label="Навигация">
                    <NavLink to="/" end>
                        Главная
                    </NavLink>
                    <NavLink to="/leaders">Лидеры</NavLink>
                    <NavLink to="/compare">Сравнение</NavLink>
                    <NavLink to="/watchlist">
                        Наблюдение
                        {data && data.length > 0 && <span className="count">{data.length}</span>}
                    </NavLink>
                </nav>
                <span className="chip">MOEX 25 бумаг, торгующихся по режиме TQBR</span>
            </header>
            <Outlet />
            <footer className="footer">
                <span>Данные взяты с московской биржы</span>
                <span>Учебный проект. Не инвестиционная рекомндация!!!</span>
            </footer>
        </div>
    );
}
