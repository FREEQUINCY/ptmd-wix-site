import { fetch } from 'wix-fetch';
import wixSeoFrontend from 'wix-seo-frontend';

// Same immutable content served by the Wix embeds. No independent copy of the answer.
const release = 'https://822f2857.ptmd-service-grid-review.pages.dev';
const routes = Object.freeze({
  general: { path: '/faq', source: '/faq-policy/', question: 'Where can you detail my vehicle?' },
  ceramic: { path: '/ceramic-coating-nc', source: '/ceramic-faq/', question: 'Where can I get an assessment?' }
});
// Capture existing page markup before onReady, as required by Wix.
const earlier = wixSeoFrontend.structuredData;
export async function reflectFaqPolicy(key) {
  const target = routes[key];
  if (!target || !Array.isArray(earlier)) return;
  const page = 'https://www.primetimemobiledetail.com' + target.path;
  const schemaId = page + '#location-faq';
  const markupType = n => [].concat(n?.['@type'] || []);
  // Never overwrite an existing FAQ schema that another Wix owner configured.
  if (earlier.some(n => markupType(n).includes('FAQPage') && n['@id'] !== schemaId)) return;
  try {
    const response = await fetch(release + target.source, { credentials: 'omit' });
    if (!response.ok) return;
    const html = await response.text();
    const marker = '<summary>' + target.question + '</summary>';
    const pieces = html.split(marker);
    if (pieces.length !== 2) return;
    const section = pieces[1].split('</details>')[0];
    const answer = section.replace(/<\/?(?:div|p)\b[^>]*>/gi, ' ')
      .replace(/<\/?a\b[^>]*>/gi, '')
      .replace(/\s+/g, ' ').trim();
    if (answer.length > 1500 || /[<>]/.test(answer) ||
        !answer.includes('approved public and private spaces') ||
        !answer.includes('No travel fee within our service area.')) return;
    const faq = { '@context': 'https://schema.org', '@type': 'FAQPage', '@id': schemaId,
      mainEntity: [{ '@type': 'Question', name: target.question,
        acceptedAnswer: { '@type': 'Answer', text: answer } }] };
    await wixSeoFrontend.setStructuredData([...earlier.filter(n => n?.['@id'] !== schemaId), faq]);
  } catch (_) {
    // Preserve existing Wix markup if the canonical FAQ source cannot be read.
  }
}
