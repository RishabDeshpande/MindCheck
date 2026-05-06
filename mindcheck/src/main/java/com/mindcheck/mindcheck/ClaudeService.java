package com.mindcheck.mindcheck;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class ClaudeService {

    @Value("${groq.api.key}")
    private String apiKey;

    private final RestTemplate restTemplate = new RestTemplate();

    private static final String GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
    private static final String MODEL = "llama-3.1-8b-instant";

    public String analyzeCheckin(int moodScore, String journalText) {
        String prompt = String.format("""
                A college student rated their mood %d out of 10 today and wrote:
                "%s"
                
                Your job:
                1. Validate their feelings warmly in 1-2 sentences
                2. Give ONE specific CBT-based coping tip relevant to what they wrote
                3. End with one short encouraging sentence
                
                Keep the entire response under 100 words.
                Warm, human, non-clinical tone.
                IMPORTANT: If the student expresses any thoughts of self-harm or suicide,
                ignore the above and only respond with:
                "I hear you and I care about you. Please reach out to iCall right now: 9152987821.
                They are available Monday to Saturday, 8am to 10pm. You don't have to face this alone."
                """, moodScore, journalText);

        return callGroq(prompt);
    }

    public String detectStressorCategory(String journalText) {
        String prompt = String.format("""
                Read this journal entry written by a college student:
                "%s"
                
                Reply with ONLY one word from this list:
                academic, social, financial, family, health, other
                
                No explanation. No punctuation. Just the single word.
                """, journalText);

        return callGroq(prompt).trim().toLowerCase();
    }

    private String callGroq(String prompt) {
        HttpHeaders headers = new HttpHeaders();
        headers.set("Authorization", "Bearer " + apiKey);
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> requestBody = Map.of(
            "model", MODEL,
            "messages", List.of(
                Map.of("role", "user", "content", prompt)
            ),
            "max_tokens", 300
        );

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);
        ResponseEntity<Map> response = restTemplate.postForEntity(GROQ_URL, request, Map.class);

        List<Map> choices = (List<Map>) response.getBody().get("choices");
        Map message = (Map) choices.get(0).get("message");
        return (String) message.get("content");
    }
}