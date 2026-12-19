import type { IDataObject, INodeProperties } from 'n8n-workflow';
import { commaList, parseJson, sendCollection, sendList } from '../../shared/send';
import { moveIntoCollection, moveToOptions } from '../../shared/versions';

const on = (operation: string) => ({ resource: ['video'], operation: [operation] });

/** Video › Replace Background: what goes behind the speaker. */
const backgroundFields: INodeProperties[] = [
	{
		displayName: 'Background',
		name: 'backgroundType',
		type: 'options',
		required: true,
		displayOptions: { show: on('background') },
		options: [
			{ name: 'Blur', value: 'blur', description: 'Their own background, blurred' },
			{ name: 'Color', value: 'color', description: 'A flat color' },
			{ name: 'Image', value: 'image', description: 'A picture, scaled to fill the frame' },
			{
				name: 'Video',
				value: 'video',
				description: 'A video, scaled to fill the frame; a shorter one loops',
			},
		],
		default: 'blur',
		description: 'What goes behind the speaker',
		routing: { send: { type: 'body', property: 'background.type' } },
	},
	{
		displayName: 'Blur Strength',
		name: 'backgroundBlur',
		type: 'number',
		displayOptions: { show: { ...on('background'), backgroundType: ['blur'] } },
		typeOptions: { minValue: 2, maxValue: 80 },
		default: 24,
		description: 'How strong the blur is, 2 to 80',
		routing: { send: { type: 'body', property: 'background.blur' } },
	},
	{
		displayName: 'Color',
		name: 'backgroundColor',
		type: 'color',
		required: true,
		displayOptions: { show: { ...on('background'), backgroundType: ['color'] } },
		default: '#000000',
		routing: { send: { type: 'body', property: 'background.color' } },
	},
	{
		displayName: 'Background URL',
		name: 'backgroundUrl',
		type: 'string',
		required: true,
		displayOptions: { show: { ...on('background'), backgroundType: ['image', 'video'] } },
		default: '',
		placeholder: 'e.g. https://example.com/studio.jpg',
		description: 'Link to the picture or video to put behind the speaker',
		routing: { send: { type: 'body', property: 'background.url' } },
	},
	{
		displayName: 'Mask URL',
		name: 'maskUrl',
		type: 'string',
		displayOptions: { show: on('background') },
		default: '',
		placeholder: 'e.g. https://example.com/talk_mask.mp4',
		description:
			'Link to the speaker mask from Video › Cut Out Speaker, if already made. Empty makes it first and returns it.',
		routing: { send: { type: 'body', property: 'mask_url', value: '={{ $value || undefined }}' } },
	},
];

export const backgroundDescription: INodeProperties[] = moveToOptions(
	backgroundFields,
	['maskUrl'],
	'backgroundOptions',
	on('background'),
	{
		maskUrl: 'mask_url',
	},
);

