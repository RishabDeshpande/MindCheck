package com.mindcheck.mindcheck;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@RestController
@RequestMapping("/api/checkin")
@CrossOrigin(origins = "*")
public class CheckinController {

    @Autowired
    private CheckinRepository checkinRepository;

    @Autowired
    private ClaudeService claudeService;

    @Value("${jwt.secret}")
    private String jwtSecret;

    @GetMapping("/test")
    public ResponseEntity<String> test() {
        return ResponseEntity.ok("Checkin controller is working!");
    }

    @PostMapping("/submit")
    public ResponseEntity<Map<String, Object>> submitCheckin(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody Map<String, Object> request) {

        try {
            String token = authHeader.replace("Bearer ", "");
            System.out.println("⏳ Step 1 - Decoding token...");

            String userId = Jwts.parserBuilder()
                .setSigningKey(Keys.hmacShaKeyFor(jwtSecret.getBytes()))
                .build()
                .parseClaimsJws(token)
                .getBody()
                .getSubject();

            System.out.println("✅ Step 1 done - userId: " + userId);

            LocalDateTime startOfDay = LocalDateTime.now().toLocalDate().atStartOfDay();
            LocalDateTime endOfDay   = startOfDay.plusDays(1).minusSeconds(1);
            boolean alreadyCheckedIn = checkinRepository
                .existsByUserIdAndCreatedAtBetween(userId, startOfDay, endOfDay);

            System.out.println("✅ Step 2 done - alreadyCheckedIn: " + alreadyCheckedIn);

            if (alreadyCheckedIn) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "You have already checked in today"));
            }

            int moodScore      = (int) request.get("moodScore");
            String journalText = (String) request.get("journalText");

            System.out.println("✅ Step 3 done - moodScore: " + moodScore);
            System.out.println("⏳ Step 4 - Calling Gemini API...");

            String aiResponse       = claudeService.analyzeCheckin(moodScore, journalText);
            String stressorCategory = claudeService.detectStressorCategory(journalText);

            System.out.println("✅ Step 4 done - aiResponse: " + aiResponse);

            CheckinEntry entry = new CheckinEntry();
            entry.setUserId(userId);
            entry.setMoodScore(moodScore);
            entry.setJournalText(journalText);
            entry.setAiResponse(aiResponse);
            entry.setStressorCategory(stressorCategory);
            entry.setCreatedAt(LocalDateTime.now());
            checkinRepository.save(entry);

            System.out.println("✅ Step 5 done - saved to MongoDB");

            return ResponseEntity.ok(Map.of(
                "message",          "Check-in saved successfully",
                "aiResponse",       aiResponse,
                "stressorCategory", stressorCategory,
                "moodScore",        moodScore
            ));

        } catch (Exception e) {
            System.out.println("❌ FAILED AT: " + e.getClass().getSimpleName());
            System.out.println("❌ ERROR MSG: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.internalServerError()
                .body(Map.of("error", e.getMessage() != null ? e.getMessage() : "Unknown error"));
        }
    }

    @GetMapping("/history/week")
    public ResponseEntity<List<CheckinEntry>> getWeekHistory(
            @RequestHeader("Authorization") String authHeader) {

        String token  = authHeader.replace("Bearer ", "");
        String userId = Jwts.parserBuilder()
            .setSigningKey(Keys.hmacShaKeyFor(jwtSecret.getBytes()))
            .build()
            .parseClaimsJws(token)
            .getBody()
            .getSubject();

        List<CheckinEntry> entries = checkinRepository
            .findTop7ByUserIdOrderByCreatedAtDesc(userId);

        return ResponseEntity.ok(entries);
    }

    @GetMapping("/history/all")
    public ResponseEntity<List<CheckinEntry>> getAllHistory(
            @RequestHeader("Authorization") String authHeader) {

        String token  = authHeader.replace("Bearer ", "");
        String userId = Jwts.parserBuilder()
            .setSigningKey(Keys.hmacShaKeyFor(jwtSecret.getBytes()))
            .build()
            .parseClaimsJws(token)
            .getBody()
            .getSubject();

        List<CheckinEntry> entries = checkinRepository
            .findByUserIdOrderByCreatedAtDesc(userId);

        return ResponseEntity.ok(entries);
    }

    @GetMapping("/insight")
    public ResponseEntity<Map<String, Object>> getWeeklyInsight(
            @RequestHeader("Authorization") String authHeader) {

        String token  = authHeader.replace("Bearer ", "");
        String userId = Jwts.parserBuilder()
            .setSigningKey(Keys.hmacShaKeyFor(jwtSecret.getBytes()))
            .build()
            .parseClaimsJws(token)
            .getBody()
            .getSubject();

        List<CheckinEntry> entries = checkinRepository
            .findTop7ByUserIdOrderByCreatedAtDesc(userId);

        if (entries.isEmpty()) {
            return ResponseEntity.ok(Map.of(
                "insight", "No check-ins yet. Start your first check-in today!"
            ));
        }

        StringBuilder summary = new StringBuilder();
        for (CheckinEntry entry : entries) {
            summary.append(String.format(
                "Date: %s | Mood: %d/10 | Stressor: %s | Journal: %s\n",
                entry.getCreatedAt().toLocalDate(),
                entry.getMoodScore(),
                entry.getStressorCategory(),
                entry.getJournalText()
            ));
        }

        String insightPrompt = String.format("""
            Here are a college student's mood check-ins from the past week:
            %s
            Write a warm, personalised weekly insight in 3-4 sentences.
            Be encouraging, specific, and human. No bullet points.
            """, summary.toString());

        String insight = claudeService.analyzeCheckin(0, insightPrompt);

        double avgMood = entries.stream()
            .mapToInt(CheckinEntry::getMoodScore)
            .average()
            .orElse(0);

        Map<String, Long> stressorCount = new HashMap<>();
        for (CheckinEntry entry : entries) {
            stressorCount.merge(entry.getStressorCategory(), 1L, Long::sum);
        }
        String topStressor = stressorCount.entrySet().stream()
            .max(Map.Entry.comparingByValue())
            .map(Map.Entry::getKey)
            .orElse("unknown");

        return ResponseEntity.ok(Map.of(
            "insight",       insight,
            "averageMood",   Math.round(avgMood * 10.0) / 10.0,
            "topStressor",   topStressor,
            "totalCheckins", entries.size()
        ));
    }
}