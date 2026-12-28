import { createRoot } from 'react-dom/client';

import Component from '../components/live-feed'

const element = document.getElementById('live-feed-entry')!;

createRoot(element).render(<Component userId={element.getAttribute('data-user-id')!} />)