/** Video › Reframe Video: options. */
const reframeFields: INodeProperties[] = [
	{
		displayName: 'Aspect Ratio',
		name: 'aspect',
		type: 'options',
		displayOptions: { show: on('reframe') },
		options: [
			{ name: '1:1 (Square)', value: '1:1' },
			{ name: '16:9 (Wide)', value: '16:9' },
			{ name: '4:5 (Portrait)', value: '4:5' },
			{ name: '9:16 (Tall)', value: '9:16' },
		],
		default: '9:16',
		description: 'Shape of the result',
		routing: { send: { type: 'body', property: 'aspect' } },
	},
	{
		displayName: 'Follow',
		name: 'follow',
		type: 'options',
		displayOptions: { show: on('reframe') },
		options: [
			{ name: 'Center', value: 'center', description: 'Crop the middle' },
			{ name: 'Largest Face', value: 'largest_face', description: 'Stay on the biggest face' },
			{ name: 'Speaker', value: 'speaker', description: 'Follow whoever is talking' },
		],
		default: 'speaker',
		description: 'What the frame follows',
		routing: { send: { type: 'body', property: 'follow' } },
	},
	{
		displayName: 'Options',
		name: 'reframeOptions',
		type: 'collection',
		displayOptions: { show: on('reframe') },
		default: {},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Camera Path (JSON)',
				name: 'path',
				type: 'json',
				default: '',
				description:
					'A camera path to use instead of working one out, such as the "path" from an earlier result: a list of {"time": seconds, "x": left edge of the crop in source pixels}',
			},
			{
				displayName: 'Captions URL',
				name: 'subtitles_url',
				type: 'string',
				default: '',
				placeholder: 'e.g. https://example.com/captions.ass',
				description:
					"Link to an ASS captions file to burn in during the same encode. Size it for the output and time it from 'Start'.",
			},
			{
				displayName: 'End',
				name: 'end',
				type: 'number',
				typeOptions: { minValue: 0 },
				default: 0,
				description:
					'Stop at this second of the source. 0 or past the end uses the end of the video.',
			},
			{
				displayName: 'Min Hold',
				name: 'min_hold',
				type: 'number',
				typeOptions: { minValue: 0, maxValue: 30 },
				default: 1.5,
				description: 'Never cut more often than this many seconds, 0 to 30',
			},
			{
				displayName: 'Output Width',
				name: 'output_width',
				type: 'number',
				typeOptions: { minValue: 144, maxValue: 4320 },
				default: 1080,
				description:
					"Width of the result in pixels, 144 to 4320. Height follows from 'Aspect Ratio'.",
			},
			{
				displayName: 'Slides and Shared Screens',
				name: 'screens',
				type: 'options',
				options: [
					{ name: 'Crop', value: 'crop', description: 'Crop them like any other shot' },
					{
						name: 'Show Whole',
						value: 'fit',
						description: 'Show a clip that is mostly a slide whole, over a blurred copy of itself',
					},
				],
				default: 'crop',
				description: 'What to do with a clip that is mostly a slide or shared screen',
			},
			{
				displayName: 'Smoothing',
				name: 'smoothing',
				type: 'number',
				typeOptions: { minValue: 0, maxValue: 10 },
				default: 1.5,
				description: 'Seconds over which movement within one shot is smoothed, 0 to 10',
			},
			{
				displayName: 'Start',
				name: 'start',
				type: 'number',
				typeOptions: { minValue: 0 },
				default: 0,
				description:
					'Use the source from this second. Only this range is read and the result is that range.',
			},
			{
				displayName: 'Switch After',
				name: 'switch_after',
				type: 'number',
				typeOptions: { minValue: 0, maxValue: 10 },
				default: 1,
				description: 'Seconds someone must talk before the camera cuts to them, 0 to 10',
			},
		],
		routing: {
			send: {
				type: 'body',
				preSend: [
					sendCollection(
						'reframeOptions',
						{},
						{ path: parseJson, end: (value) => (value ? value : undefined) },
					),
				],
			},
		},
	},
];

export const reframeDescription: INodeProperties[] = moveIntoCollection(
	reframeFields,
	['follow'],
	'reframeOptions',
);

