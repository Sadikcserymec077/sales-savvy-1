import Navbar from './Navbar';
import Footer from './Footer';
import AIChatbot from './AIChatbot';
import { Outlet } from 'react-router-dom';

export default function StoreLayout() {
  return (
    <>
      <Navbar />
      <main className="main-content">
        <Outlet />
      </main>
      <Footer />
      <AIChatbot />
    </>
  );
}
