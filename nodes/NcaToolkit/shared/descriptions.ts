import type { INodeProperties } from 'n8n-workflow';

export const webhookUrlField: INodeProperties = {
	displayName: 'Webhook URL',
	name: 'webhookUrl',
	type: 'string',
	default: '',
	placeholder: 'e.g. https://your-n8n.com/webhook/abc123',
	description:
		'Link that receives the result when the job is done. Leave empty to wait for the result in this node; set it for long jobs, and this node then returns only the job ID.',
	routing: {
		send: {
			type: 'body',
			property: 'webhook_url',
			value: '={{$value || undefined}}',
		},
	},
};

export const customJobIdField: INodeProperties = {
	displayName: 'Custom Job ID',
	name: 'customJobId',
	type: 'string',
	default: '',
	placeholder: 'e.g. request-123',
	description: 'Your own ID for this job, sent back with the result',
	routing: {
		send: {
			type: 'body',
			property: 'id',
			value: '={{$value || undefined}}',
		},
	},
};

export const mediaUrlField: INodeProperties = {
	displayName: 'Media URL',
	name: 'mediaUrl',
	type: 'string',
	default: '',
	required: true,
	placeholder: 'e.g. https://example.com/media.mp4',
	description: 'URL of the media file to process',
};

export const videoUrlField: INodeProperties = {
	displayName: 'Video URL',
	name: 'videoUrl',
	type: 'string',
	default: '',
	required: true,
	placeholder: 'e.g. https://example.com/video.mp4',
	description: 'URL of the video file to process',
};

export const audioUrlField: INodeProperties = {
	displayName: 'Audio URL',
	name: 'audioUrl',
	type: 'string',
	default: '',
	required: true,
	placeholder: 'e.g. https://example.com/audio.mp3',
	description: 'URL of the audio file to process',
};

/** Names and terms the speech model should spell this way (fork: `words`, up to 50). */
export const spellingWordsField: INodeProperties = {
	displayName: 'Words to Spell Right',
	name: 'words',
	type: 'string',
	default: '',
	placeholder: 'e.g. Claude Code, Remotion',
	description:
		'Comma-separated names or terms, up to 50, that the recording uses and that should come out spelled this way. Used when the speech is transcribed.',
};
