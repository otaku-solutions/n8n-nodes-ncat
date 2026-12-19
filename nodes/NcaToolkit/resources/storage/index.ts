import type {
	IDataObject,
	IExecuteSingleFunctions,
	IN8nHttpFullResponse,
	INodeExecutionData,
	INodeProperties,
} from 'n8n-workflow';
import { bodyOf } from '../../shared/body';
import { sendList } from '../../shared/send';
import { moveToOptions } from '../../shared/versions';

const op = (operation: string) => ({ show: { resource: ['storage'], operation: [operation] } });

const keyField = (operations: string[], description: string): INodeProperties => ({
	displayName: 'Key',
	name: 'key',
	type: 'string',
	required: true,
	displayOptions: { show: { resource: ['storage'], operation: operations } },
	default: '',
	placeholder: 'e.g. uploads/clip.mp4',
	description,
	routing: { send: { type: 'body', property: 'key' } },
});

const uploadIdField: INodeProperties = {
	displayName: 'Upload ID',
	name: 'uploadId',
	type: 'string',
	required: true,
	displayOptions: {
		show: { resource: ['storage'], operation: ['uploadSign', 'uploadComplete', 'uploadAbort'] },
	},
	default: '',
	description: "The 'upload_id' that Start Upload returned",
	routing: { send: { type: 'body', property: 'upload_id' } },
};

/** One n8n item per file (and per folder when asked), up to 'Limit'. */
async function listItems(
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
	response: IN8nHttpFullResponse,
): Promise<INodeExecutionData[]> {
	const answer = ((response.body as IDataObject).response ?? {}) as IDataObject;
	const files = ((answer.files as IDataObject[]) ?? []).map((file) => ({ type: 'file', ...file }));
	const folders = ((answer.folders as string[]) ?? []).map((key) => ({ type: 'folder', key }));
	return [...folders, ...files].map((json) => ({ json }));
}

const showList = op('list');

