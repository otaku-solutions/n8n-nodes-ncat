import type { INodeProperties } from 'n8n-workflow';
import { sendCollection } from './send';

/**
 * Node version 1.2 moved optional fields that versions 1 and 1.1 show at the top of
 * the form into collections, as n8n's review asks. Versions 1 and 1.1 keep their
 * fields, so saved workflows send what they always sent.
 */
export const LEGACY_VERSIONS = [1, 1.1];
export const COLLECTION_VERSIONS = [{ _cnd: { gte: 1.2 } }];

type Show = NonNullable<NonNullable<INodeProperties['displayOptions']>['show']>;

function withVersions(property: INodeProperties, versions: unknown[]): INodeProperties {
	const show = { ...(property.displayOptions?.show ?? {}), '@version': versions } as Show;
	return { ...property, displayOptions: { ...property.displayOptions, show } };
}

/** The property as versions 1 and 1.1 show it. */
export function legacy(property: INodeProperties): INodeProperties {
	return withVersions(property, LEGACY_VERSIONS);
}

/** The property as version 1.2 and later show it. */
export function current(property: INodeProperties): INodeProperties {
	return withVersions(property, COLLECTION_VERSIONS);
}

/** A top-level field turned into a collection option: no routing, display rules or required flag. */
export function asOption(property: INodeProperties): INodeProperties {
	const option: INodeProperties = { ...property };
	delete option.routing;
	delete option.displayOptions;
	delete option.required;
	return option;
}

const byName = (a: INodeProperties, b: INodeProperties) =>
	a.displayName.localeCompare(b.displayName);

/**
 * A version 1.2 "Options" collection holding fields that versions 1 and 1.1 show at
 * the top. `keys` maps each option to its body key; `convert` can reshape a value,
 * and a value it turns into undefined is not sent.
 */
export function optionsCollection(
	name: string,
	show: Show,
	fields: INodeProperties[],
	keys: Record<string, string>,
	convert: Record<string, (value: unknown) => unknown> = {},
	displayName = 'Options',
): INodeProperties {
	return current({
		displayName,
		name,
		type: 'collection',
		placeholder: 'Add Option',
		displayOptions: { show },
		default: {},
		options: fields.map(asOption).sort(byName),
		routing: { send: { type: 'body', preSend: [sendCollection(name, keys, convert)] } },
	});
}

/** Sends 0 and other falsy numbers as "not set". */
export const unlessZero = (value: unknown) => (value ? value : undefined);

/**
 * Moves the named top-level fields of a description into a version 1.2 collection:
 * versions 1 and 1.1 keep them where they were, version 1.2 shows the collection.
 */
export function moveToOptions(
	properties: INodeProperties[],
	names: string[],
	collection: string,
	show: Show,
	keys: Record<string, string>,
	convert: Record<string, (value: unknown) => unknown> = {},
	extra: INodeProperties[] = [],
): INodeProperties[] {
	const moved = properties.filter((property) => names.includes(property.name));
	return [
		...properties.map((property) => (names.includes(property.name) ? legacy(property) : property)),
		optionsCollection(collection, show, [...moved, ...extra], keys, convert),
	];
}

/**
 * An existing collection with more options in version 1.2: versions 1 and 1.1 keep
 * the collection as it was, version 1.2 gets a copy with the extra options added.
 */
export function extendCollection(
	collection: INodeProperties,
	extra: INodeProperties[],
	changes: Partial<INodeProperties> = {},
): INodeProperties[] {
	const options = [...(collection.options as INodeProperties[]), ...extra.map(asOption)].sort(
		byName,
	);
	return [legacy(collection), current({ ...collection, ...changes, options })];
}

/**
 * Moves the named top-level fields into an existing collection for version 1.2:
 * versions 1 and 1.1 keep both as they were. The collection's preSend must send the
 * moved options too.
 */
export function moveIntoCollection(
	properties: INodeProperties[],
	names: string[],
	collection: string,
	changes: Partial<INodeProperties> = {},
): INodeProperties[] {
	const moved = properties.filter((property) => names.includes(property.name));
	return properties.flatMap((property) => {
		if (names.includes(property.name)) return [legacy(property)];
		if (property.name === collection) return extendCollection(property, moved, changes);
		return [property];
	});
}
