import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './Layout';
import Home from './pages/Home';
import ConcertDetail from './pages/ConcertDetail';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import MyTickets from './pages/MyTickets';
import Checkout from './pages/Checkout';
import AdminDashboard from './pages/AdminDashboard';
import { store } from './store';

const PrivateRoute = ({ children, requireAdmin }) => {
  const user = store.getCurrentUser();
  if (!user) return <Navigate to="/login" />;
  if (requireAdmin && user.role !== 'admin') return <Navigate to="/" />;
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="concert/:id" element={<ConcertDetail />} />
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<SignUp />} />
          <Route path="my-tickets" element={
            <PrivateRoute>
              <MyTickets />
            </PrivateRoute>
          } />
          <Route path="checkout/:ticketId" element={
            <PrivateRoute>
              <Checkout />
            </PrivateRoute>
          } />
          <Route path="admin/*" element={
            <PrivateRoute requireAdmin={true}>
              <AdminDashboard />
            </PrivateRoute>
          } />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
