import { Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import Navbar from './components/navbar/Navbar';
import Footer from './components/footer/Footer';
import Loading from './components/loading/Loading';
import ClickSpark from './components/ClickSpark';
import { ErrorBoundary } from './components/ErrorBoundary';
import { lazyWithDelay } from './utils/lazyWithDelay';
import { ContentProvider } from './contexts/ContentContext';
import { AuthProvider } from './contexts/AuthContext';
import { RequireAuth } from './components/admin/RequireAuth';

const Home = lazyWithDelay(() => import('./pages/home/Home'));
const ProjectsLayout = lazyWithDelay(() => import('./pages/ProjectsLayout'));
const BlogLayout = lazyWithDelay(() => import('./pages/blogs/BlogLayout'));
const HowIPlanBeforeIBuild = lazyWithDelay(() => import('./pages/blogs/HowIPlanBeforeIBuild'));
const UsesLayout = lazyWithDelay(() => import('./pages/uses/UsesLayout'));
const ResumeLayout = lazyWithDelay(() => import('./pages/resume/ResumeLayout'));
const AdminLogin = lazyWithDelay(() => import('./pages/admin/AdminLogin'));
const AdminLayout = lazyWithDelay(() => import('./pages/admin/AdminLayout'));
const BlogPostPage = lazyWithDelay(() => import('./pages/blogs/BlogPostPage'));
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

/** The public navbar is site chrome, not admin chrome: the admin panel has its
 *  own header and sidebar, and Home/Projects/Blog links are noise once you are
 *  signed in and editing. Matched exactly rather than by `startsWith('/admin')`,
 *  which would also swallow an unrelated future route like `/administration`. */
function isAdminRoute(pathname: string) {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

function SiteNavbar() {
  const { pathname } = useLocation();
  if (isAdminRoute(pathname)) return null;
  return <Navbar />;
}

/** Footer used to live inside Home, so it appeared on the home page only. It
 *  belongs to the app shell alongside the navbar — every public route gets it,
 *  the admin gets neither. */
function SiteFooter() {
  const { pathname } = useLocation();
  if (isAdminRoute(pathname)) return null;
  return <Footer />;
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ContentProvider>
          <ScrollToTop />
          <SiteNavbar />
          <ClickSpark sparkColor="#ffffff" sparkSize={10} sparkRadius={15} sparkCount={8}>
            <Suspense fallback={<Loading />}>
              <ErrorBoundary>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/home" element={<Home />} />
                  <Route path="/projects" element={<ProjectsLayout />} />
                  <Route path="/blogs" element={<BlogLayout />} />
                  <Route
                    path="/blogs/how-i-plan-before-i-build"
                    element={<HowIPlanBeforeIBuild />}
                  />
                  {/* After the hand-written post above, so that file keeps its
                      own URL; everything else under /blogs/ comes from the
                      editor. */}
                  <Route path="/blogs/:slug" element={<BlogPostPage />} />
                  <Route path="/uses" element={<UsesLayout />} />
                  <Route path="/resume" element={<ResumeLayout />} />
                  <Route path="/admin/login" element={<AdminLogin />} />
                  <Route
                    path="/admin"
                    element={
                      <RequireAuth>
                        <AdminLayout />
                      </RequireAuth>
                    }
                  />
                  <Route path="*" element={<PageNotFound />} />
                </Routes>
              </ErrorBoundary>
            </Suspense>
            <SiteFooter />
            <Analytics />
          </ClickSpark>
        </ContentProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
