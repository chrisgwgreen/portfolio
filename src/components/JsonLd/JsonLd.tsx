interface Props {
  data: object
}

// Structured data describing the page to search engines and AI tools. Rendered
// into the static HTML, so crawlers read it without running any JavaScript
export const JsonLd = ({ data }: Props) => (
  <script
    type='application/ld+json'
    // Escapes "<" so text from Firestore can't close the script tag early
    dangerouslySetInnerHTML={{
      __html: JSON.stringify(data).replace(/</g, '\\u003c')
    }}
  />
)
