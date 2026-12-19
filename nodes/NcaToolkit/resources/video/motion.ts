import type {
	IDataObject,
	IExecuteSingleFunctions,
	IHttpRequestOptions,
	INodeProperties,
	INodePropertyOptions,
} from 'n8n-workflow';
import { bodyOf } from '../../shared/body';
import { commaList, isEmpty, parseJson, sendCollection, sendList } from '../../shared/send';

const show = { resource: ['video'], operation: ['motion'] };

/** The toolkit's built-in sounds (services/v1/video/motion/sounds). */
const SOUNDS = [
	'accelerating-cinematic-riser',
	'aggressive-braam',
	'airy-shimmer-riser',
	'bamboo-swoosh-3',
	'bright-notification-chime',
	'bubble-pop-ui-tap',
	'camera-shutter-snap',
	'cinematic-braam',
	'cinematic-tension-riser',
	'clean-mouth-pop',
	'click',
	'cute-ui-confirm',
	'deep-bass-thump',
	'digital-click',
	'digital-glitch-hit',
	'ding',
	'drop-1',
	'fast-ascend-riser',
	'fast-cloth-swish',
	'fast-cloth-whoosh',
	'filtered-sci-fi-riser',
	'glass-ding',
	'glitchy-digital-hit',
	'glitchy-robotic-whoosh',
	'hit-4',
	'impact',
	'light-rope-whoosh',
	'low-bubble-pop',
	'mouse-click-crisp',
	'muffled-sub-drop',
	'party-popper-pop-with-air-rush',
	'plastic-swipe-whoosh',
	'pop',
	'punch-swish',
	'riser',
	'sci-fi-glitch-blip',
	'sci-fi-success-chime',
	'select-1',
	'short-pop',
	'slide',
	'sliding-trailer-whoosh',
	'soft-ui-button-click',
	'soft-ui-tap',
	'space-swoosh',
	'swipe-ui-transition',
	'thud',
	'tick',
	'tick-1',
	'toggle-1',
	'ui-click',
	'warm-piano-bell',
	'whoosh',
];

const titleCase = (slug: string) =>
	slug
		.split('-')
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(' ');

const soundOptions: INodePropertyOptions[] = SOUNDS.map((value) => ({
	name: titleCase(value),
	value,
}));

/** One piece from the form: empty fields left out, lists split, the sound choice resolved. */
function pieceOf(entry: IDataObject): IDataObject {
	const piece: IDataObject = {};
	for (const [key, raw] of Object.entries(entry)) {
		let value: unknown = raw;
		if (key === 'items')
			value = String(raw ?? '')
				.split('\n')
				.map((line) => line.trim())
				.filter(Boolean);
		if (key === 'images') value = commaList(raw);
		// 0 means "not set" for these: the toolkit picks the length or the place.
		if ((key === 'duration' || key === 'x' || key === 'y') && !raw) continue;
		if (key === 'sound') {
			if (raw === 'none') piece.sound = null;
			else if (raw) piece.sound = raw;
			continue;
		}
		if (!isEmpty(value)) piece[key] = value as IDataObject[keyof IDataObject];
	}
	return piece;
}

async function sendPieces(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	const input = this.getNodeParameter('piecesInput', 'fields') as string;
	const pieces =
		input === 'json'
			? parseJson(this.getNodeParameter('piecesJson', '[]'))
			: (
					((this.getNodeParameter('motionPieces', {}) as IDataObject).piece as
						| IDataObject[]
						| undefined) ?? []
				).map(pieceOf);
	if (!isEmpty(pieces)) bodyOf(requestOptions).pieces = pieces as IDataObject[];
	return requestOptions;
}

const color = (displayName: string, name: string, description: string): INodeProperties => ({
	displayName,
	name,
	type: 'color',
	default: '',
	description,
});

