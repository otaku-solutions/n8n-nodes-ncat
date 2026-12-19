import { describe, expect, it } from 'vitest';
import { bodyFor } from './helpers';

describe('Documented fields added by the field audit', () => {
	it('sends the Media Download thumbnail, codec and subtitle options', async () => {
		const body = await bodyFor('media', 'download', {
			downloadOptions: {
				audio_codec: 'mp4a.40.2',
				thumbnails_download_all: true,
				thumbnails_formats: 'png, jpg',
				thumbnails_convert: true,
				thumbnails_embed_in_audio: true,
				subtitles_cloud_upload: false,
			},
		});
		expect(body).toEqual({
			format: { audio_codec: 'mp4a.40.2' },
			thumbnails: {
				download_all: true,
				formats: ['png', 'jpg'],
				convert: true,
				embed_in_audio: true,
			},
			subtitles: { cloud_upload: false, download: true },
		});
	});

	it('sends a motion piece look, own sound and place, and leaves 0 places out', async () => {
		const body = await bodyFor('video', 'motion', {
			piecesInput: 'fields',
			motionPieces: {
				piece: [
					{ type: 'doodle', start: 1, look: '', sound_url: '', x: 30, y: 0 },
					{
						type: 'big_text',
						start: 2,
						title: 'Hi',
						look: 'glass',
						sound_url: 'https://e.com/s.mp3',
						x: 0,
						y: 10,
					},
				],
			},
		});
		expect(body.pieces).toEqual([
			{ type: 'doodle', start: 1, x: 30 },
			{
				type: 'big_text',
				start: 2,
				title: 'Hi',
				look: 'glass',
				sound_url: 'https://e.com/s.mp3',
				y: 10,
			},
		]);
	});
});
