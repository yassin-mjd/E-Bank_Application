package com.example.ebankbot.telegram;

import com.example.ebankbot.agents.EbankAiAgent;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.content.Media;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Component;
import org.springframework.util.MimeTypeUtils;
import org.telegram.telegrambots.bots.TelegramLongPollingBot;
import org.telegram.telegrambots.meta.api.methods.ActionType;
import org.telegram.telegrambots.meta.api.methods.GetFile;
import org.telegram.telegrambots.meta.api.methods.send.SendChatAction;
import org.telegram.telegrambots.meta.api.methods.send.SendMessage;
import org.telegram.telegrambots.meta.api.objects.PhotoSize;
import org.telegram.telegrambots.meta.api.objects.Update;
import org.telegram.telegrambots.meta.exceptions.TelegramApiException;

import java.net.URI;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;

@Component
public class TelegramBot extends TelegramLongPollingBot {

    private final EbankAiAgent ebankAiAgent;

    @Value("${telegram.token}")
    private String telegramBotToken;

    public TelegramBot(
            EbankAiAgent aiAgent,
            @Value("${telegram.token}") String telegramBotToken) {
        super(telegramBotToken);
        this.ebankAiAgent = aiAgent;
        this.telegramBotToken = telegramBotToken;
    }

    @Override
    public void onUpdateReceived(Update update) {
        if (update == null || !update.hasMessage()) {
            return;
        }

        var telegramMessage = update.getMessage();
        Long chatId = telegramMessage.getChatId();
        String messageText = telegramMessage.hasText() ? telegramMessage.getText() : null;
        List<Media> mediaList = new ArrayList<>();
        String caption = telegramMessage.getCaption();

        try {
            if (telegramMessage.hasPhoto()) {
                List<PhotoSize> photos = telegramMessage.getPhoto();

                for (PhotoSize photo : photos) {
                    GetFile getFile = new GetFile();
                    getFile.setFileId(photo.getFileId());

                    var telegramFile = execute(getFile);
                    URI fileUri = URI.create(
                            "https://api.telegram.org/file/bot"
                                    + telegramBotToken
                                    + "/"
                                    + telegramFile.getFilePath()
                    );

                    mediaList.add(Media.builder()
                            .id(photo.getFileId())
                            .mimeType(MimeTypeUtils.IMAGE_JPEG)
                            .data(new UrlResource(fileUri.toURL()))
                            .build());
                }

                if (caption == null || caption.isBlank()) {
                    caption = "Que vois-tu dans cette image ?";
                }
            }

            String query = messageText != null ? messageText : caption;
            if (query == null || query.isBlank()) {
                sendTextMessage(chatId, "Envoie-moi un texte ou une image avec une question.");
                return;
            }

            sendTypingQuestion(chatId);

            UserMessage userMessage = UserMessage.builder()
                    .text(query)
                    .media(mediaList)
                    .build();

            String answer = ebankAiAgent.chat(
                    new Prompt(userMessage),
                    String.valueOf(chatId)
            );
            sendTextMessage(chatId, answer == null ? "I couldn't generate a response." : answer);

        } catch (Exception e) {
            throw new RuntimeException("Erreur pendant le traitement du message Telegram", e);
        }
    }

    @Override
    public String getBotUsername() {
        return "emsibot";
    }

    @Override
    public String getBotToken() {
        return telegramBotToken;
    }

    private void sendTextMessage(Long chatId, String text) throws TelegramApiException {
        execute(new SendMessage(String.valueOf(chatId), text));
    }

    private void sendTypingQuestion(Long chatId) throws TelegramApiException {
        SendChatAction action = new SendChatAction();
        action.setChatId(String.valueOf(chatId));
        action.setAction(ActionType.TYPING);
        execute(action);
    }
}