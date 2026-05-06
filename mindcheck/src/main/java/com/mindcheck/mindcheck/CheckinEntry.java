package com.mindcheck.mindcheck;

import java.time.LocalDateTime;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "checkins")
public class CheckinEntry {

    @Id
    private String id;

    private String userId;
    private int moodScore;
    private String journalText;
    private String aiResponse;
    private String stressorCategory;
    private LocalDateTime createdAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public int getMoodScore() { return moodScore; }
    public void setMoodScore(int moodScore) { this.moodScore = moodScore; }

    public String getJournalText() { return journalText; }
    public void setJournalText(String journalText) { this.journalText = journalText; }

    public String getAiResponse() { return aiResponse; }
    public void setAiResponse(String aiResponse) { this.aiResponse = aiResponse; }

    public String getStressorCategory() { return stressorCategory; }
    public void setStressorCategory(String stressorCategory) { this.stressorCategory = stressorCategory; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}