import { Route, Routes } from "react-router-dom";
import { AssetPage } from "@/pages/asset/AssetPage";
import { HomePage } from "@/pages/home/HomePage";
import { WatchlistPage } from "@/pages/watchlist/WatchlistPage";
import { Empty } from "@/shared/ui/State";
import { Layout } from "@/widgets/layout/Layout";
import { LeadersPage } from "@/pages/leaders/LeadersPage";
import { ComparePage } from "@/pages/compare/ComparePage";

export function App() {
    return (
        <Routes>
            <Route element={<Layout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/leaders" element={<LeadersPage />} />
                <Route path="/asset/:ticker" element={<AssetPage />} />
                <Route path="/watchlist" element={<WatchlistPage />} />
                <Route path="/compare" element={<ComparePage />} />
                <Route
                    path="*"
                    element={<Empty title="Страница не найдена" hint="Вернитесь на главную страницу через меню." />}
                />
            </Route>
        </Routes>
    );
}
