import { createRoot } from 'react-dom/client';

import GameGraphTimes from './graph-times';

const el = document.getElementById("stats-entry")!;

createRoot(el).render(<GameGraphTimes gameName={el.getAttribute("data-game-name")!} />)