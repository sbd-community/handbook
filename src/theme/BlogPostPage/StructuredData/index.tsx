import type {ReactNode} from 'react';
import Head from '@docusaurus/Head';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {useBlogPostStructuredData} from '@docusaurus/plugin-content-blog/client';
import {normalizeStructuredData} from '../../../lib/structuredData';

// Like the theme's own component, except that page URLs match the site's
// trailingSlash setting (src/lib/structuredData.ts).
export default function BlogPostStructuredData(): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  const structuredData = normalizeStructuredData(
    useBlogPostStructuredData(),
    siteConfig.url,
    siteConfig.trailingSlash,
  );
  return (
    <Head>
      <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
    </Head>
  );
}