const fields: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: { resource: ['storage'] },
		},
		options: [
			{
				name: 'Abort Upload',
				value: 'uploadAbort',
				action: 'Abort an upload in parts',
				description: 'Cancel an upload in parts and drop the parts already sent',
				routing: { request: { method: 'POST', url: '/v1/storage/upload/abort' } },
			},
			{
				name: 'Check Exists',
				value: 'exists',
				action: 'Check whether a file exists',
				description: 'Whether a file is at a key, or anything is in a folder',
				routing: { request: { method: 'POST', url: '/v1/storage/exists' } },
			},
			{
				name: 'Complete Upload',
				value: 'uploadComplete',
				action: 'Complete an upload in parts',
				description: "Join the uploaded parts into one file, using each part's ETag",
				routing: { request: { method: 'POST', url: '/v1/storage/upload/complete' } },
			},
			{
				name: 'Copy',
				value: 'copy',
				action: 'Copy a file',
				description: 'Copy a file to another key inside the bucket',
				routing: { request: { method: 'POST', url: '/v1/storage/copy' } },
			},
			{
				name: 'Create Folder',
				value: 'folder',
				action: 'Create a folder',
				description: 'Make an empty folder',
				routing: { request: { method: 'POST', url: '/v1/storage/folder' } },
			},
			{
				name: 'Delete',
				value: 'delete',
				action: 'Delete files',
				description: 'Permanently remove up to 1,000 files',
				routing: { request: { method: 'POST', url: '/v1/storage/delete' } },
			},
			{
				name: 'Get Info',
				value: 'info',
				action: 'Get storage info',
				description:
					"Which bucket the toolkit uses and the address its links start with. Fails if the bucket doesn't answer.",
				routing: { request: { method: 'POST', url: '/v1/storage/info' } },
			},
			{
				name: 'Get Many',
				value: 'list',
				action: 'Get many files',
				description: 'List the files in the bucket, or in one folder',
				routing: {
					request: { method: 'POST', url: '/v1/storage/list' },
					send: { paginate: '={{ $parameter.returnAll }}' },
					operations: {
						pagination: {
							type: 'generic',
							properties: {
								continue:
									'={{ !!($response.body.response && $response.body.response.next_token) }}',
								request: {
									// The whole body is replaced on each page, so keep the filters and add the token.
									// n8n resolves this expression to an object before the request; its type only
									// allows the object form.
									body: '={{ Object.assign({}, $request.body, $response.body && $response.body.response ? { next_token: $response.body.response.next_token } : {}) }}' as unknown as IDataObject,
								},
							},
						},
					},
					output: { postReceive: [listItems] },
				},
			},
			{
				name: 'Get Signed Link',
				value: 'sign',
				action: 'Get a signed link',
				description: 'A time-limited link to download a file, or to upload one with a PUT request',
				routing: { request: { method: 'POST', url: '/v1/storage/sign' } },
			},
			{
				name: 'Get Signed Links',
				value: 'signMany',
				action: 'Get signed links',
				description: 'Time-limited links for up to 100 files in one request',
				routing: { request: { method: 'POST', url: '/v1/storage/sign/many' } },
			},
			{
				name: 'Sign Upload Parts',
				value: 'uploadSign',
				action: 'Sign upload parts',
				description: 'Links to PUT each part of an upload in parts',
				routing: { request: { method: 'POST', url: '/v1/storage/upload/sign' } },
			},
			{
				name: 'Start Upload',
				value: 'uploadStart',
				action: 'Start an upload in parts',
				description: 'Begin an upload in parts, for files over 5 GiB',
				routing: { request: { method: 'POST', url: '/v1/storage/upload/start' } },
			},
		],
		default: 'list',
	},

	// Single key
	keyField(['exists'], "The file's key, or a folder ending in /"),
	keyField(['sign'], "The file's key in the bucket"),
	keyField(
		['uploadStart', 'uploadSign', 'uploadComplete', 'uploadAbort'],
		'Key the uploaded file will have',
	),
	uploadIdField,

	// Sign
	{
		displayName: 'Method',
		name: 'signMethod',
		type: 'options',
		displayOptions: { show: { resource: ['storage'], operation: ['sign', 'signMany'] } },
		options: [
			{ name: 'GET (Download)', value: 'GET' },
			{ name: 'PUT (Upload)', value: 'PUT' },
		],
		default: 'GET',
		routing: { send: { type: 'body', property: 'method' } },
	},
	{
		displayName: 'Options',
		name: 'signOptions',
		type: 'collection',
		displayOptions: {
			show: { resource: ['storage'], operation: ['sign', 'signMany', 'uploadSign'] },
		},
		default: {},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Download Name',
				name: 'download_name',
				type: 'string',
				displayOptions: { show: { '/operation': ['sign'] } },
				default: '',
				placeholder: 'e.g. my-video.mp4',
				description: 'The file name a browser saves a download under',
			},
			{
				displayName: 'Expires In',
				name: 'expires_in',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 604800 },
				default: 3600,
				description: 'Seconds the link works, up to 604800 (7 days)',
			},
		],
		routing: {
			send: {
				type: 'body',
				preSend: [
					async function (this, requestOptions) {
						const options = this.getNodeParameter('signOptions', {}) as IDataObject;
						const body = bodyOf(requestOptions);
						for (const [key, value] of Object.entries(options)) {
							if (value !== '' && value !== undefined) body[key] = value;
						}
						return requestOptions;
					},
				],
			},
		},
	},

	// List
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		displayOptions: showList,
		default: false,
		description: 'Whether to return all results or only up to a given limit',
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		displayOptions: { show: { resource: ['storage'], operation: ['list'], returnAll: [false] } },
		typeOptions: { minValue: 1, maxValue: 1000 },
		default: 50,
		description: 'Max number of results to return',
		routing: { send: { type: 'body', property: 'max_keys' } },
	},
	{
		displayName: 'Filters',
		name: 'listFilters',
		type: 'collection',
		displayOptions: showList,
		default: {},
		placeholder: 'Add Filter',
		options: [
			{
				displayName: 'Folder',
				name: 'prefix',
				type: 'string',
				default: '',
				placeholder: 'e.g. uploads/',
				description: 'Only keys that start with this text',
			},
			{
				displayName: 'One Level Only',
				name: 'folders',
				type: 'boolean',
				default: false,
				description:
					"Whether to return only the files directly in 'Folder' plus the folders one level down",
			},
		],
		routing: {
			send: {
				type: 'body',
				preSend: [
					async function (this, requestOptions) {
						const filters = this.getNodeParameter('listFilters', {}) as IDataObject;
						const body = bodyOf(requestOptions);
						if (filters.prefix) body.prefix = filters.prefix;
						if (filters.folders) body.folders = true;
						if (this.getNodeParameter('returnAll', false)) body.max_keys = 1000;
						return requestOptions;
					},
				],
			},
		},
	},

	// Copy
	{
		displayName: 'Source Key',
		name: 'source',
		type: 'string',
		required: true,
		displayOptions: op('copy'),
		default: '',
		placeholder: 'e.g. uploads/clip.mp4',
		routing: { send: { type: 'body', property: 'source' } },
	},
	{
		displayName: 'Destination Key',
		name: 'destination',
		type: 'string',
		required: true,
		displayOptions: op('copy'),
		default: '',
		placeholder: 'e.g. archive/clip.mp4',
		routing: { send: { type: 'body', property: 'destination' } },
	},

	// Delete
	{
		displayName: 'Keys',
		name: 'keys',
		type: 'string',
		required: true,
		displayOptions: { show: { resource: ['storage'], operation: ['delete', 'signMany'] } },
		default: '',
		placeholder: 'e.g. uploads/a.mp4, uploads/b.mp4',
		description:
			'Comma-separated keys of the files. Delete takes up to 1,000 (a key already gone counts as deleted); Get Signed Links takes up to 100.',
		routing: {
			send: {
				type: 'body',
				property: 'keys',
				value: '={{ String($value).split(",").map(k => k.trim()).filter(k => k) }}',
			},
		},
	},

	// Folder
	{
		displayName: 'Folder',
		name: 'prefix',
		type: 'string',
		required: true,
		displayOptions: op('folder'),
		default: '',
		placeholder: 'e.g. projects/2026/',
		description: 'The folder to make. A / is added at the end if missing.',
		routing: { send: { type: 'body', property: 'prefix' } },
	},

	// Upload in parts
	{
		displayName: 'Content Type',
		name: 'contentType',
		type: 'string',
		displayOptions: op('uploadStart'),
		default: '',
		placeholder: 'e.g. video/mp4',
		routing: {
			send: { type: 'body', property: 'content_type', value: '={{ $value || undefined }}' },
		},
	},
	{
		displayName: 'Part Numbers',
		name: 'partNumbers',
		type: 'string',
		required: true,
		displayOptions: op('uploadSign'),
		default: '',
		placeholder: 'e.g. 1, 2, 3',
		description:
			'Comma-separated part numbers to sign links for, 1 to 10,000, up to 1,000 per request',
		routing: {
			send: {
				type: 'body',
				property: 'part_numbers',
				value: '={{ String($value).split(",").map(p => p.trim()).filter(p => p).map(Number) }}',
			},
		},
	},
	{
		displayName: 'Parts',
		name: 'parts',
		type: 'fixedCollection',
		required: true,
		displayOptions: op('uploadComplete'),
		default: {},
		placeholder: 'Add Part',
		typeOptions: { multipleValues: true },
		options: [
			{
				name: 'part',
				displayName: 'Part',
				values: [
					{
						displayName: 'Part Number',
						name: 'part_number',
						type: 'number',
						typeOptions: { minValue: 1, maxValue: 10000 },
						default: 1,
					},
					{
						displayName: 'ETag',
						name: 'etag',
						type: 'string',
						default: '',
						description: 'The ETag header the bucket answered when the part was uploaded',
					},
				],
			},
		],
		routing: {
			send: {
				type: 'body',
				preSend: [
					sendList('parts', 'part', 'parts', (entry: IDataObject) => ({
						part_number: entry.part_number,
						etag: entry.etag,
					})),
				],
			},
		},
	},
];

export const storageDescription: INodeProperties[] = moveToOptions(
	fields,
	['contentType'],
	'uploadStartOptions',
	op('uploadStart').show,
	{
		contentType: 'content_type',
	},
);
