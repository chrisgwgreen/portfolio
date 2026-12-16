import nextVitals from 'eslint-config-next/core-web-vitals'

const eslintConfig = [
  ...nextVitals,
  // functions/ is its own package, deployed to Cloud Functions
  { ignores: ['.next/**', 'out/**', 'next-env.d.ts', 'functions/**'] }
]

export default eslintConfig
