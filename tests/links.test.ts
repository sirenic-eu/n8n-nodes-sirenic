/**
 * The links this package puts in front of people: the codex resources (shown on
 * the n8n.io integration pages as "Sirenic API docs" and "Sirenic authentication
 * docs", and as help links in the editor) and the README (GitHub and npm).
 *
 * Each one opens a page a person can read, never the bare home page, and carries
 * the campaign that tells Sirenic the visit came from n8n: utm_source=n8n and a
 * utm_campaign in the closed form Sirenic reads ([a-z0-9-]{1,40}; any other value
 * is read as empty). Links to files written for agents (llms.txt) stay untagged:
 * no page follows them, so a campaign there would count nothing.
 */
// The README is read from disk at test time; tests are not published (package.json `files` ships dist only).
// eslint-disable-next-line @n8n/community-nodes/no-restricted-imports
import { readFileSync } from 'node:fs';
// eslint-disable-next-line @n8n/community-nodes/no-restricted-imports
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Sirenic } from '../nodes/Sirenic/Sirenic.node';
import { SirenicTrigger } from '../nodes/SirenicTrigger/SirenicTrigger.node';

const CAMPAIGN = /^[a-z0-9-]{1,40}$/;

/** Path and query of a link to a Sirenic page, or null when it is not one. */
function sirenicPage(href: string): { path: string; source: string | null; campaign: string | null } | null {
	const url = new URL(href);
	if (url.hostname !== 'api.sirenic.eu') return null;
	return {
		path: url.pathname,
		source: url.searchParams.get('utm_source'),
		campaign: url.searchParams.get('utm_campaign'),
	};
}

function codexUrls(resources: Record<string, Array<{ url: string }>> | undefined): string[] {
	return Object.values(resources ?? {}).flatMap((links) => links.map((l) => l.url));
}

describe('codex documentation links', () => {
	const cases = [
		{ node: new Sirenic(), campaign: 'integration', count: 2 },
		{ node: new SirenicTrigger(), campaign: 'integration-trigger', count: 1 },
	];

	for (const { node, campaign, count } of cases) {
		it(`${node.description.displayName}: pages under /en/, tagged n8n / ${campaign}`, () => {
			const resources = (node.description.codex as { resources?: Record<string, Array<{ url: string }>> })
				.resources;
			const urls = codexUrls(resources);
			expect(urls).toHaveLength(count);
			for (const href of urls) {
				const page = sirenicPage(href);
				expect(page, href).not.toBeNull();
				expect(page!.path, href).toMatch(/^\/en\/[a-z0-9-]+$/);
				expect(page!.source, href).toBe('n8n');
				expect(page!.campaign, href).toBe(campaign);
				expect(page!.campaign, href).toMatch(CAMPAIGN);
			}
		});
	}
});

describe('README links', () => {
	// eslint-disable-next-line @n8n/community-nodes/no-restricted-globals
	const readme = readFileSync(join(__dirname, '..', 'README.md'), 'utf8');
	const hrefs = [...readme.matchAll(/https:\/\/api\.sirenic\.eu[^\s)>`"']*/g)].map((m) => m[0]);

	it('finds the links it checks', () => {
		expect(hrefs.length).toBeGreaterThanOrEqual(9);
	});

	it('every link to a Sirenic page is tagged n8n / readme-noeud, none goes to the bare home page', () => {
		for (const href of hrefs) {
			const page = sirenicPage(href)!;
			if (/\.(txt|json|md|svg)$/.test(page.path)) {
				expect(page.source, href).toBeNull();
				continue;
			}
			// The badge a reader copies into their own README: it says where that visit comes from, not n8n.
			if (page.source === 'badge') continue;
			expect(page.path, href).not.toBe('/');
			expect(page.source, href).toBe('n8n');
			expect(page.campaign, href).toBe('readme-noeud');
			expect(page.campaign, href).toMatch(CAMPAIGN);
		}
	});
});
