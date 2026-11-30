import type {ReactNode} from 'react';
import Head from '@docusaurus/Head';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {useBreadcrumbsStructuredData} from '@docusaurus/plugin-content-docs/client';
import type {Props} from '@theme/DocBreadcrumbs/StructuredData';
import {normalizeStructuredData} from '../../../lib/structuredData';

// Like the theme's own component, except that page URLs match the site's
// trailingSlash setting (src/lib/structuredData.ts).
export default function DocBreadcrumbsStructuredData(props: Props): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  const structuredData = normalizeStructuredData(
    useBreadcrumbsStructuredData({breadcrumbs: props.breadcrumbs}),
    siteConfig.url,
    siteConfig.trailingSlash,
  );
  return (
    <Head>
      <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
    </Head>
  );
}
