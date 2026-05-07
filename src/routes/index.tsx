import { createFileRoute } from '@tanstack/react-router';
import { useAgent } from 'agents/react';
import { useAgentChat } from '@cloudflare/ai-chat/react';
import { useMemo, useState } from 'react';

export const Route = createFileRoute('/')({ component: Home });

function Home() {
	const [input, setInput] = useState('');
	const sessionName = useMemo(() => `demo-${crypto.randomUUID()}`, []);
	const agent = useAgent({ agent: 'FermatThink', name: sessionName });
	const { messages, sendMessage, status, isStreaming } = useAgentChat({
		agent,
		getInitialMessages: null,
		resume: false
	});
	const canSend = input.trim().length > 0 && status === 'ready' && !isStreaming;

	return (
		<div className="mx-auto my-4 flex min-h-[calc(100vh-2rem)] max-w-4xl flex-col border-x border-[var(--line)] bg-[var(--background)] sm:my-6 sm:min-h-[calc(100vh-3rem)]">
			<header className="border-b border-[var(--line)] px-3 py-2">
				<div className="flex items-baseline justify-between gap-3">
					<h1 className="display-title text-2xl leading-none tracking-[-0.03em] text-[var(--fermat-purple-deep)]">
						Fermat Think
					</h1>
					<div className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-[var(--kicker)]">
						Demo
					</div>
				</div>
				<p className="mt-1 text-xs text-[var(--sea-ink-soft)]">
					A tiny demo chat backed by Cloudflare Think and Workers AI.
				</p>
			</header>

			<main className="min-h-0 flex-1 overflow-y-auto">
				{messages.length === 0 ? (
					<div className="border-b border-[var(--line)] px-3 py-2 text-xs text-[var(--sea-ink-soft)]">
						Send a message to start a fresh demo chat.
					</div>
				) : (
					<div>
						{messages.map((message) => (
							<article key={message.id} className="border-b border-[var(--line)] px-3 py-2">
								<div className="mb-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-[var(--kicker)]">
									{message.role}
								</div>
								<div className="space-y-1 whitespace-pre-wrap text-sm leading-5 text-[var(--sea-ink)]">
									{message.parts.map((part, index) =>
										part.type === 'text' ? <p key={index}>{part.text}</p> : null
									)}
								</div>
							</article>
						))}
					</div>
				)}
			</main>

			<form
				className="flex border-t border-[var(--line)]"
				onSubmit={(event) => {
					event.preventDefault();

					const text = input.trim();

					if (!text) {
						return;
					}

					sendMessage({ text });
					setInput('');
				}}
			>
				<input
					className="min-w-0 flex-1 border-0 bg-white px-3 py-2 text-sm text-[var(--sea-ink)] outline-none placeholder:text-[var(--sea-ink-soft)]"
					value={input}
					onChange={(event) => setInput(event.currentTarget.value)}
					placeholder="Ask FermatThink anything..."
				/>
				<button
					className="border-l border-[var(--line)] bg-[var(--fermat-purple)] px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-[var(--muted-foreground)]"
					type="submit"
					disabled={!canSend}
				>
					{isStreaming ? 'Thinking...' : 'Send'}
				</button>
			</form>
		</div>
	);
}
