import type { INodeProperties } from 'n8n-workflow';
import { videoUrlField } from '../../shared/descriptions';
import { captionDescription } from './caption';
import { trimDescription } from './trim';
import { splitDescription } from './split';
import { cutDescription } from './cut';
import { concatenateDescription } from './concatenate';
import { thumbnailDescription } from './thumbnail';
import { motionDescription } from './motion';
import {
	backgroundDescription,
	reframeDescription,
	screensDescription,
	syncCheckDescription,
	thumbnailFramesDescription,
} from './fork';

const showOnlyForVideo = {
	resource: ['video'],
};

const showVideoUrlForOps = {
	resource: ['video'],
	operation: [
		'caption',
		'trim',
		'split',
		'cut',
		'thumbnail',
		'background',
		'cutout',
		'reframe',
		'syncCheck',
		'thumbnailFrames',
		'motion',
	],
};

export const videoDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: showOnlyForVideo,
		},
		options: [
			{
				name: 'Add Motion Graphics',
				value: 'motion',
				action: 'Add motion graphics to a video',
				description:
					'Lay lower thirds, titles, stat cards and other motion pieces, plus sound effects, over a video',
				routing: {
					request: {
						method: 'POST',
						url: '/v1/video/motion',
					},
				},
			},
			{
				name: 'Caption Video',
				value: 'caption',
				action: 'Add captions to video',
				description: 'Add styled captions via auto-transcription or custom SRT',
				routing: {
					request: {
						method: 'POST',
						url: '/v1/video/caption',
					},
				},
			},
			{
				name: 'Check Lip Sync',
				value: 'syncCheck',
				action: 'Check lip sync of an edit',
				description: 'Check, join by join, whether the voice of an edited video stayed on the lips',
				routing: {
					request: {
						method: 'POST',
						url: '/v1/video/sync/check',
					},
				},
			},
			{
				name: 'Concatenate Videos',
				value: 'concatenate',
				action: 'Concatenate videos',
				description: 'Merge multiple videos into one',
				routing: {
					request: {
						method: 'POST',
						url: '/v1/video/concatenate',
					},
				},
			},
			{
				name: 'Cut Out Speaker',
				value: 'cutout',
				action: 'Cut out the speaker',
				description:
					'Find the person in every frame and return their mask video, with no green screen',
				routing: {
					request: {
						method: 'POST',
						url: '/v1/video/cutout',
					},
				},
			},
			{
				name: 'Cut Video',
				value: 'cut',
				action: 'Cut segments from video',
				description: 'Remove specific time segments from video',
				routing: {
					request: {
						method: 'POST',
						url: '/v1/video/cut',
					},
				},
			},
			{
				name: 'Extract Thumbnail',
				value: 'thumbnail',
				action: 'Extract video thumbnail',
				description: 'Get a thumbnail image at specific timestamp',
				routing: {
					request: {
						method: 'POST',
						url: '/v1/video/thumbnail',
					},
				},
			},
			{
				name: 'Find Slides',
				value: 'screens',
				action: 'Find slides in a video',
				description:
					'Say for every few seconds of a video whether it shows a camera shot, a slide or a crowded slide',
				routing: {
					request: {
						method: 'POST',
						url: '/v1/video/screens',
					},
				},
			},
			{
				name: 'Get Motion Catalog',
				value: 'motionCatalog',
				action: 'Get the motion catalog',
				description: 'List the motion piece types, looks and sounds this toolkit has',
				routing: {
					request: {
						method: 'GET',
						url: '/v1/video/motion/catalog',
					},
				},
			},
			{
				name: 'Pick Thumbnail Frames',
				value: 'thumbnailFrames',
				action: 'Pick thumbnail frames',
				description: 'Find the frames of a video that make the best thumbnails',
				routing: {
					request: {
						method: 'POST',
						url: '/v1/video/thumbnail/frames',
					},
				},
			},
			{
				name: 'Reframe Video',
				value: 'reframe',
				action: 'Reframe a video',
				description: 'Turn a wide video tall, square or 4:5, following whoever is talking',
				routing: {
					request: {
						method: 'POST',
						url: '/v1/video/reframe',
					},
				},
			},
			{
				name: 'Replace Background',
				value: 'background',
				action: 'Replace the background of a video',
				description: 'Put a new background behind the speaker: blur, a color, a picture or a video',
				routing: {
					request: {
						method: 'POST',
						url: '/v1/video/background',
					},
				},
			},
			{
				name: 'Split Video',
				value: 'split',
				action: 'Split video into parts',
				description: 'Split video into multiple segments',
				routing: {
					request: {
						method: 'POST',
						url: '/v1/video/split',
					},
				},
			},
			{
				name: 'Trim Video',
				value: 'trim',
				action: 'Trim video',
				description: 'Keep only content between start and end times',
				routing: {
					request: {
						method: 'POST',
						url: '/v1/video/trim',
					},
				},
			},
		],
		default: 'caption',
	},
	{
		...videoUrlField,
		displayOptions: {
			show: showVideoUrlForOps,
		},
		routing: {
			send: {
				type: 'body',
				property: 'video_url',
			},
		},
	},
	...captionDescription,
	...trimDescription,
	...splitDescription,
	...cutDescription,
	...concatenateDescription,
	...thumbnailDescription,
	...backgroundDescription,
	...reframeDescription,
	...syncCheckDescription,
	...thumbnailFramesDescription,
	...screensDescription,
	...motionDescription,
];
