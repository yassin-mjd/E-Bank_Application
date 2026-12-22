package com.example.ebankbot.agents;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.MessageChatMemoryAdvisor;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.tool.ToolCallbackProvider;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.ai.session.SessionService;
import org.springframework.ai.session.advisor.SessionAdvisors;

@Service
public class EbankAiAgent {
    private final ChatClient chatClient;
    private EbankAiAgent ebankAiAgent;

    public EbankAiAgent(
            ChatClient.Builder chatClient,
            SessionService sessionService,
            ToolCallbackProvider tools) {
        this.chatClient = chatClient
                .defaultSystem("""
                    Vous êtes un assistant bancaire. Répondez aux questions sur les clients,
                    les comptes bancaires et les demandes de crédit à partir des outils disponibles. Si vous ne
                    trouvez pas la réponse dans ces données, dites que vous ne savez pas.
                    """)
                .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
                .defaultTools(tools)
                .build();
    }
    public String chat(Prompt prompt, String sessionId) {
        return chatClient.prompt(prompt)
                .advisors(SessionAdvisors.session(sessionId))
                .call()
                .content();
    }
}
