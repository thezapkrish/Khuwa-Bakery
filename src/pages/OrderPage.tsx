import { Navigate, useLocation } from 'react-router-dom';

export function OrderPage() {
  const location = useLocation();
  return <Navigate to={`/contact${location.search || ''}`} replace />;
}