/** Video › Check Lip Sync: the source and the kept stretches. */
export const syncCheckDescription: INodeProperties[] = [
	{
		displayName: 'Source URL',
		name: 'sourceUrl',
		type: 'string',
		required: true,
		displayOptions: { show: on('syncCheck') },
		default: '',
		placeholder: 'e.g. https://example.com/raw-take.mp4',
		description: "Link to the recording the edit in 'Video URL' was cut from",
		routing: { send: { type: 'body', property: 'source_url' } },
	},
	{
		displayName: 'Segments',
		name: 'syncSegments',
		type: 'fixedCollection',
		typeOptions: { multipleValues: true },
		required: true,
		displayOptions: { show: on('syncCheck') },
		default: {},
		placeholder: 'Add Segment',
		description: 'The stretches of the recording the edit kept, in order',
		options: [
			{
				displayName: 'Segment',
				name: 'segment',
				values: [
					{
						displayName: 'End',
						name: 'end',
						type: 'number',
						typeOptions: { minValue: 0 },
						default: 0,
						description: "Where the stretch ends, in the recording's seconds",
					},
					{
						displayName: 'Output',
						name: 'output',
						type: 'number',
						typeOptions: { minValue: -1 },
						default: -1,
						description:
							'Where the stretch starts in the edit, in seconds. -1 means straight after the one before.',
					},
					{
						displayName: 'Start',
						name: 'start',
						type: 'number',
						typeOptions: { minValue: 0 },
						default: 0,
						description: "Where the stretch starts, in the recording's seconds",
					},
				],
			},
		],
		routing: {
			send: {
				type: 'body',
				preSend: [
					sendList('syncSegments', 'segment', 'segments', (entry: IDataObject) => {
						const segment: IDataObject = { start: entry.start, end: entry.end };
						if (typeof entry.output === 'number' && entry.output >= 0)
							segment.output = entry.output;
						return segment;
					}),
				],
			},
		},
	},
	{
		displayName: 'Options',
		name: 'syncOptions',
		type: 'collection',
		displayOptions: { show: on('syncCheck') },
		default: {},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Frame Rate',
				name: 'rate',
				type: 'number',
				typeOptions: { minValue: 10, maxValue: 60 },
				default: 30,
				description: "The edit's frame rate, 10 to 60",
			},
			{
				displayName: 'Lead Frames',
				name: 'lead_frames',
				type: 'number',
				typeOptions: { minValue: 0, maxValue: 30 },
				default: 0,
				description:
					'For J-cuts: how many frames each stretch sound starts before its picture, 0 to 30. These frames are skipped after each join.',
			},
		],
		routing: { send: { type: 'body', preSend: [sendCollection('syncOptions')] } },
	},
];

/** Video › Pick Thumbnail Frames: options. */
export const thumbnailFramesDescription: INodeProperties[] = [
	{
		displayName: 'Options',
		name: 'thumbnailFramesOptions',
		type: 'collection',
		displayOptions: { show: on('thumbnailFrames') },
		default: {},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Count',
				name: 'count',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 12 },
				default: 6,
				description: 'How many frames to return, 1 to 12',
			},
			{
				displayName: 'Times',
				name: 'times',
				type: 'string',
				default: '',
				placeholder: 'e.g. 12.5, 40, 61',
				description:
					'Moments to consider as well, in seconds, comma-separated, such as best moments',
			},
		],
		routing: {
			send: {
				type: 'body',
				preSend: [
					sendCollection(
						'thumbnailFramesOptions',
						{},
						{
							times: (value) => commaList(value).map(Number),
						},
					),
				],
			},
		},
	},
];

/** Video › Find Slides: what each frame shows, every few seconds. */
export const screensDescription: INodeProperties[] = [
	{
		displayName: 'Video URL',
		name: 'mediaUrl',
		type: 'string',
		required: true,
		displayOptions: { show: on('screens') },
		default: '',
		placeholder: 'e.g. https://example.com/lesson.mp4',
		description: 'Link to the video',
		routing: { send: { type: 'body', property: 'media_url' } },
	},
	{
		displayName: 'Options',
		name: 'screensOptions',
		type: 'collection',
		displayOptions: { show: on('screens') },
		default: {},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'End',
				name: 'end',
				type: 'number',
				typeOptions: { minValue: 0 },
				default: 0,
				description: 'Stop at this second. 0 looks to the end of the video.',
			},
			{
				displayName: 'Every',
				name: 'every',
				type: 'number',
				typeOptions: { minValue: 0.5, maxValue: 60 },
				default: 2,
				description: 'Seconds between the frames looked at, 0.5 to 60',
			},
			{
				displayName: 'Start',
				name: 'start',
				type: 'number',
				typeOptions: { minValue: 0 },
				default: 0,
				description: 'Look from this second',
			},
		],
		routing: {
			send: {
				type: 'body',
				preSend: [
					sendCollection('screensOptions', {}, { end: (value) => (value ? value : undefined) }),
				],
			},
		},
	},
];
