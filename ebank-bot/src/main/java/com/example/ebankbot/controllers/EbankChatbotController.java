package com.example.ebankbot.controllers;

import com.example.ebankbot.agents.EbankAiAgent;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.MessageChatMemoryAdvisor;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.tool.ToolCallbackProvider;
import reactor.core.publisher.Flux;

@RestController
public class EbankChatbotController {
    private ChatClient chatClient;

    public EbankChatbotController(ChatClient.Builder chatClient, ChatMemory chatMemory,ToolCallbackProvider tools) {
        this.chatClient = chatClient
                .defaultSystem("""
                        You are a helpful banking assistant. Answer in the user's language.
                        Use the available MCP tools to answer questions about customers, bank accounts,
                        and credit applications. When asked to show or list credits, retrieve them with
                        the credit tools and summarize the returned records without inventing data.
                        """)
                .defaultAdvisors(
                        MessageChatMemoryAdvisor.builder(chatMemory).build()
                )
                .defaultToolCallbacks(tools)
                .build();

    }

    @GetMapping(path = "/chat",produces= MediaType.TEXT_PLAIN_VALUE)
    public String chat(
            @RequestParam(name = "query") String message,
            @RequestParam(defaultValue = "user-1") String conversationId) {

        return chatClient.prompt()
                .user(message)
                .advisors(a -> a.param(
                        ChatMemory.CONVERSATION_ID,
                        conversationId
                ))
                .call()
                .content();
    }
    }
