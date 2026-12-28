import { createRoot } from 'react-dom/client';

import StatsComponent from '../components/stats';
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";

const queryClient = new QueryClient()

createRoot(document.getElementById("stats-entry")!).render(
    <QueryClientProvider client={queryClient}>
        <StatsComponent />
    </QueryClientProvider>);