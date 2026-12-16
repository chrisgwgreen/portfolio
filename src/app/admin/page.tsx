import { AdminSignIn } from 'features/editor/AdminSignIn'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Sign in',
  // Not linked from the site, and kept out of search results
  robots: { index: false, follow: false }
}

const AdminPage = () => <AdminSignIn />

export default AdminPage
