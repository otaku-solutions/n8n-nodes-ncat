import type { INodeProperties } from 'n8n-workflow';
import { captionStyleProperties } from '../../shared/captionStyle';
import { spellingWordsField } from '../../shared/descriptions';
import { commaList, parseJson, sendCollection } from '../../shared/send';

const show = { resource: ['media'], operation: ['generateAss'] };

export const generateAssDescription: INodeProperties[] = [
	{
		displayName: 'Additional Fields',
		name: 'assFields',
		type: 'collection',
		displayOptions: { show },
		default: {},
		placeholder: 'Add Field',
		options: [
			{
				displayName: 'Canvas Height',
				name: 'canvas_height',
				type: 'number',
				typeOptions: { minValue: 1 },
				default: 1080,
				description:
					"Height of the video the subtitles are for. Set it together with 'Canvas Width'; for audio files both are needed.",
			},
			{
				displayName: 'Canvas Width',
				name: 'canvas_width',
				type: 'number',
				typeOptions: { minValue: 1 },
				default: 1920,
				description:
					"Width of the video the subtitles are for. Set it together with 'Canvas Height'.",
			},
			{
				displayName: 'Language',
				name: 'language',
				type: 'string',
				default: 'auto',
				placeholder: 'e.g. en',
				description: 'Language of the speech, or auto to detect it',
			},
			{
				displayName: 'Segments (JSON)',
				name: 'segments',
				type: 'json',
				default: '[]',
				description:
					'Your own transcript with word timings, instead of transcribing: [{ "start": 0, "end": 1.2, "words": [{ "word": "Hi", "start": 0, "end": 0.4 }] }]',
			},
			spellingWordsField,
		],
		routing: {
			send: {
				type: 'body',
				preSend: [sendCollection('assFields', {}, { segments: parseJson, words: commaList })],
			},
		},
	},
	...captionStyleProperties(show),
];
