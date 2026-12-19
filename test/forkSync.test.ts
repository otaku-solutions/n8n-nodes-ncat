import { describe, expect, it } from 'vitest';
import { NodeHelpers, type INode, type INodeParameters } from 'n8n-workflow';
import { bodyFor, description } from './helpers';

describe('Fork changes since 355eb88', () => {
	it('sends words to spell right on Transcribe, Caption Video and Generate ASS', async () => {
		expect(
			await bodyFor('media', 'transcribe', { outputOptions: { words: 'Claude Code, Remotion' } }),
		).toMatchObject({ words: ['Claude Code', 'Remotion'] });
		expect(
			await bodyFor('video', 'caption', { captionOptions: { words: 'Remotion' } }),
		).toMatchObject({ words: ['Remotion'] });
		expect(await bodyFor('media', 'generateAss', { assFields: { words: 'n8n' } })).toMatchObject({
			words: ['n8n'],
		});
		expect(
			await bodyFor('media', 'transcribe', { outputOptions: { words: '' } }),
		).not.toHaveProperty('words');
	});

	it('sends the reframe range, captions and slide handling', async () => {
		const body = await bodyFor('video', 'reframe', {
			reframeOptions: { start: 0, end: 0, screens: 'fit', subtitles_url: 'https://e.com/c.ass' },
		});
		expect(body).toMatchObject({ start: 0, screens: 'fit', subtitles_url: 'https://e.com/c.ass' });
		expect(body).not.toHaveProperty('end');
	});

	it('sends a second of 0 in version 1.2 Extract Thumbnail options', async () => {
		expect(await bodyFor('video', 'thumbnail', { videoThumbnailOptions: { second: 0 } })).toEqual({
			second: 0,
		});
	});

	it('sends Find Slides options, leaving a 0 end out', async () => {
		expect(
			await bodyFor('video', 'screens', { screensOptions: { every: 5, start: 10, end: 0 } }),
		).toEqual({ every: 5, start: 10 });
	});

	it('requires the video for Find Slides without upsetting other operations', () => {
		const check = (values: INodeParameters) => {
			const parameters = NodeHelpers.getNodeParameters(
				description.properties,
				values,
				true,
				false,
				{ typeVersion: 1.2 },
				description,
			) as INodeParameters;
			const node: INode = {
				id: 'n',
				name: 'NCA Toolkit',
				type: 'n8n-nodes-ncat.ncaToolkit',
				typeVersion: 1.2,
				position: [0, 0],
				parameters,
			};
			return NodeHelpers.getNodeParametersIssues(description.properties, node, description)
				?.parameters;
		};
		expect(check({ resource: 'video', operation: 'screens' })?.mediaUrl).toBeDefined();
		expect(
			check({ resource: 'video', operation: 'screens', mediaUrl: 'https://e.com/v.mp4' })?.mediaUrl,
		).toBeUndefined();
		expect(check({ resource: 'media', operation: 'metadata' })?.mediaUrl).toBeDefined();
		expect(
			check({ resource: 'media', operation: 'metadata', mediaUrl: 'https://e.com/v.mp4' })
				?.mediaUrl,
		).toBeUndefined();
	});
});
