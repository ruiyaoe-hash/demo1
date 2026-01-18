import Index from "./pages/Index";
import UserSelect from "./pages/UserSelect";
import Planet from "./pages/Planet";
import Game from "./pages/Game";
import Result from "./pages/Result";
import Achievements from "./pages/Achievements";
import Mistakes from "./pages/Mistakes";
import Leaderboard from "./pages/Leaderboard";
import NotFound from "./pages/NotFound";

export const routers = [
    {
      path: "/select-user",
      name: 'userSelect',
      element: <UserSelect />,
    },
    {
      path: "/",
      name: 'home',
      element: <Index />,
    },
    {
      path: "/planet/:planetId",
      name: 'planet',
      element: <Planet />,
    },
    {
      path: "/game/:planetId/:levelId",
      name: 'game',
      element: <Game />,
    },
    {
      path: "/result",
      name: 'result',
      element: <Result />,
    },
    {
      path: "/achievements",
      name: 'achievements',
      element: <Achievements />,
    },
    {
      path: "/mistakes",
      name: 'mistakes',
      element: <Mistakes />,
    },
    {
      path: "/leaderboard",
      name: 'leaderboard',
      element: <Leaderboard />,
    },
    /* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */
    {
      path: "*",
      name: '404',
      element: <NotFound />,
    },
];

declare global {
  interface Window {
    __routers__: typeof routers;
  }
}

window.__routers__ = routers;
