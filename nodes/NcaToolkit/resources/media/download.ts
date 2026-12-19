import type { INodeProperties } from 'n8n-workflow';
import { commaList, sendCollection } from '../../shared/send';

const show = { resource: ['media'], operation: ['download'] };

export const downloadDescription: INodeProperties[] = [
	{
		displayName: 'Options',
		name: 'downloadOptions',
		type: 'collection',
		displayOptions: { show },
		default: {},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'All Thumbnails',
				name: 'thumbnails_download_all',
				type: 'boolean',
				default: false,
				description: 'Whether to download every thumbnail the source has, not only the main one',
			},
			{
				displayName: 'Audio Codec',
				name: 'audio_codec',
				type: 'string',
				default: '',
				placeholder: 'e.g. mp4a.40.2',
				description: 'Audio codec to prefer when picking the format',
			},
			{
				displayName: 'Audio Format',
				name: 'audio_format',
				type: 'string',
				default: '',
				placeholder: 'e.g. mp3',
				description: "Format of the extracted audio when 'Extract Audio' is on",
			},
			{
				displayName: 'Audio Quality',
				name: 'audio_quality',
				type: 'string',
				default: '',
				placeholder: 'e.g. 192K',
			},
			{
				displayName: 'Convert Thumbnails',
				name: 'thumbnails_convert',
				type: 'boolean',
				default: false,
				description:
					"Whether to convert the thumbnails to the first of 'Thumbnail Formats' (JPG when that is empty)",
			},
			{
				displayName: 'Cookie',
				name: 'cookie',
				type: 'string',
				typeOptions: { password: true },
				default: '',
				description:
					'Cookies of a signed-in account in Netscape format, or a link to such a file. YouTube, Vimeo, Reddit and private Instagram posts need it.',
			},
			{
				displayName: 'Embed Thumbnail in Audio',
				name: 'thumbnails_embed_in_audio',
				type: 'boolean',
				default: false,
				description:
					"Whether to put the thumbnail into the audio file as cover art when 'Extract Audio' is on",
			},
			{
				displayName: 'Extract Audio',
				name: 'audio_extract',
				type: 'boolean',
				default: false,
				description: 'Whether to keep only the audio',
			},
			{
				displayName: 'Filename',
				name: 'filename',
				type: 'string',
				default: '',
				placeholder: 'e.g. downloads/clip.mp4',
				description: "Where in the bucket to put the file. Empty uses the video's name.",
			},
			{
				displayName: 'Format ID',
				name: 'format_id',
				type: 'string',
				default: '',
				description: 'A specific yt-dlp format ID',
			},
			{
				displayName: 'Max File Size',
				name: 'max_filesize',
				type: 'number',
				typeOptions: { minValue: 0 },
				default: 0,
				description: 'Largest file to download, in bytes. 0 means no limit.',
			},
			{
				displayName: 'Quality',
				name: 'quality',
				type: 'string',
				default: '',
				placeholder: 'e.g. best',
				description: 'A yt-dlp format selector',
			},
			{
				displayName: 'Rate Limit',
				name: 'rate_limit',
				type: 'string',
				default: '',
				placeholder: 'e.g. 5M',
				description: 'Most bytes per second to download',
			},
			{
				displayName: 'Resolution',
				name: 'resolution',
				type: 'string',
				default: '',
				placeholder: 'e.g. 1080p',
			},
			{
				displayName: 'Retries',
				name: 'retries',
				type: 'number',
				typeOptions: { minValue: 0 },
				default: 0,
				description: 'How many times to retry a failed download. 0 uses the default.',
			},
			{
				displayName: 'Subtitle Format',
				name: 'subtitles_format',
				type: 'options',
				options: [
					{ name: 'JSON3', value: 'json3' },
					{ name: 'SRT', value: 'srt' },
					{ name: 'VTT', value: 'vtt' },
				],
				default: 'srt',
			},
			{
				displayName: 'Subtitle Languages',
				name: 'subtitles_languages',
				type: 'string',
				default: '',
				placeholder: 'e.g. en, es',
				description: 'Comma-separated language codes of the subtitles to download',
			},
			{
				displayName: 'Thumbnail',
				name: 'thumbnails_download',
				type: 'boolean',
				default: false,
				description: "Whether to also download the video's thumbnail",
			},
			{
				displayName: 'Thumbnail Formats',
				name: 'thumbnails_formats',
				type: 'string',
				default: '',
				placeholder: 'e.g. jpg',
				description: "Comma-separated image formats. The first is used by 'Convert Thumbnails'.",
			},
			{
				displayName: 'Upload Subtitles to Storage',
				name: 'subtitles_cloud_upload',
				type: 'boolean',
				default: true,
				description:
					"Whether to upload the subtitles to the toolkit's storage and return those links. Off returns the source's links.",
			},
			{
				displayName: 'Upload to Storage',
				name: 'cloud_upload',
				type: 'boolean',
				default: true,
				description:
					"Whether to upload the file to the toolkit's storage and return that link. Off returns the source's direct link.",
			},
			{
				displayName: 'Video Codec',
				name: 'video_codec',
				type: 'string',
				default: '',
				placeholder: 'e.g. h264',
			},
		],
		routing: {
			send: {
				type: 'body',
				preSend: [
					sendCollection(
						'downloadOptions',
						{
							quality: 'format.quality',
							format_id: 'format.format_id',
							resolution: 'format.resolution',
							video_codec: 'format.video_codec',
							audio_codec: 'format.audio_codec',
							audio_extract: 'audio.extract',
							audio_format: 'audio.format',
							audio_quality: 'audio.quality',
							thumbnails_download: 'thumbnails.download',
							thumbnails_download_all: 'thumbnails.download_all',
							thumbnails_formats: 'thumbnails.formats',
							thumbnails_convert: 'thumbnails.convert',
							thumbnails_embed_in_audio: 'thumbnails.embed_in_audio',
							subtitles_cloud_upload: 'subtitles.cloud_upload',
							subtitles_format: 'subtitles.format',
							subtitles_languages: 'subtitles.languages',
							max_filesize: 'download.max_filesize',
							rate_limit: 'download.rate_limit',
							retries: 'download.retries',
						},
						{
							subtitles_languages: commaList,
							thumbnails_formats: commaList,
							max_filesize: (value) => (value ? value : undefined),
							retries: (value) => (value ? value : undefined),
						},
					),
					// Asking for subtitles in a format or language means downloading them.
					async function (requestOptions) {
						const body = requestOptions.body as { subtitles?: { download?: boolean } };
						if (body.subtitles && body.subtitles.download === undefined)
							body.subtitles.download = true;
						return requestOptions;
					},
				],
			},
		},
	},
];
