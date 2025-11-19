import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Home from '../pages/Home';
import Login from '../pages/Auth/Login';
import Signup from '../pages/Auth/Signup';
import Dashboard from '../pages/Dashboard/Dashboard';
import AccountList from '../pages/Accounts/AccountList';
import ReplyList from '../pages/Replies/ReplyList';
import ReplyDetail from '../pages/Replies/ReplyDetail';
import Pricing from '../pages/Pricing/Pricing';
import Subscription from '../pages/Subscription/Subscription';
import Settings from '../pages/Settings/Settings';
import PrivacyPolicy from '../pages/PrivacyPolicy';
import TermsOfService from '../pages/TermsOfService';

// Protected route wrapper
const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return <div>Loading...</div>;
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <Outlet />;
};

// Public route wrapper (redirect if authenticated)
const PublicRoute = () => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return <div>Loading...</div>;
  }
  
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <Outlet />;
};

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Home />,
  },
  {
    element: <PublicRoute />,
    children: [
      {
        path: '/login',
        element: <Login />,
      },
      {
        path: '/signup',
        element: <Signup />,
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/dashboard',
        element: <Dashboard />,
      },
      {
        path: '/accounts',
        element: <AccountList />,
      },
      {
        path: '/accounts/:accountId/replies',
        element: <ReplyList />,
      },
      {
        path: '/accounts/:accountId/replies/:replyId',
        element: <ReplyDetail />,
      },
      {
        path: '/accounts/:accountId/replies/new',
        element: <ReplyDetail />,
      },
      {
        path: '/subscription',
        element: <Subscription />,
      },
      {
        path: '/settings',
        element: <Settings />,
      },
    ],
  },
  {
    path: '/pricing',
    element: <Pricing />,
  },
  {
    path: '/privacy',
    element: <PrivacyPolicy />,
  },
  {
    path: '/terms',
    element: <TermsOfService />,
  },
]);

