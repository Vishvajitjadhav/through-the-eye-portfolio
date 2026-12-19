import { createBrowserRouter, Navigate } from 'react-router';
import { FilmPage } from './FilmPage';

/** The film is always mounted; a project opens as an overlay route on top of it. */
export const router = createBrowserRouter([
  {
    path: '/',
    element: <FilmPage />,
    children: [{ path: 'projects/:slug', element: null }],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
