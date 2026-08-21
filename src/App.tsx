import { Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import Navbar from './components/navbar/Navbar';
import Footer from './components/footer/Footer';
import Loading from './components/loading/Loading';
import ClickSpark from './components/ClickSpark';
import { ErrorBoundary } from './components/ErrorBoundary';
import { lazyWithDelay } from './utils/lazyWithDelay';

const Home = lazyWithDelay(() => import('./pages/home/Home'));
const ProjectsLayout = lazyWithDelay(() => import('./pages/ProjectsLayout'));
const BlogLayout = lazyWithDelay(() => import('./pages/blogs/BlogLayout'));
const HowIPlanBeforeIBuild = lazyWithDelay(() => import('./pages/blogs/HowIPlanBeforeIBuild'));
const UsesLayout = lazyWithDelay(() => import('./pages/uses/UsesLayout'));
const ResumeLayout = lazyWithDelay(() => import('./pages/resume/ResumeLayout'));
const PageNotFound = lazyWithDelay(() => import('./pages/notFound/PageNotFound'));

/** Resets scroll on route change. Needs router context, so it lives inside
 *  <BrowserRouter> rather than in App itself. */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Navbar />
      <ClickSpark sparkColor="#ffffff" sparkSize={10} sparkRadius={15} sparkCount={8}>
        <Suspense fallback={<Loading />}>
          <ErrorBoundary>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/home" element={<Home />} />
              <Route path="/projects" element={<ProjectsLayout />} />
              <Route path="/blogs" element={<BlogLayout />} />
              <Route path="/blogs/how-i-plan-before-i-build" element={<HowIPlanBeforeIBuild />} />
              <Route path="/uses" element={<UsesLayout />} />
              <Route path="/resume" element={<ResumeLayout />} />
              <Route path="*" element={<PageNotFound />} />
            </Routes>
          </ErrorBoundary>
        </Suspense>
        <Footer />
        <Analytics />
      </ClickSpark>
    </BrowserRouter>
  );
}

export default App;
