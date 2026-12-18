import { stripMarkdown } from './recipeSteps';

const FAQ_HEADING = /^##\s+(frequently asked questions|faqs?)\s*$/im;

export function getRecipeFaqs(markdown) {
  const text = markdown || '';
  const heading = text.match(FAQ_HEADING);
  if (!heading) return [];

  const afterHeading = text.slice(heading.index + heading[0].length);
  const nextSection = afterHeading.search(/^##\s/m);
  const section = nextSection === -1 ? afterHeading : afterHeading.slice(0, nextSection);

  return section
    .split(/^###\s+/m)
    .slice(1)
    .map((block) => {
      const [questionLine, ...answerLines] = block.split('\n');
      return {
        question: stripMarkdown(questionLine),
        answer: stripMarkdown(answerLines.join('\n')).replace(/\s*\n+\s*/g, ' '),
      };
    })
    .filter((faq) => faq.question && faq.answer);
}

export function getFaqJsonLd(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };
}
