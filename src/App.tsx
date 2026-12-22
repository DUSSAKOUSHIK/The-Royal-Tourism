import { Suspense, lazy, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { type Content, Ctx } from './lib/content'
import { Home } from './pages/Home'
import { About, Blog, BlogPost, Contact, Corporate, Flights, GalleryPage, GiftCards, NotFound, Privacy, Shoot, Visa, VisaCountry } from './pages/Pages'
import { DestinationPage, Festivals, Kind, PackagePage, Theme, WhenToGo } from './pages/Trips'

const Admin = lazy(() => import('./admin/Admin'))
const loading = <div className="wrap admin"><p>Loading admin…</p></div>

export const App = ({ initial }: { initial: Content }) => {
  const [content, setContent] = useState(initial)
  return (
    <Ctx.Provider value={{ content, setContent }}>
      <Layout><Routes>
        <Route path="/" element={<Home />} />
        <Route path="/holidays/domestic" element={<Kind key="d" kind="domestic" />} />
        <Route path="/holidays/international" element={<Kind key="i" kind="international" />} />
        <Route path="/holidays/honeymoon-packages" element={<Theme key="h" kind="honeymoon" />} />
        <Route path="/holidays/weekend-trips" element={<Theme key="w" kind="weekend" />} />
        <Route path="/holidays/any-festival" element={<Festivals />} />
        <Route path="/holidays/:kind/destination/:slug" element={<DestinationPage />} />
        <Route path="/holidays/:kind/destination/:slug/package/:pack" element={<PackagePage />} />
        <Route path="/when-to-go" element={<WhenToGo />} /><Route path="/when-to-go/:month" element={<WhenToGo />} />
        <Route path="/corporate-tour" element={<Corporate />} /><Route path="/visa" element={<Visa />} /><Route path="/visa/:country" element={<VisaCountry />} /><Route path="/flights" element={<Flights />} />
        <Route path="/post-wedding-shoot" element={<Shoot />} /><Route path="/gift-cards" element={<GiftCards />} /><Route path="/gallery" element={<GalleryPage />} />
        <Route path="/about-us" element={<About />} /><Route path="/contact-us" element={<Contact />} /><Route path="/privacy-policy" element={<Privacy />} />
        <Route path="/blogs" element={<Blog />} /><Route path="/blogs/:slug" element={<BlogPost />} />
        <Route path="/admin" element={<Suspense fallback={loading}><Admin /></Suspense>} />
        <Route path="*" element={<NotFound />} />
      </Routes></Layout>
    </Ctx.Provider>
  )
}
