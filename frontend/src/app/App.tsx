import { HomePage } from "@/pages/home/HomePages";
import { WatchlistPage } from "@/pages/watchlist/WatchlistPage";
import { Empty } from "@/shared/ui/State";
import { Layout } from "@/widgets/layout/Layout";
import { Route, Routes } from "react-router-dom";

export function App() {
    return (
        <Routes>
            <Route element={<Layout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/watchlist" element={<WatchlistPage />} />
                <Route
                    path="*"
                    element={<Empty title="Страница не найдена" hint="Вернитесь на главную страницу через меню." />}
                />
            </Route>
        </Routes>
    );
}
