import { Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import About from './pages/About.jsx';
import Home from './pages/Home.jsx';
import WorkDetail from './pages/WorkDetail.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="work/:slug" element={<WorkDetail />} />
      </Route>
    </Routes>
  );
}
