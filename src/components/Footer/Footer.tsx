import { SITE_NAME } from 'utils/constants'
import styles from './Footer.module.css'

// The site is a static export, so the year is the one it was last built in
export const Footer = () => (
  <footer className={styles.footer}>
    <small className={styles.copyright}>
      © {new Date().getFullYear()} {SITE_NAME}
    </small>
  </footer>
)
