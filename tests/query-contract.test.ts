/**
 * Query-string contract with the Sirenic API.
 *
 * Every bug found in the 2026-08-03 audit was the same one: an operation built a
 * URL the API refuses — a required query parameter missing (`depuis`), named
 * something the API never reads (`q` instead of `nom`/`siren`), or invented
 * outright (`tranche_effectif`, which the API IGNORES, so the call is paid and
 * comes back unfiltered but plausible). Nothing tested the contract, so nothing
 * caught them.
 *
 * These tests pin the contract, parameter by parameter. They are deliberately
 * literal: the expected strings are copied from the API's own validation, so
 * updating one means going and reading the API again.
 */
import { describe, expect, it } from 'vitest';
import { RESOURCES, findOperation } from '../nodes/Sirenic/operations';

/** Builds the path of an operation from a map of user-entered values. */
function build(resource: string, operation: string, values: Record<string, string> = {}) {
	const op = findOperation(resource, operation);
	if (!op) throw new Error(`unknown operation ${resource}.${operation}`);
	return op.path((name) => values[name] ?? '');
}

describe('query contract — parameters the API requires', () => {
	it('getChanges sends depuis (the API answers 400 date_invalide without it)', () => {
		expect(build('frenchCompany', 'getChanges', { siren: '552032534', since: '2026-01-01' })).toBe(
			'/v1/entreprise/552032534/changements?depuis=2026-01-01',
		);
	});

	it('getChanges refuses to spend anything when the date is missing or malformed', () => {
		expect(() => build('frenchCompany', 'getChanges', { siren: '552032534' })).toThrow(/Since/);
		expect(() =>
			build('frenchCompany', 'getChanges', { siren: '552032534', since: '01/01/2026' }),
		).toThrow(/YYYY-MM-DD/);
	});

	it('getRegulatorAlerts sends nom and/or siren, never q', () => {
		expect(build('compliance', 'getRegulatorAlerts', { regulatorName: 'ACME' })).toBe(
			'/v1/regulateurs/fr/alertes?nom=ACME',
		);
		expect(build('compliance', 'getRegulatorAlerts', { regulatorSiren: '552032534' })).toBe(
			'/v1/regulateurs/fr/alertes?siren=552032534',
		);
		const both = build('compliance', 'getRegulatorAlerts', {
			regulatorName: 'ACME',
			regulatorSiren: '552032534',
		});
		expect(both).toContain('nom=ACME');
		expect(both).toContain('siren=552032534');
		expect(both).not.toContain('q=');
	});

	it('getRegulatorAlerts refuses an empty screening (the API requires one of the two)', () => {
		expect(() => build('compliance', 'getRegulatorAlerts')).toThrow(/Name to Screen/);
	});

	it('prospect uses effectif_min/effectif_max — a headcount filter must never be dropped in silence', () => {
		const path = build('people', 'prospect', {
			nafCode: '62.01Z',
			workforceMin: '10',
			workforceMax: '250',
		});
		expect(path).toContain('effectif_min=10');
		expect(path).toContain('effectif_max=250');
		expect(path).not.toContain('tranche_effectif');
	});

	it('the European search passes pays through, and omits it when no country is chosen', () => {
		expect(build('europeanCompany', 'search', { query: 'Nestle', searchCountry: 'CH' })).toBe(
			'/v1/eu/recherche?q=Nestle&pays=CH',
		);
		expect(build('europeanCompany', 'search', { query: 'Nestle' })).toBe(
			'/v1/eu/recherche?q=Nestle',
		);
	});

	it('the European invoicing pack only offers the two countries the API serves', () => {
		const op = findOperation('invoicing', 'getEuPack');
		const country = op?.fields?.find((f) => f.name === 'country');
		expect(country?.options?.map((o) => o.value)).toEqual(['BE', 'PL']);
	});

	it('the European profile offers the seventeen national registers the API serves', () => {
		// Copied from the `pays` parameter of /v1/eu/entreprise/{pays}/{id} in the served OpenAPI,
		// 2026-11-20 (kopko13/sirenic#175): local copies BE, CY, EE, HR, IE, LT, LV, NO, RO, SE;
		// live CH, CZ, FI, PL, SK; "DK, GB live too". The README Coverage table says the same.
		const op = findOperation('europeanCompany', 'get');
		const country = op?.fields?.find((f) => f.name === 'country');
		expect(country?.options?.map((o) => o.value).sort()).toEqual(
			['BE', 'CH', 'CY', 'CZ', 'DK', 'EE', 'FI', 'GB', 'HR', 'IE', 'LT', 'LV', 'NO', 'PL', 'RO', 'SE', 'SK'],
		);
		for (const pays of ['CY', 'HR', 'IE', 'LT', 'RO']) {
			expect(build('europeanCompany', 'get', { country: pays, companyId: '123' })).toBe(`/v1/eu/entreprise/${pays}/123`);
		}
	});

	it('annual filings call every country with an accounts route, and refuse the others before paying', () => {
		// Accounts routes of the served OpenAPI, 2026-11-20: BE and FI through the generic route,
		// DK, EE, GB, HR, LT, LV, NO, PL, RO, SE, SK on their own; none for CH, CY, CZ, IE.
		for (const pays of ['BE', 'DK', 'EE', 'FI', 'GB', 'HR', 'LT', 'LV', 'NO', 'PL', 'RO', 'SE', 'SK']) {
			expect(build('europeanCompany', 'listFilings', { country: pays, companyId: '123' })).toBe(
				`/v1/eu/entreprise/${pays}/123/comptes`,
			);
		}
		for (const pays of ['CH', 'CY', 'CZ', 'IE']) {
			expect(() => build('europeanCompany', 'listFilings', { country: pays, companyId: '123' })).toThrow(
				/not served/,
			);
		}
	});

	it('the Czech insolvency route is closed (410): the country is no longer offered, and a saved workflow is refused before the call', () => {
		const op = findOperation('europeanCompany', 'getInsolvency')!;
		const pays = op.fields!.find((f) => f.name === 'country')!.options!.map((o) => o.value);
		expect(pays).toEqual(['HR', 'IE', 'LV', 'LT', 'PL', 'RO', 'CH', 'GB']);
		expect(op.description).not.toContain('CZ');
		expect(() => build('europeanCompany', 'getInsolvency', { country: 'CZ', companyId: '27082440' })).toThrow(/Czechia/);
		expect(build('europeanCompany', 'getInsolvency', { country: 'IE', companyId: '104547' })).toBe('/v1/eu/entreprise/IE/104547/insolvabilite');
	});

	it('Get Insolvency Record offers Poland, sold by the API at $0.02, under its KRS number', () => {
		const op = findOperation('europeanCompany', 'getInsolvency')!;
		expect(op.description).toContain('PL');
		expect(op.fields!.find((f) => f.name === 'companyId')!.description).toContain('ten-digit KRS number, leading zeros required');
		expect(build('europeanCompany', 'getInsolvency', { country: 'PL', companyId: '0000034143' })).toBe(
			'/v1/eu/entreprise/PL/0000034143/insolvabilite',
		);
	});

	it('the operations whose quote is above the default Max Amount Per Call say so', () => {
		for (const operation of ['getKybBatch', 'getReport']) {
			expect(findOperation('dueDiligence', operation)!.description).toContain('Max Amount Per Call');
		}
	});

	it('VAT numbers and IBANs are normalised before they reach the path', () => {
		// The API validates the raw path segment: spaces would arrive as %20.
		expect(build('invoicing', 'verifyVat', { vatNumber: 'FR 27 552032534' })).toBe(
			'/v1/tva/verifier/FR27552032534',
		);
		expect(
			build('invoicing', 'verifyIban', { iban: 'FR76 3000 6000 0112 3456 7890 189' }),
		).toBe('/v1/iban/verifier/FR7630006000011234567890189');
	});

	it('the disabled /comptes-pdf route is no longer offered', () => {
		expect(findOperation('financials', 'getAccountsPdf')).toBeFalsy();
	});
});

