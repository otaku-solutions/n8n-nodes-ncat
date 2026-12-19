import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class NcaToolkitApi implements ICredentialType {
	name = 'ncaToolkitApi';

	displayName = 'NCA Toolkit API';

	icon: Icon = { light: 'file:../icons/nca-toolkit.svg', dark: 'file:../icons/nca-toolkit.dark.svg' };

	documentationUrl = 'https://github.com/otaku-solutions/n8n-nodes-ncat#credentials';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'The API_KEY your NCA Toolkit server was started with',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://api.example.com',
			required: true,
			placeholder: 'e.g. https://toolkit.example.com',
			description: 'The address of your NCA Toolkit server, without a trailing slash',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'x-api-key': '={{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl}}',
			url: '/v1/toolkit/authenticate',
			method: 'GET',
		},
	};
}
