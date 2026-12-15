import { JsonLd } from 'components/JsonLd/JsonLd'
import { getPersonJsonLd } from 'lib/structuredData'

// Everything visible on the home page is rendered by the shared (site) layout
const Home = () => <JsonLd data={getPersonJsonLd()} />

export default Home
