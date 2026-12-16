import { JsonLd } from 'components/JsonLd/JsonLd'
import { getSite } from 'lib/site'
import { getPersonJsonLd } from 'lib/structuredData'

// Everything visible on the home page is rendered by the shared (site) layout
const Home = async () => <JsonLd data={getPersonJsonLd(await getSite())} />

export default Home