describe('slow routes: the client must not give up before the API settles', () => {
	// The window is no longer duplicated in this catalogue: it is read from the
	// quote the API sends (x402.ts), which is the only authority on it. What
	// matters here is that no operation re-declares one behind its back.
	it('no operation carries a hand-maintained timeout any more', () => {
		for (const r of RESOURCES) {
			for (const op of r.operations) {
				expect(op, `${r.value}.${op.value}`).not.toHaveProperty('timeoutMs');
			}
		}
	});

	it('routes whose 404 means "no data" are marked as such', () => {
		expect(findOperation('europeanCompany', 'getInsiderTransactions')?.notFoundIsEmpty).toBe(true);
		expect(findOperation('europeanCompany', 'get')?.notFoundIsEmpty).toBe(true);
		expect(findOperation('frenchCompany', 'downloadDocument')?.notFoundIsEmpty).toBe(true);
		// A paid data route must NOT swallow a 404.
		expect(findOperation('dueDiligence', 'getKyb')?.notFoundIsEmpty).toBeUndefined();
	});

	it('insider transactions refuse any country but Belgium instead of paying for a 404', () => {
		expect(() =>
			build('europeanCompany', 'getInsiderTransactions', { country: 'FR', companyId: '552032534' }),
		).toThrow(/Belgium only/);
		expect(
			build('europeanCompany', 'getInsiderTransactions', { country: 'BE', companyId: '0428750985' }),
		).toBe('/v1/eu/entreprise/BE/0428750985/transactions-dirigeants');
	});

	it('every field an operation READS is also declared by that operation', () => {
		// The bug this catches: a field declared on the wrong resource is never
		// generated, so the value is always empty and the parameter never sent —
		// silently, with a green build.
		for (const r of RESOURCES) {
			for (const op of r.operations) {
				const lus = new Set<string>();
				try {
					op.path((name) => {
						lus.add(name);
						return { since: '2026-01-01', country: 'BE' }[name] ?? 'v';
					});
				} catch {
					// A builder may refuse on purpose; the names it read still count.
				}
				const declares = new Set((op.fields ?? []).map((f) => f.name));
				for (const nom of lus) {
					expect(declares.has(nom), `${r.value}.${op.value} reads "${nom}" without declaring it`).toBe(true);
				}
			}
		}
	});
});