export const motionDescription: INodeProperties[] = [
	{
		displayName: 'Style',
		name: 'motionStyle',
		type: 'collection',
		displayOptions: { show },
		default: {},
		placeholder: 'Add Style Field',
		options: [
			color('Accent Color', 'accent', 'Accent color, usually the brand color. Default #46e5b7.'),
			{
				displayName: 'Font',
				name: 'font',
				type: 'string',
				default: '',
				description:
					'Any font installed on the toolkit or on Google Fonts. Empty uses the look font.',
			},
			{
				displayName: 'Look',
				name: 'look',
				type: 'options',
				options: [
					{ name: 'Bold', value: 'bold' },
					{ name: 'Clean', value: 'clean' },
					{ name: 'Editorial', value: 'editorial' },
					{ name: 'Neon', value: 'neon' },
				],
				default: 'bold',
				description: 'How the pieces look',
			},
			color('Text Color', 'text', 'Text color. Default white.'),
		],
		routing: {
			send: {
				type: 'body',
				preSend: [
					sendCollection('motionStyle', {
						accent: 'style.accent',
						font: 'style.font',
						look: 'style.look',
						text: 'style.text',
					}),
				],
			},
		},
	},
	{
		displayName: 'Pieces Input',
		name: 'piecesInput',
		type: 'options',
		displayOptions: { show },
		options: [
			{ name: 'Using Fields Below', value: 'fields' },
			{ name: 'Using JSON', value: 'json' },
		],
		default: 'fields',
		description:
			'How to give the motion pieces. JSON also allows HTML blocks and every piece field.',
		routing: { send: { type: 'body', preSend: [sendPieces] } },
	},
	{
		displayName: 'Pieces',
		name: 'motionPieces',
		type: 'fixedCollection',
		typeOptions: { multipleValues: true },
		displayOptions: { show: { ...show, piecesInput: ['fields'] } },
		default: {},
		placeholder: 'Add Piece',
		description: 'Motion pieces to lay over the video, up to 120',
		options: [
			{
				displayName: 'Piece',
				name: 'piece',
				values: [
					{
						displayName: 'Design',
						name: 'design',
						type: 'string',
						default: '',
						placeholder: 'e.g. box',
						description:
							'Layout of a lower third (bar, box, line, pill, news), title (stack, box, outline, underline, frame), chapter (band, corner, line), follow card (card, dark, pill, full), quote (card, big, accent, line) or logo (corner, sting, center). Empty uses the first.',
					},
					{
						displayName: 'Duration',
						name: 'duration',
						type: 'number',
						typeOptions: { minValue: 0 },
						default: 0,
						description: 'Seconds the piece stays. 0 uses the type default.',
					},
					{
						displayName: 'Image URL',
						name: 'image',
						type: 'string',
						default: '',
						description: 'Link to a picture. A logo piece needs it.',
					},
					{
						displayName: 'Image URLs',
						name: 'images',
						type: 'string',
						default: '',
						description:
							'Links to pictures for wall (up to 9), phone (1) and orbit (up to 6), comma-separated',
					},
					{
						displayName: 'Items',
						name: 'items',
						type: 'string',
						typeOptions: { rows: 4 },
						default: '',
						description: 'Up to 6 lines, one per line, for a graph, checklist or cards piece',
					},
					{
						displayName: 'Layer',
						name: 'layer',
						type: 'options',
						options: [
							{ name: 'Behind the Speaker', value: 'behind' },
							{ name: 'In Front', value: 'front' },
						],
						default: 'front',
						description:
							'Where the piece is drawn. Behind needs the speaker mask, which is made when none is given.',
					},
					{
						displayName: 'Look',
						name: 'look',
						type: 'options',
						options: [
							{ name: 'Default', value: '' },
							{ name: 'Glass', value: 'glass' },
							{ name: 'Masthead', value: 'masthead' },
						],
						default: '',
						description:
							"Another look for the piece, such as heavy chrome letters ('Glass') on big text",
					},
					{
						displayName: 'Shape',
						name: 'shape',
						type: 'options',
						options: [
							{ name: 'Arrow', value: 'arrow' },
							{ name: 'Burst', value: 'burst' },
							{ name: 'Circle', value: 'circle' },
							{ name: 'Crown', value: 'crown' },
							{ name: 'Heart', value: 'heart' },
							{ name: 'None', value: '' },
							{ name: 'Star', value: 'star' },
						],
						default: '',
						description: 'For a doodle piece: what it draws',
					},
					{
						displayName: 'Sound',
						name: 'sound',
						type: 'options',
						options: [
							{ name: 'Default', value: '' },
							{ name: 'No Sound', value: 'none' },
							...soundOptions,
						],
						default: '',
						description: 'Sound the piece plays as it comes in',
					},
					{
						displayName: 'Sound URL',
						name: 'sound_url',
						type: 'string',
						default: '',
						placeholder: 'e.g. https://example.com/whoosh.mp3',
						description: "Link to your own sound to play instead, even when 'Piece Sounds' is off",
					},
					{
						displayName: 'Start',
						name: 'start',
						type: 'number',
						typeOptions: { minValue: 0 },
						default: 0,
						description: 'Seconds into the video',
					},
					{
						displayName: 'Subtitle',
						name: 'subtitle',
						type: 'string',
						default: '',
						description:
							'The small line: a role, the line above a title, what a stat is, who said a quote',
					},
					{
						displayName: 'Title',
						name: 'title',
						type: 'string',
						default: '',
						description:
							'The main words: a name, a title, a keyword, a figure, a handle or a quote',
					},
					{
						displayName: 'Type',
						name: 'type',
						type: 'options',
						options: [
							{ name: 'Big Text', value: 'big_text' },
							{ name: 'Cards', value: 'cards' },
							{ name: 'Chapter', value: 'chapter' },
							{ name: 'Checklist', value: 'checklist' },
							{ name: 'Doodle', value: 'doodle' },
							{ name: 'Follow Card', value: 'follow' },
							{ name: 'Graph', value: 'graph' },
							{ name: 'Keyword', value: 'keyword' },
							{ name: 'Logo', value: 'logo' },
							{ name: 'Lower Third', value: 'lower_third' },
							{ name: 'Orbit', value: 'orbit' },
							{ name: 'Phone', value: 'phone' },
							{ name: 'Quote', value: 'quote' },
							{ name: 'Ransom', value: 'ransom' },
							{ name: 'Stat', value: 'stat' },
							{ name: 'Title', value: 'title' },
							{ name: 'Transition', value: 'transition' },
							{ name: 'Wall', value: 'wall' },
							{ name: 'Waveform', value: 'waveform' },
						],
						default: 'lower_third',
						description: 'What the piece is',
					},
					{
						displayName: 'X (%)',
						name: 'x',
						type: 'number',
						typeOptions: { minValue: 0, maxValue: 100 },
						default: 0,
						description:
							'Where a doodle goes across the frame, in percent of its width. 0 lets the toolkit place it.',
					},
					{
						displayName: 'Y (%)',
						name: 'y',
						type: 'number',
						typeOptions: { minValue: 0, maxValue: 100 },
						default: 0,
						description:
							'Where a doodle or big text goes down the frame, in percent of its height. 0 lets the toolkit place it.',
					},
				],
			},
		],
	},
	{
		displayName: 'Pieces (JSON)',
		name: 'piecesJson',
		type: 'json',
		displayOptions: { show: { ...show, piecesInput: ['json'] } },
		default:
			'[\n  { "type": "lower_third", "start": 1, "title": "Jane Doe", "subtitle": "Founder" }\n]',
		description:
			'A list of pieces. Each has "type" and "start" (seconds), and any of "duration", "title", "subtitle", "design", "layer", "image", "images", "items", "shape", "look", "x", "y", "sound", "sound_url", or "block" and "fields" for an HTML block.',
	},
	{
		displayName: 'Sound Effects',
		name: 'motionSounds',
		type: 'fixedCollection',
		typeOptions: { multipleValues: true },
		displayOptions: { show },
		default: {},
		placeholder: 'Add Sound Effect',
		description: 'Sound effects on their own, up to 400',
		options: [
			{
				displayName: 'Sound Effect',
				name: 'sound',
				values: [
					{
						displayName: 'At',
						name: 'at',
						type: 'number',
						typeOptions: { minValue: 0 },
						default: 0,
						description: 'Seconds into the video where the sound hits',
					},
					{
						displayName: 'Cut After',
						name: 'duration',
						type: 'number',
						typeOptions: { minValue: 0 },
						default: 0,
						description:
							'Cut the sound short after this many seconds, with a quick fade. 0 plays it whole.',
					},
					{
						displayName: 'Sound',
						name: 'sound',
						type: 'options',
						options: soundOptions,
						default: 'whoosh',
						description: "A built-in sound. Ignored when 'Sound URL' is set.",
					},
					{
						displayName: 'Sound URL',
						name: 'sound_url',
						type: 'string',
						default: '',
						description: 'Link to your own sound file instead of a built-in sound',
					},
					{
						displayName: 'Volume',
						name: 'volume',
						type: 'number',
						typeOptions: { minValue: 0, maxValue: 2, numberPrecision: 2 },
						default: 1,
						description: 'Volume, 0 to 2',
					},
				],
			},
		],
		routing: {
			send: {
				type: 'body',
				preSend: [
					sendList('motionSounds', 'sound', 'sounds', (entry: IDataObject) => {
						const sound: IDataObject = { at: entry.at };
						if (entry.sound_url) sound.sound_url = entry.sound_url;
						else sound.sound = entry.sound;
						if (typeof entry.volume === 'number' && entry.volume !== 1) sound.volume = entry.volume;
						if (entry.duration) sound.duration = entry.duration;
						return sound;
					}),
				],
			},
		},
	},
	{
		displayName: 'Options',
		name: 'motionOptions',
		type: 'collection',
		displayOptions: { show },
		default: {},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Mask URL',
				name: 'mask_url',
				type: 'string',
				default: '',
				description:
					'Link to the speaker mask from Video › Cut Out Speaker. Used by behind pieces, outlines, mask camera moves and speaker effects; made and returned when needed and not given.',
			},
			{
				displayName: 'Outlines (JSON)',
				name: 'outlines',
				type: 'json',
				default: '',
				description:
					'Outlines around the person: a list of {"start", "duration", "style": "sketch" or "sticker", "color", "width"}',
			},
			{
				displayName: 'Piece Sounds',
				name: 'piece_sounds',
				type: 'boolean',
				default: true,
				description: 'Whether pieces play their own sound',
			},
			{
				displayName: 'Sound Volume',
				name: 'sound_volume',
				type: 'number',
				typeOptions: { minValue: 0, maxValue: 2, numberPrecision: 2 },
				default: 1,
				description: 'Scales every sound, 0 to 2. 0 mutes them all.',
			},
			{
				displayName: 'Speaker Effects (JSON)',
				name: 'speaker',
				type: 'json',
				default: '',
				description:
					'Effects built from the speaker mask: a list of {"style": "echo", "focus", "lineup", "layers" or "double", "start", "duration", "count", "color", "target", "image"}',
			},
			{
				displayName: 'Zooms (JSON)',
				name: 'zooms',
				type: 'json',
				default: '',
				description:
					'Camera moves: a list of {"start", "duration", "style": "punch", "through", "dolly", "pop", "inset", "paper" or "pullout", "scale", "focus_y", "image"}. They cannot overlap.',
			},
		],
		routing: {
			send: {
				type: 'body',
				preSend: [
					sendCollection(
						'motionOptions',
						{},
						{
							outlines: parseJson,
							speaker: parseJson,
							zooms: parseJson,
						},
					),
				],
			},
		},
	},
];
