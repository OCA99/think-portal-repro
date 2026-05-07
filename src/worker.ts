import startServerEntry from '@tanstack/react-start/server-entry';
import { Think } from '@cloudflare/think';
import { routeAgentRequest } from 'agents';
import { createWorkersAI } from 'workers-ai-provider';

const mcpPortalName = '<portal-name>';
const mcpPortalUrl = '<portal-url>';

export class FermatThink extends Think<Cloudflare.Env> {
	waitForMcpConnections = true;

	getModel() {
		return createWorkersAI({
			binding: this.env.AI,
			gateway: { id: 'default' }
		})('openai/gpt-5.5');
	}

	async onStart() {
		await super.onStart();

		const hasPortal = Object.values(this.getMcpServers().servers).some(
			(server) => server.name === mcpPortalName || server.server_url === mcpPortalUrl
		);

		if (!hasPortal) {
			await this.addMcpServer(mcpPortalName, mcpPortalUrl);
		}
	}
}

const startFetch = startServerEntry.fetch as unknown as ExportedHandlerFetchHandler<Cloudflare.Env>;

export default {
	async fetch(request, env, ctx) {
		const agentResponse = await routeAgentRequest(request, env);

		if (agentResponse) {
			return agentResponse;
		}

		return startFetch(request, env, ctx);
	}
} satisfies ExportedHandler<Cloudflare.Env>;
